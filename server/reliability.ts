/**
 * @fileoverview Fiabilidad de la evaluación con IA frente al juicio experto.
 *
 * Expertos/as valoran a ciegas (sin ver la valoración de la IA) si cada aportación
 * cumple los cuatro requisitos de Buena Práctica Docente (sí / parcial / no).
 * Se calcula el acuerdo IA–expertos (kappa de Cohen, agrupando todos los pares)
 * y el acuerdo entre expertos (kappa de Fleiss sobre las aportaciones con dos o
 * más valoraciones expertas).
 */
import type { Express, Request, Response, NextFunction } from "express";
import pg from "pg";
import { randomBytes } from "crypto";
import { redactPersonalData } from "@shared/pii";
import { requireAdmin, toCSV, rateLimit } from "./guards";
import { storage } from "./storage";
import { runTask, aiAvailable } from "./ai";
import { avisar } from "./avisos";

type Row = Record<string, any>;
const CRIT = ["innovadora", "efectiva", "sostenible", "replicable"] as const;
const CAT = ["si", "parcial", "no"];

/* ---------- almacenamiento ---------- */
interface Store {
  upsert(r: Row): Promise<void>; all(): Promise<Row[]>;
  addTester(t: Row): Promise<void>; testers(): Promise<Row[]>; setTester(code: string, active: boolean): Promise<void>;
  addReport(r: Row): Promise<void>; reports(): Promise<Row[]>; setReport(id: number, status: string, note?: string | null): Promise<void>;
}
class Mem implements Store {
  rows: Row[] = []; t: Row[] = []; rep: Row[] = []; n = 1;
  async addTester(t: Row) { this.t.push({ ...t, active: true, created_at: new Date() }); }
  async testers() { return this.t; }
  async setTester(code: string, active: boolean) { const x = this.t.find((y) => y.code === code); if (x) x.active = active; }
  async addReport(r: Row) { this.rep.push({ id: this.n++, status: "abierto", ...r, created_at: new Date() }); }
  async reports() { return this.rep; }
  async setReport(id: number, status: string, note?: string | null) { const x = this.rep.find((y) => y.id === id); if (!x) return; if (status !== x.status && status === "resuelto") x.resolved_at = new Date(); x.status = status; if (note !== undefined) x.note = note; }
  async upsert(r: Row) { this.rows = this.rows.filter((x) => !(x.expert === r.expert && x.experience_id === r.experience_id)); this.rows.push({ ...r, created_at: new Date() }); }
  async all() { return this.rows; }
}
class Pg implements Store {
  pool: pg.Pool; ready: Promise<unknown>;
  constructor(url: string) {
    this.pool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1|sslmode=disable/.test(url) ? undefined : { rejectUnauthorized: false }, max: 2 });
    this.ready = this.pool.query(`CREATE TABLE IF NOT EXISTS expert_ratings (id serial PRIMARY KEY, expert varchar NOT NULL, experience_id varchar NOT NULL, ratings jsonb NOT NULL, created_at timestamp NOT NULL DEFAULT now(), UNIQUE (expert, experience_id));
      CREATE TABLE IF NOT EXISTS testers (code varchar PRIMARY KEY, token varchar UNIQUE NOT NULL, note text, profile text NOT NULL, stage text, active boolean NOT NULL DEFAULT true, created_at timestamp NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS reports (id serial PRIMARY KEY, tester varchar, kind text NOT NULL, text text NOT NULL, screen text, version text, status text NOT NULL DEFAULT 'abierto', created_at timestamp NOT NULL DEFAULT now());
      ALTER TABLE reports ADD COLUMN IF NOT EXISTS device varchar; ALTER TABLE reports ADD COLUMN IF NOT EXISTS origin text NOT NULL DEFAULT 'equipo';
      ALTER TABLE reports ADD COLUMN IF NOT EXISTS note text; ALTER TABLE reports ADD COLUMN IF NOT EXISTS resolved_at timestamp;`);
  }
  async q(sql: string, p: unknown[] = []) { await this.ready; return (await this.pool.query(sql, p)).rows; }
  async addTester(t: Row) { await this.q("INSERT INTO testers (code, token, note, profile, stage) VALUES ($1,$2,$3,$4,$5)", [t.code, t.token, t.note, t.profile, t.stage]); }
  async testers() { return this.q("SELECT * FROM testers ORDER BY created_at"); }
  async setTester(code: string, active: boolean) { await this.q("UPDATE testers SET active=$2 WHERE code=$1", [code, active]); }
  async addReport(r: Row) { await this.q("INSERT INTO reports (tester, kind, text, screen, version, device, origin) VALUES ($1,$2,$3,$4,$5,$6,$7)", [r.tester, r.kind, r.text, r.screen, r.version, r.device || null, r.origin || "equipo"]); }
  async reports() { return this.q("SELECT * FROM reports ORDER BY created_at DESC"); }
  async setReport(id: number, status: string, note?: string | null) {
    await this.q("UPDATE reports SET resolved_at = CASE WHEN $2 = 'resuelto' AND status <> 'resuelto' THEN now() ELSE resolved_at END, status=$2 WHERE id=$1", [id, status]);
    if (note !== undefined) await this.q("UPDATE reports SET note=$2 WHERE id=$1", [id, note]);
  }
  async upsert(r: Row) {
    await this.ready;
    await this.pool.query(`INSERT INTO expert_ratings (expert, experience_id, ratings) VALUES ($1,$2,$3) ON CONFLICT (expert, experience_id) DO UPDATE SET ratings=EXCLUDED.ratings, created_at=now()`, [r.expert, r.experience_id, JSON.stringify(r.ratings)]);
  }
  async all() { await this.ready; return (await this.pool.query("SELECT * FROM expert_ratings ORDER BY created_at")).rows; }
}
const db: Store = process.env.DATABASE_URL ? new Pg(process.env.DATABASE_URL) : new Mem();
/** Avisos y sugerencias: los usa también el buzón abierto (feedback.ts) */
export const reportsDb = { add: (r: Row) => db.addReport(r), all: () => db.reports() };

/* ---------- estadística ---------- */
const r3 = (x: number | null) => (x === null || !isFinite(x) ? null : Math.round(x * 1000) / 1000);
export function cohen(pairs: [string, string][]) {
  const n = pairs.length;
  if (!n) return { n: 0, acuerdo: null, kappa: null };
  const po = pairs.filter(([a, b]) => a === b).length / n;
  const pe = CAT.reduce((s, k) => s + (pairs.filter(([a]) => a === k).length / n) * (pairs.filter(([, b]) => b === k).length / n), 0);
  return { n, acuerdo: r3(po), kappa: pe === 1 ? null : r3((po - pe) / (1 - pe)) };
}
export function fleiss(items: string[][]) {
  const it = items.filter((x) => x.length >= 2);
  if (!it.length) return { items: 0, kappa: null };
  const Pi = it.map((x) => { const n = x.length; return CAT.reduce((s, k) => { const c = x.filter((v) => v === k).length; return s + c * (c - 1); }, 0) / (n * (n - 1)); });
  const tot = it.reduce((s, x) => s + x.length, 0);
  const Pe = CAT.reduce((s, k) => s + (it.reduce((t, x) => t + x.filter((v) => v === k).length, 0) / tot) ** 2, 0);
  const Pbar = Pi.reduce((a, b) => a + b, 0) / Pi.length;
  return { items: it.length, kappa: Pe === 1 ? null : r3((Pbar - Pe) / (1 - Pe)) };
}

/* ---------- evaluación con IA de las aportaciones pendientes ---------- */
const job = { running: false, done: 0, total: 0, errors: 0 };
async function evaluatePending() {
  const pend = (await storage.getExperiences()).filter((e) => e.kind !== "caso" && (!e.criteria || !Object.keys(e.criteria as object).length));
  Object.assign(job, { running: true, done: 0, total: pend.length, errors: 0 });
  for (const e of pend) {
    if (!aiAvailable()) { job.errors += pend.length - job.done; break; }
    try {
      const r = (await runTask("criterios", { area: e.area, etapa: e.stage, fields: { titulo: e.title, desarrollo: e.content } })) as Row;
      if (r && r.innovadora) await storage.setCriteria(e.id, Object.fromEntries(CRIT.map((k) => [k, { estado: r[k]?.estado, motivo: r[k]?.motivo || "" }])));
      else job.errors++;
    } catch { job.errors++; }
    job.done++;
  }
  job.running = false;
}

/** Acceso al panel: enlace personal de probador/a (token propio) o clave común EXPERT_TOKEN */
async function requireExpert(req: Request, res: Response, next: NextFunction) {
  const t = req.get("x-expert-token") || "";
  const tester = t.length >= 16 ? (await db.testers()).find((x) => x.token === t && x.active) : undefined;
  if (tester) { (req as any).tester = tester; return next(); }
  const ok = (process.env.EXPERT_TOKEN && t === process.env.EXPERT_TOKEN) || (process.env.ADMIN_TOKEN && t === process.env.ADMIN_TOKEN);
  if (!ok) return res.status(401).json({ error: "unauthorized" });
  next();
}
const codeOf = (req: Request, v: unknown) => ((req as any).tester?.code as string) || expertCode(v);
const expertCode = (v: unknown) => (typeof v === "string" ? v.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12) : "");

export function registerReliabilityRoutes(app: Express) {
  /** Aportaciones evaluadas por la IA, sin mostrar esa evaluación (valoración a ciegas) */
  app.get("/api/expert/items", requireExpert, async (req, res) => {
    const code = codeOf(req, req.query.expert);
    const mine = new Map((await db.all()).filter((r) => r.expert === code).map((r) => [r.experience_id, r.ratings]));
    const L = (await storage.getExperiences()).filter((e) => e.criteria && Object.keys(e.criteria as object).length);
    res.json(L.map((e) => ({ id: e.id, title: e.title, area: e.area, stage: e.stage, content: e.content, mine: mine.get(e.id) || null })));
  });
  app.post("/api/expert/rate", requireExpert, rateLimit(2000, 60 * 60_000), async (req, res) => {
    const code = codeOf(req, req.body?.expert);
    const v = req.body?.ratings || {};
    if (!code) return res.status(400).json({ error: "expert" });
    if (!CRIT.every((k) => CAT.includes(v[k]))) return res.status(400).json({ error: "ratings" });
    await db.upsert({ expert: code, experience_id: String(req.body.experienceId), ratings: Object.fromEntries(CRIT.map((k) => [k, v[k]])) });
    res.json({ ok: true });
  });

  /** Quién soy (enlace personal) */
  app.get("/api/expert/me", requireExpert, (req, res) => {
    const t = (req as any).tester;
    res.json(t ? { code: t.code, profile: t.profile, stage: t.stage } : { code: null, profile: "experto" });
  });

  /** Avisos de fallos, mejoras y dudas de los probadores */
  app.post("/api/reports", requireExpert, rateLimit(60, 60 * 60_000), async (req, res) => {
    const kind = ["fallo", "mejora", "duda"].includes(req.body?.kind) ? req.body.kind : null;
    const text = typeof req.body?.text === "string" ? redactPersonalData(req.body.text).trim().slice(0, 2000) : "";
    if (!kind || text.length < 3) return res.status(400).json({ error: "datos" });
    const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);
    await db.addReport({ tester: codeOf(req, req.body?.expert) || null, kind, text, screen: str(req.body?.screen, 120), version: str(req.body?.version, 20), device: str(req.body?.device, 60), origin: "equipo" });
    avisar({ apartado: "Sugerencias y avisos", titulo: `${kind} · ${str(req.body?.screen, 120) || "sin pantalla"} · equipo de prueba`, texto: text });
    res.status(201).json({ ok: true });
  });
  app.get("/api/admin/reports", requireAdmin, async (_req, res) => res.json(await db.reports()));
  app.patch("/api/admin/reports/:id", requireAdmin, async (req, res) => {
    if (!["abierto", "en curso", "resuelto", "descartado"].includes(req.body?.status)) return res.status(400).json({ error: "status" });
    const note = typeof req.body?.note === "string" ? redactPersonalData(req.body.note).trim().slice(0, 300) || null : undefined;
    await db.setReport(Number(req.params.id), req.body.status, note); res.json({ ok: true });
  });

  /** Probadores: invitaciones personales */
  app.get("/api/admin/testers", requireAdmin, async (_req, res) => {
    const [T, R, P] = await Promise.all([db.testers(), db.all(), db.reports()]);
    res.json(T.map((t) => ({ ...t, valoraciones: R.filter((r) => r.expert === t.code).length, avisos: P.filter((p) => p.tester === t.code).length })));
  });
  app.post("/api/admin/testers", requireAdmin, async (req, res) => {
    const profile = req.body?.profile === "experto" ? "experto" : "docente";
    const stage = req.body?.stage === "secundaria" ? "secundaria" : req.body?.stage === "primaria" ? "primaria" : req.body?.stage === "infantil" ? "infantil" : null;
    const T = await db.testers();
    const pre = profile === "docente" ? "D" : "E";
    let n = T.filter((t) => t.code.startsWith(pre)).length + 1;
    while (T.some((t) => t.code === pre + n)) n++;
    const t = { code: pre + n, token: randomBytes(18).toString("base64url"), note: typeof req.body?.note === "string" ? req.body.note.slice(0, 120) : null, profile, stage };
    await db.addTester(t);
    res.status(201).json(t);
  });
  app.patch("/api/admin/testers/:code", requireAdmin, async (req, res) => { await db.setTester(req.params.code, !!req.body?.active); res.json({ ok: true }); });

  app.post("/api/admin/ai-evaluate", requireAdmin, async (_req, res) => {
    if (!aiAvailable()) return res.status(503).json({ error: "ai_unavailable" });
    if (!job.running) evaluatePending().catch(() => { job.running = false; });
    res.json(job);
  });

  app.get("/api/admin/reliability", requireAdmin, async (_req, res) => {
    const exps = await storage.getExperiences(true);
    const ai = new Map(exps.filter((e) => e.criteria).map((e) => [e.id, e.criteria as Row]));
    const rows = (await db.all()).filter((r) => ai.has(r.experience_id));
    const experts = Array.from(new Set(rows.map((r) => r.expert))).sort();
    const porCriterio = CRIT.map((k) => {
      const pairs = rows.map((r) => [ai.get(r.experience_id)![k]?.estado, r.ratings[k]] as [string, string]).filter(([a, b]) => a && b);
      const byItem = new Map<string, string[]>();
      rows.forEach((r) => byItem.set(r.experience_id, [...(byItem.get(r.experience_id) || []), r.ratings[k]]));
      return { criterio: k, ia_expertos: cohen(pairs), entre_expertos: fleiss(Array.from(byItem.values())) };
    });
    const porExperto = experts.map((x) => {
      const mine = rows.filter((r) => r.expert === x);
      const pairs = mine.flatMap((r) => CRIT.map((k) => [ai.get(r.experience_id)![k]?.estado, r.ratings[k]] as [string, string])).filter(([a, b]) => a && b);
      return { experto: x, aportaciones: mine.length, ...cohen(pairs) };
    });
    const all = CRIT.flatMap((k) => rows.map((r) => [ai.get(r.experience_id)![k]?.estado, r.ratings[k]] as [string, string])).filter(([a, b]) => a && b);
    const prof = new Map((await db.testers()).map((t) => [t.code, t.profile]));
    const pf = (c: string) => prof.get(c) || (c.startsWith("D") ? "docente" : "experto");
    const porPerfil = ["docente", "experto"].map((g) => {
      const mine = rows.filter((r) => pf(r.expert) === g);
      const pairs = mine.flatMap((r) => CRIT.map((k) => [ai.get(r.experience_id)![k]?.estado, r.ratings[k]] as [string, string])).filter(([a, b]) => a && b);
      return { perfil: g, personas: new Set(mine.map((r) => r.expert)).size, valoraciones: mine.length, ...cohen(pairs) };
    });
    const doc = rows.filter((r) => pf(r.expert) === "docente"), exp = rows.filter((r) => pf(r.expert) === "experto");
    const cross = doc.flatMap((d) => exp.filter((e) => e.experience_id === d.experience_id).flatMap((e) => CRIT.map((k) => [d.ratings[k], e.ratings[k]] as [string, string])));
    res.json({ porPerfil, docentesExpertos: cohen(cross), evaluadasIA: ai.size, pendientesIA: exps.filter((e) => e.status === "publicada" && e.kind !== "caso" && !e.criteria).length, valoracionesExpertas: rows.length, expertos: experts.length, global: cohen(all), porCriterio, porExperto, trabajo: job });
  });

  app.get("/api/admin/export/:what", requireAdmin, async (req, res, next) => {
    if (req.params.what === "avisos") return res.type("text/csv").attachment("educabot-avisos.csv").send(toCSV(await db.reports()));
    if (req.params.what === "probadores") return res.type("text/csv").attachment("educabot-probadores.csv").send(toCSV((await db.testers()).map(({ token, ...t }) => t)));
    if (req.params.what !== "expertos") return next();
    const exps = new Map((await storage.getExperiences(true)).map((e) => [e.id, e]));
    const out = (await db.all()).map((r) => {
      const e = exps.get(r.experience_id); const ai = (e?.criteria || {}) as Row;
      return { experto: r.expert, perfil: r.expert.startsWith("D") ? "docente" : "experto", aportacion: r.experience_id, titulo: e?.title, ambito: e?.area, ...Object.fromEntries(CRIT.flatMap((k) => [["ia_" + k, ai[k]?.estado], ["experto_" + k, r.ratings[k]]])), fecha: r.created_at };
    });
    res.type("text/csv").attachment("educabot-expertos.csv").send(toCSV(out));
  });
}
