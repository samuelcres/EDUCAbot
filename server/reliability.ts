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
import { requireAdmin, toCSV, rateLimit } from "./guards";
import { storage } from "./storage";
import { runTask, aiAvailable } from "./ai";

type Row = Record<string, any>;
const CRIT = ["innovadora", "efectiva", "sostenible", "replicable"] as const;
const CAT = ["si", "parcial", "no"];

/* ---------- almacenamiento ---------- */
interface Store { upsert(r: Row): Promise<void>; all(): Promise<Row[]>; }
class Mem implements Store {
  rows: Row[] = [];
  async upsert(r: Row) { this.rows = this.rows.filter((x) => !(x.expert === r.expert && x.experience_id === r.experience_id)); this.rows.push({ ...r, created_at: new Date() }); }
  async all() { return this.rows; }
}
class Pg implements Store {
  pool: pg.Pool; ready: Promise<unknown>;
  constructor(url: string) {
    this.pool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1|sslmode=disable/.test(url) ? undefined : { rejectUnauthorized: false }, max: 2 });
    this.ready = this.pool.query(`CREATE TABLE IF NOT EXISTS expert_ratings (id serial PRIMARY KEY, expert varchar NOT NULL, experience_id varchar NOT NULL, ratings jsonb NOT NULL, created_at timestamp NOT NULL DEFAULT now(), UNIQUE (expert, experience_id));`);
  }
  async upsert(r: Row) {
    await this.ready;
    await this.pool.query(`INSERT INTO expert_ratings (expert, experience_id, ratings) VALUES ($1,$2,$3) ON CONFLICT (expert, experience_id) DO UPDATE SET ratings=EXCLUDED.ratings, created_at=now()`, [r.expert, r.experience_id, JSON.stringify(r.ratings)]);
  }
  async all() { await this.ready; return (await this.pool.query("SELECT * FROM expert_ratings ORDER BY created_at")).rows; }
}
const db: Store = process.env.DATABASE_URL ? new Pg(process.env.DATABASE_URL) : new Mem();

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
  const pend = (await storage.getExperiences()).filter((e) => !e.criteria || !Object.keys(e.criteria as object).length);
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

function requireExpert(req: Request, res: Response, next: NextFunction) {
  const t = req.get("x-expert-token");
  const ok = (process.env.EXPERT_TOKEN && t === process.env.EXPERT_TOKEN) || (process.env.ADMIN_TOKEN && t === process.env.ADMIN_TOKEN);
  if (!process.env.EXPERT_TOKEN && !process.env.ADMIN_TOKEN) return res.status(403).json({ error: "expert_disabled" });
  if (!ok) return res.status(401).json({ error: "unauthorized" });
  next();
}
const expertCode = (v: unknown) => (typeof v === "string" ? v.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12) : "");

export function registerReliabilityRoutes(app: Express) {
  /** Aportaciones evaluadas por la IA, sin mostrar esa evaluación (valoración a ciegas) */
  app.get("/api/expert/items", requireExpert, async (req, res) => {
    const code = expertCode(req.query.expert);
    const mine = new Map((await db.all()).filter((r) => r.expert === code).map((r) => [r.experience_id, r.ratings]));
    const L = (await storage.getExperiences()).filter((e) => e.criteria && Object.keys(e.criteria as object).length);
    res.json(L.map((e) => ({ id: e.id, title: e.title, area: e.area, stage: e.stage, content: e.content, mine: mine.get(e.id) || null })));
  });
  app.post("/api/expert/rate", requireExpert, rateLimit(2000, 60 * 60_000), async (req, res) => {
    const code = expertCode(req.body?.expert);
    const v = req.body?.ratings || {};
    if (!code) return res.status(400).json({ error: "expert" });
    if (!CRIT.every((k) => CAT.includes(v[k]))) return res.status(400).json({ error: "ratings" });
    await db.upsert({ expert: code, experience_id: String(req.body.experienceId), ratings: Object.fromEntries(CRIT.map((k) => [k, v[k]])) });
    res.json({ ok: true });
  });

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
    res.json({ evaluadasIA: ai.size, pendientesIA: exps.filter((e) => e.status === "publicada" && !e.criteria).length, valoracionesExpertas: rows.length, expertos: experts.length, global: cohen(all), porCriterio, porExperto, trabajo: job });
  });

  app.get("/api/admin/export/:what", requireAdmin, async (req, res, next) => {
    if (req.params.what !== "expertos") return next();
    const exps = new Map((await storage.getExperiences(true)).map((e) => [e.id, e]));
    const out = (await db.all()).map((r) => {
      const e = exps.get(r.experience_id); const ai = (e?.criteria || {}) as Row;
      return { experto: r.expert, aportacion: r.experience_id, titulo: e?.title, ambito: e?.area, ...Object.fromEntries(CRIT.flatMap((k) => [["ia_" + k, ai[k]?.estado], ["experto_" + k, r.ratings[k]]])), fecha: r.created_at };
    });
    res.type("text/csv").attachment("educabot-expertos.csv").send(toCSV(out));
  });
}
