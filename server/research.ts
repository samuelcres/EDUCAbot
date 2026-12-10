/**
 * @fileoverview Datos de investigación de EDUCAbot (fase de pilotaje, DBR)
 *
 * Solo se registran datos de quien da su consentimiento expreso para la investigación.
 * Cada participante se identifica con un código anónimo (P-XXXXXX), sin nombre, correo
 * ni centro (tampoco el centro piloto: no se registra en sus eventos). Puede retirarse en cualquier momento: se borran todos sus datos.
 *
 * Tablas: participants, research_events, surveys, conversations.
 */
import express, { type Express } from "express";
import pg from "pg";
import { randomBytes } from "crypto";
import { redactPersonalData } from "@shared/pii";
import { rateLimit, requireAdmin, toCSV } from "./guards";

type Row = Record<string, any>;

/* ---------- capa de datos: PostgreSQL o memoria ---------- */
interface ResearchStore {
  enroll(p: Row): Promise<string>;
  exists(code: string): Promise<Row | undefined>;
  addEvent(e: Row): Promise<void>;
  addSurvey(s: Row): Promise<void>;
  upsertConversation(c: Row): Promise<void>;
  setPost(code: string, post: Row): Promise<void>;
  withdraw(code: string): Promise<void>;
  rows(table: string): Promise<Row[]>;
}

const newCode = () => "P-" + randomBytes(4).toString("hex").toUpperCase().slice(0, 6);

class MemResearch implements ResearchStore {
  t: Record<string, Row[]> = { participants: [], research_events: [], surveys: [], conversations: [] };
  async enroll(p: Row) { const code = newCode(); this.t.participants.push({ ...p, code, created_at: new Date() }); return code; }
  async exists(code: string) { return this.t.participants.find((p) => p.code === code); }
  async addEvent(e: Row) { this.t.research_events.push({ ...e, created_at: new Date() }); }
  async addSurvey(s: Row) { this.t.surveys.push({ ...s, created_at: new Date() }); }
  async upsertConversation(c: Row) {
    const i = this.t.conversations.findIndex((x) => x.session === c.session);
    if (i >= 0) this.t.conversations[i] = { ...c, created_at: new Date() }; else this.t.conversations.push({ ...c, created_at: new Date() });
  }
  async setPost(code: string, post: Row) { const p = await this.exists(code); if (p) { p.post = post; p.post_at = new Date(); } }
  async withdraw(code: string) { for (const k in this.t) this.t[k] = this.t[k].filter((r) => (r.code ?? r.participant) !== code); }
  async rows(table: string) { return this.t[table] || []; }
}

class PgResearch implements ResearchStore {
  pool: pg.Pool;
  ready: Promise<void>;
  constructor(url: string) {
    this.pool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1|sslmode=disable/.test(url) ? undefined : { rejectUnauthorized: false }, max: 3 });
    this.ready = this.pool.query(`
      CREATE TABLE IF NOT EXISTS participants (
        code varchar PRIMARY KEY, stage text, years text, center text, role text,
        consent_conversations boolean NOT NULL DEFAULT false, pre jsonb, post jsonb, post_at timestamp,
        version text, created_at timestamp NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS research_events (
        id serial PRIMARY KEY, participant varchar NOT NULL, session varchar, version text,
        type text NOT NULL, data jsonb, created_at timestamp NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS surveys (
        id serial PRIMARY KEY, participant varchar NOT NULL, kind text NOT NULL, answers jsonb,
        score numeric, comment text, version text, created_at timestamp NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS conversations (
        session varchar PRIMARY KEY, participant varchar NOT NULL, mode text, area text, stage text,
        messages jsonb, version text, created_at timestamp NOT NULL DEFAULT now());
      -- el centro concreto no se vincula a ningún participante
      UPDATE research_events SET data = '{}'::jsonb WHERE type = 'micentro' AND data <> '{}'::jsonb;
      -- función agrupada en categorías amplias (evita reidentificar en centros pequeños)
      UPDATE participants SET role = CASE WHEN role IN ('Tutoría','Especialidad') THEN 'Docencia (tutoría o especialidad)' ELSE 'Otras funciones' END
        WHERE role IS NOT NULL AND role <> '' AND role NOT IN ('Docencia (tutoría o especialidad)','Otras funciones');
    `).then(() => undefined);
  }
  async q(sql: string, params: unknown[] = []) { await this.ready; return (await this.pool.query(sql, params)).rows; }
  async enroll(p: Row) {
    const code = newCode();
    await this.q(`INSERT INTO participants (code, stage, years, center, role, consent_conversations, pre, version) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [code, p.stage, p.years, p.center, p.role, !!p.consent_conversations, JSON.stringify(p.pre || {}), p.version]);
    return code;
  }
  async exists(code: string) { return (await this.q("SELECT * FROM participants WHERE code=$1", [code]))[0]; }
  async addEvent(e: Row) {
    await this.q("INSERT INTO research_events (participant, session, version, type, data) VALUES ($1,$2,$3,$4,$5)",
      [e.participant, e.session, e.version, e.type, JSON.stringify(e.data || {})]);
  }
  async addSurvey(s: Row) {
    await this.q("INSERT INTO surveys (participant, kind, answers, score, comment, version) VALUES ($1,$2,$3,$4,$5,$6)",
      [s.participant, s.kind, JSON.stringify(s.answers || {}), s.score ?? null, s.comment ?? null, s.version]);
  }
  async upsertConversation(c: Row) {
    await this.q(`INSERT INTO conversations (session, participant, mode, area, stage, messages, version) VALUES ($1,$2,$3,$4,$5,$6,$7)
      ON CONFLICT (session) DO UPDATE SET messages=EXCLUDED.messages, created_at=now()`,
      [c.session, c.participant, c.mode, c.area, c.stage, JSON.stringify(c.messages || []), c.version]);
  }
  async setPost(code: string, post: Row) { await this.q("UPDATE participants SET post=$2, post_at=now() WHERE code=$1", [code, JSON.stringify(post)]); }
  async withdraw(code: string) {
    for (const t of ["research_events", "surveys", "conversations"]) await this.q(`DELETE FROM ${t} WHERE participant=$1`, [code]);
    await this.q("DELETE FROM participants WHERE code=$1", [code]);
  }
  async rows(table: string) {
    if (!["participants", "research_events", "surveys", "conversations"].includes(table)) return [];
    return this.q(`SELECT * FROM ${table} ORDER BY created_at`);
  }
}

export const research: ResearchStore = process.env.DATABASE_URL ? new PgResearch(process.env.DATABASE_URL) : new MemResearch();

/* ---------- utilidades ---------- */
const s = (v: unknown, max = 200) => (typeof v === "string" ? redactPersonalData(v).slice(0, max) : null);
const likert = (o: unknown, n: number) => {
  const a = (o && typeof o === "object" ? o : {}) as Row;
  const out: Row = {};
  for (let i = 1; i <= n; i++) { const v = Number(a["q" + i]); if (v >= 1 && v <= 5) out["q" + i] = v; }
  return out;
};
/** Puntuación SUS (0-100): ítems impares (x-1), pares (5-x), suma × 2,5 */
function susScore(a: Row): number | null {
  let t = 0;
  for (let i = 1; i <= 10; i++) { const v = a["q" + i]; if (!v) return null; t += i % 2 ? v - 1 : 5 - v; }
  return t * 2.5;
}
const mean = (a: Row) => { const v = Object.values(a).map(Number); return v.length ? Math.round((v.reduce((x, y) => x + y, 0) / v.length) * 100) / 100 : null; };

/** Función principal en categorías amplias, para que nadie sea reconocible en un centro pequeño */
const roleCat = (v: unknown) => { const r = s(v, 60); if (!r) return null; return /^(Docencia|Tutor|Especialidad)/i.test(r) ? "Docencia (tutoría o especialidad)" : "Otras funciones"; };

/* ---------- rutas ---------- */
export function registerResearchRoutes(app: Express) {
  const known = new Set<string>();
  const valid = async (code: unknown) => {
    if (typeof code !== "string" || !/^P-[A-F0-9]{6}$/.test(code)) return false;
    if (known.has(code)) return true;
    const ok = !!(await research.exists(code));
    if (ok) known.add(code);
    return ok;
  };

  app.get("/api/config", (_req, res) => {
    res.json({ contact: process.env.CONTACTO_PRIVACIDAD || null });
  });

  app.post("/api/research/enroll", rateLimit(10, 60 * 60_000), async (req, res) => {
    const b = req.body || {};
    const code = await research.enroll({
      stage: s(b.stage, 40), years: s(b.years, 20), center: s(b.center, 40), role: roleCat(b.role),
      consent_conversations: !!b.consentConversations, pre: likert(b.pre, 5), version: s(b.version, 20),
    });
    known.add(code);
    res.status(201).json({ code });
  });

  app.get("/api/research/me/:code", async (req, res) => {
    const p = await research.exists(req.params.code);
    if (!p) return res.status(404).json({ error: "not_found" });
    res.json({ code: p.code, createdAt: p.created_at, post: !!p.post, consentConversations: !!p.consent_conversations });
  });

  app.post("/api/research/event", rateLimit(600, 60 * 60_000), async (req, res) => {
    const b = req.body || {};
    if (!(await valid(b.participant))) return res.status(404).json({ error: "not_found" });
    const data = b.data && typeof b.data === "object" ? JSON.parse(JSON.stringify(b.data).slice(0, 2000) || "{}") : {};
    await research.addEvent({ participant: b.participant, session: s(b.session, 40), version: s(b.version, 20), type: s(b.type, 40), data });
    res.status(204).end();
  });

  app.post("/api/research/survey", rateLimit(30, 60 * 60_000), async (req, res) => {
    const b = req.body || {};
    if (!(await valid(b.participant))) return res.status(404).json({ error: "not_found" });
    const kind = ["sus", "utilidad", "post"].includes(b.kind) ? b.kind : null;
    if (!kind) return res.status(400).json({ error: "kind" });
    const answers = likert(b.answers, kind === "sus" ? 10 : kind === "utilidad" ? 4 : 5);
    const score = kind === "sus" ? susScore(answers) : mean(answers);
    await research.addSurvey({ participant: b.participant, kind, answers, score, comment: s(b.comment, 1500), version: s(b.version, 20) });
    if (kind === "post") await research.setPost(b.participant, answers);
    res.status(201).json({ score });
  });

  // sendBeacon envía text/plain: se acepta también así
  app.post("/api/research/conversation", express.text({ type: "text/plain", limit: "1mb" }), rateLimit(300, 60 * 60_000), async (req, res) => {
    let b = req.body || {};
    if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
    const p = typeof b.participant === "string" ? await research.exists(b.participant) : undefined;
    if (!p || !p.consent_conversations) return res.status(204).end();
    const messages = (Array.isArray(b.messages) ? b.messages : []).slice(0, 200)
      .filter((m: any) => m && typeof m.text === "string")
      .map((m: any) => ({ bot: !!m.bot, text: redactPersonalData(m.text).slice(0, 4000), ts: s(m.ts, 10) }));
    if (messages.length < 2) return res.status(204).end();
    await research.upsertConversation({ session: s(b.session, 40), participant: b.participant, mode: s(b.mode, 20), area: s(b.area, 20), stage: s(b.stage, 20), messages, version: s(b.version, 20) });
    res.status(204).end();
  });

  app.post("/api/research/withdraw", rateLimit(10, 60 * 60_000), async (req, res) => {
    const code = req.body?.participant;
    if (!(await valid(code))) return res.status(404).json({ error: "not_found" });
    await research.withdraw(code);
    known.delete(code);
    res.json({ ok: true });
  });

  /* ---------- administración ---------- */
  app.get("/api/admin/research/summary", requireAdmin, async (_req, res) => {
    const [p, e, sv, c] = await Promise.all(["participants", "research_events", "surveys", "conversations"].map((t) => research.rows(t)));
    const avg = (k: string) => { const v = sv.filter((x) => x.kind === k && x.score != null).map((x) => Number(x.score)); return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null; };
    res.json({
      participantes: p.length, conPost: p.filter((x) => x.post).length, eventos: e.length, conversaciones: c.length,
      sus: { n: sv.filter((x) => x.kind === "sus").length, media: avg("sus") },
      utilidad: { n: sv.filter((x) => x.kind === "utilidad").length, media: avg("utilidad") },
      sesiones: new Set(e.map((x) => x.session)).size,
    });
  });

  app.get("/api/admin/export/:what", requireAdmin, async (req, res, next) => {
    const map: Record<string, string> = { participantes: "participants", eventos: "research_events", cuestionarios: "surveys", conversaciones: "conversations" };
    const table = map[req.params.what];
    if (!table) return next();
    let rows = await research.rows(table);
    // aplanar respuestas Likert en columnas para SPSS / R
    if (table === "participants") rows = rows.map(({ pre, post, ...r }) => ({ ...r, ...Object.fromEntries(Object.entries(pre || {}).map(([k, v]) => ["pre_" + k, v])), ...Object.fromEntries(Object.entries(post || {}).map(([k, v]) => ["post_" + k, v])) }));
    if (table === "surveys") rows = rows.map(({ answers, ...r }) => ({ ...r, ...(answers || {}) }));
    if (table === "conversations") rows = rows.map(({ messages, ...r }) => ({ ...r, mensajes: (messages || []).length, transcripcion: (messages || []).map((m: Row) => `${m.bot ? "EDUCAbot" : "Docente"}: ${m.text}`).join("\n") }));
    res.type("text/csv").attachment(`educabot-${req.params.what}.csv`).send(toCSV(rows));
  });
}
