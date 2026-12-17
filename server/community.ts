/**
 * @fileoverview Comunidad: comentarios entre docentes, seguimiento a 30 días y retos del mes.
 */
import type { Express } from "express";
import pg from "pg";
import { redactPersonalData } from "@shared/pii";
import { rateLimit, requireAdmin, toCSV } from "./guards";
import { storage } from "./storage";
import { avisar } from "./avisos";

type Row = Record<string, any>;
const TABLES = {
  comments: `CREATE TABLE IF NOT EXISTS comments (id serial PRIMARY KEY, experience_id varchar NOT NULL, device varchar, text text NOT NULL, status text NOT NULL DEFAULT 'publicada', created_at timestamp NOT NULL DEFAULT now());
    ALTER TABLE comments ADD COLUMN IF NOT EXISTS util integer NOT NULL DEFAULT 0;`,
  followups: `CREATE TABLE IF NOT EXISTS followups (id serial PRIMARY KEY, experience_id varchar NOT NULL, device varchar, participant varchar, result text NOT NULL, text text, created_at timestamp NOT NULL DEFAULT now());`,
  ia_feedback: `CREATE TABLE IF NOT EXISTS ia_feedback (id serial PRIMARY KEY, criterio text NOT NULL, estado text, motivo text, comentario text, area text, stage text, mode text, device varchar, participant varchar, created_at timestamp NOT NULL DEFAULT now());`,
  views: `CREATE TABLE IF NOT EXISTS views (id serial PRIMARY KEY, experience_id varchar NOT NULL, device varchar NOT NULL, created_at timestamp NOT NULL DEFAULT now(), UNIQUE (experience_id, device));`,
  circles: `CREATE TABLE IF NOT EXISTS circles (code varchar PRIMARY KEY, name text NOT NULL, created_at timestamp NOT NULL DEFAULT now());`,
  settings: `CREATE TABLE IF NOT EXISTS settings (key varchar PRIMARY KEY, value jsonb, updated_at timestamp NOT NULL DEFAULT now());`,
};

interface Store { insert(t: string, r: Row): Promise<Row>; list(t: string, where?: Row): Promise<Row[]>; update(t: string, id: number, r: Row): Promise<void>; getSetting(k: string): Promise<any>; setSetting(k: string, v: any): Promise<void>; renameCircle(code: string, name: string): Promise<void>; }

class Mem implements Store {
  t: Record<string, Row[]> = { comments: [], followups: [], ia_feedback: [], views: [], circles: [] }; s: Record<string, any> = {}; n = 1;
  async insert(t: string, r: Row) { const row = { id: this.n++, status: t === "comments" ? "publicada" : undefined, created_at: new Date(), ...r }; this.t[t].push(row); return row; }
  async list(t: string, where: Row = {}) { return this.t[t].filter((r) => Object.entries(where).every(([k, v]) => r[k] === v)); }
  async update(t: string, id: number, r: Row) { const x = this.t[t].find((y) => y.id === id); if (x) Object.assign(x, r); }
  async getSetting(k: string) { return this.s[k] ?? null; }
  async setSetting(k: string, v: any) { this.s[k] = v; }
  async renameCircle(code: string, name: string) { for (const c of this.t.circles) if (c.code === code) c.name = name; }
}

class Pg implements Store {
  pool: pg.Pool; ready: Promise<unknown>;
  constructor(url: string) {
    this.pool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1|sslmode=disable/.test(url) ? undefined : { rejectUnauthorized: false }, max: 2 });
    this.ready = this.pool.query(Object.values(TABLES).join("\n"));
  }
  async q(sql: string, p: unknown[] = []) { await this.ready; return (await this.pool.query(sql, p)).rows; }
  async insert(t: string, r: Row) { const k = Object.keys(r); return (await this.q(`INSERT INTO ${t} (${k.join(",")}) VALUES (${k.map((_, i) => "$" + (i + 1)).join(",")}) RETURNING *`, Object.values(r)))[0]; }
  async list(t: string, where: Row = {}) { const k = Object.keys(where); return this.q(`SELECT * FROM ${t}${k.length ? " WHERE " + k.map((x, i) => `${x}=$${i + 1}`).join(" AND ") : ""} ORDER BY created_at`, Object.values(where)); }
  async update(t: string, id: number, r: Row) { const k = Object.keys(r); await this.q(`UPDATE ${t} SET ${k.map((x, i) => `${x}=$${i + 2}`).join(",")} WHERE id=$1`, [id, ...Object.values(r)]); }
  async getSetting(k: string) { return (await this.q("SELECT value FROM settings WHERE key=$1", [k]))[0]?.value ?? null; }
  async setSetting(k: string, v: any) { await this.q("INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", [k, JSON.stringify(v)]); }
  async renameCircle(code: string, name: string) { await this.q("UPDATE circles SET name=$2 WHERE code=$1", [code, name]); }
}

const db: Store = process.env.DATABASE_URL ? new Pg(process.env.DATABASE_URL) : new Mem();
const str = (v: unknown, max: number) => (typeof v === "string" ? redactPersonalData(v).trim().slice(0, max) : "");
const RESULTS = ["funciono", "parcial", "no"];

/** Recuento de «funcionó / a medias / no» por aportación (lo usa también la IA) */
/** Comentarios y «lo he probado» creados desde un instante (para el resumen de actividad) */
export async function actividadDesde(desde: number): Promise<{ comentarios: Row[]; seguimientos: Row[] }> {
  const f = (r: Row) => +new Date(r.created_at) >= desde;
  return { comentarios: (await db.list("comments")).filter(f), seguimientos: (await db.list("followups")).filter(f) };
}
export async function followupCounts(): Promise<Record<string, Row>> {
  const out: Record<string, Row> = {};
  for (const f of await db.list("followups")) { const o = (out[f.experience_id] ??= { funciono: 0, parcial: 0, no: 0 }); o[f.result]++; }
  return out;
}

export function registerCommunityRoutes(app: Express) {
  /* comentarios */
  app.get("/api/experiences/:id/comments", async (req, res) => {
    const L = await db.list("comments", { experience_id: req.params.id, status: "publicada" });
    res.json(L.map((c) => ({ id: c.id, text: c.text, createdAt: c.created_at, util: c.util || 0 })));
  });
  app.post("/api/experiences/:id/comments", rateLimit(20, 60 * 60_000), async (req, res) => {
    if (req.body?.website) return res.status(201).json({ ok: true });
    const text = str(req.body?.text, 800);
    if (text.length < 3) return res.status(400).json({ error: "text" });
    const exp = await storage.getExperience(req.params.id);
    if (!exp) return res.status(404).json({ error: "not_found" });
    const status = process.env.MODERACION_PREVIA === "1" ? "pendiente" : "publicada";
    const c = await db.insert("comments", { experience_id: req.params.id, device: str(req.body?.device, 60) || null, text, status });
    avisar({ apartado: "Comentarios y propuestas", titulo: `En «${exp.title}»${status === "pendiente" ? " (pendiente de moderar)" : ""}`, texto: text });
    res.status(201).json({ id: c.id, text: c.text, createdAt: c.created_at, status });
  });

  /** Voto «útil» a una respuesta o comentario */
  app.post("/api/comments/:id/util", rateLimit(100, 60 * 60_000), async (req, res) => {
    const c = (await db.list("comments")).find((x) => x.id === Number(req.params.id));
    if (!c) return res.status(404).json({ error: "not_found" });
    const util = (c.util || 0) + (req.body?.undo ? -1 : 1);
    await db.update("comments", c.id, { util: Math.max(0, util) });
    res.json({ util: Math.max(0, util) });
  });

  /* seguimiento a 30 días */
  app.post("/api/followups", rateLimit(30, 60 * 60_000), async (req, res) => {
    const b = req.body || {};
    if (!RESULTS.includes(b.result)) return res.status(400).json({ error: "result" });
    const exp = await storage.getExperience(String(b.experienceId || ""));
    if (!exp) return res.status(404).json({ error: "not_found" });
    await db.insert("followups", { experience_id: b.experienceId, device: str(b.device, 60) || null, participant: str(b.participant, 12) || null, result: b.result, text: str(b.text, 1000) || null });
    avisar({ apartado: "Lo he probado", titulo: `«${exp.title}»: ${({ funciono: "funcionó", parcial: "a medias", no: "no funcionó" } as Row)[b.result]}`, texto: str(b.text, 1000) });
    res.status(201).json({ ok: true });
  });
  app.get("/api/followups/summary", async (_req, res) => res.json(await followupCounts()));
  /** «Cómo lo adapté»: lo que cuentan quienes lo aplicaron (sin moderación previa activa) */
  app.get("/api/experiences/:id/followups", async (req, res) => {
    if (process.env.MODERACION_PREVIA === "1") return res.json([]);
    const L = await db.list("followups", { experience_id: req.params.id });
    res.json(L.filter((f) => f.text).reverse().slice(0, 20).map((f) => ({ result: f.result, text: f.text, createdAt: f.created_at })));
  });

  /* desacuerdo con la valoración de la IA (transparencia y fiabilidad) */
  app.post("/api/ia-feedback", rateLimit(40, 60 * 60_000), async (req, res) => {
    const b = req.body || {};
    const criterio = str(b.criterio, 30);
    if (!["innovadora", "efectiva", "sostenible", "replicable"].includes(criterio)) return res.status(400).json({ error: "criterio" });
    await db.insert("ia_feedback", { criterio, estado: str(b.estado, 10) || null, motivo: str(b.motivo, 600) || null, comentario: str(b.comentario, 1000) || null, area: str(b.area, 30) || null, stage: str(b.stage, 20) || null, mode: str(b.mode, 20) || null, device: str(b.device, 60) || null, participant: str(b.participant, 12) || null });
    res.status(201).json({ ok: true });
  });

  /* lecturas: cuántas personas distintas han abierto cada aportación */
  app.post("/api/experiences/:id/view", rateLimit(300, 60 * 60_000), async (req, res) => {
    const device = str(req.body?.device, 60);
    if (!device) return res.status(400).json({ error: "device" });
    const prev = await db.list("views", { experience_id: req.params.id, device });
    if (!prev.length) { try { await db.insert("views", { experience_id: req.params.id, device }); } catch { /* duplicada */ } }
    res.json({ ok: true });
  });
  app.get("/api/views/summary", async (_req, res) => {
    const out: Record<string, number> = {};
    for (const v of await db.list("views")) out[v.experience_id] = (out[v.experience_id] || 0) + 1;
    res.json(out);
  });

  /* centros de la prueba piloto: su espacio existe siempre */
  /* nombres provisionales hasta que se comunique oficialmente el piloto; los códigos internos no cambian para no perder aportaciones */
  for (const c of [{ code: "CEN-BERROCAL", name: "CEIP A" }, { code: "CEN-TARTESSOS", name: "IES B" }])
    db.list("circles", { code: c.code }).then(async (r) => { if (!r.length) await db.insert("circles", c); else if (r[0].name !== c.name) await db.renameCircle(c.code, c.name); }).catch(() => {});

  /* círculos de colegas: grupos pequeños que comparten con un código */
  app.post("/api/circles", rateLimit(10, 60 * 60_000), async (req, res) => {
    const name = str(req.body?.name, 60);
    if (name.length < 3) return res.status(400).json({ error: "name" });
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = "CIR-" + Array.from({ length: 6 }, () => A[Math.floor(Math.random() * A.length)]).join("");
    await db.insert("circles", { code, name });
    res.status(201).json({ code, name });
  });
  app.get("/api/circles/:code", async (req, res) => {
    const c = (await db.list("circles", { code: String(req.params.code).toUpperCase() }))[0];
    if (!c) return res.status(404).json({ error: "not_found" });
    res.json({ code: c.code, name: c.name });
  });

  /* retos del mes */
  app.get("/api/retos", async (_req, res) => res.json((await db.getSetting("retos")) || {}));
  app.put("/api/admin/retos", requireAdmin, async (req, res) => {
    const b = req.body || {};
    const v = { mes: str(b.mes, 40), diversidad: str(b.diversidad, 400), metodologia: str(b.metodologia, 400), convivencia: str(b.convivencia, 400), evaluacion: str(b.evaluacion, 400) };
    await db.setSetting("retos", v);
    res.json(v);
  });

  /* moderación y exportación */
  app.get("/api/admin/comments", requireAdmin, async (_req, res) => res.json((await db.list("comments")).reverse()));
  app.patch("/api/admin/comments/:id", requireAdmin, async (req, res) => {
    if (!["publicada", "pendiente", "oculta"].includes(req.body?.status)) return res.status(400).json({ error: "status" });
    await db.update("comments", Number(req.params.id), { status: req.body.status });
    res.json({ ok: true });
  });
  app.get("/api/admin/export/:what", requireAdmin, async (req, res, next) => {
    const t = { comentarios: "comments", seguimientos: "followups", desacuerdos_ia: "ia_feedback" }[req.params.what];
    if (!t) return next();
    res.type("text/csv").attachment(`educabot-${req.params.what}.csv`).send(toCSV(await db.list(t)));
  });
}
