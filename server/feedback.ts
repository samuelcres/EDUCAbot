/**
 * @fileoverview Buzón de sugerencias abierto a cualquier docente, estado de las
 * sugerencias propias, mejoras publicadas en la portada, valoraciones rápidas
 * tras momentos clave y resumen semanal privado para el responsable.
 *
 * Nada de esto pide ni guarda datos personales: los textos pasan por la capa de
 * anonimización y cada dispositivo se identifica solo con un código aleatorio.
 */
import type { Express } from "express";
import pg from "pg";
import { createHmac, timingSafeEqual } from "crypto";
import { redactPersonalData } from "@shared/pii";
import { rateLimit, requireAdmin } from "./guards";
import { reportsDb } from "./reliability";
import { storage } from "./storage";
import { actividadDesde } from "./community";
import { avisar } from "./avisos";

type Row = Record<string, any>;
const KINDS = ["fallo", "mejora", "duda"];
export const MOMENTOS: Record<string, string> = {
  publicar_practica: "Tras publicar una práctica",
  publicar_recomendacion: "Tras publicar una recomendación",
  publicar_caso: "Tras plantear un caso propio",
  retro_caso: "Tras la retroalimentación de un caso",
};
const str = (v: unknown, n: number) => (typeof v === "string" ? redactPersonalData(v).trim().slice(0, n) : "");
const raw = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[^\w.\- /áéíóúüñ·›]/gi, "").slice(0, n) : "");

/* ---------- valoraciones rápidas ---------- */
interface Store { add(r: Row): Promise<void>; all(): Promise<Row[]>; }
class Mem implements Store { rows: Row[] = []; n = 1; async add(r: Row) { this.rows.push({ id: this.n++, ...r, created_at: new Date() }); } async all() { return this.rows; } }
class Pg implements Store {
  pool: pg.Pool; ready: Promise<unknown>;
  constructor(url: string) {
    this.pool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1|sslmode=disable/.test(url) ? undefined : { rejectUnauthorized: false }, max: 2 });
    this.ready = this.pool.query(`CREATE TABLE IF NOT EXISTS micro_feedback (id serial PRIMARY KEY, momento text NOT NULL, puntuacion integer NOT NULL, comentario text, device varchar, version text, created_at timestamp NOT NULL DEFAULT now());`);
  }
  async add(r: Row) { await this.ready; await this.pool.query("INSERT INTO micro_feedback (momento, puntuacion, comentario, device, version) VALUES ($1,$2,$3,$4,$5)", [r.momento, r.puntuacion, r.comentario, r.device, r.version]); }
  async all() { await this.ready; return (await this.pool.query("SELECT * FROM micro_feedback ORDER BY created_at DESC")).rows; }
}
const micro: Store = process.env.DATABASE_URL ? new Pg(process.env.DATABASE_URL) : new Mem();

function microSummary(rows: Row[]) {
  return Object.entries(MOMENTOS).map(([k, l]) => {
    const R = rows.filter((r) => r.momento === k);
    const media = R.length ? Math.round((R.reduce((a, r) => a + r.puntuacion, 0) / R.length) * 10) / 10 : null;
    return { momento: k, nombre: l, n: R.length, media, reparto: [1, 2, 3, 4, 5].map((v) => R.filter((r) => r.puntuacion === v).length) };
  });
}

/* ---------- enlace privado del resumen semanal ---------- */
const digestKey = () => (process.env.ADMIN_TOKEN ? createHmac("sha256", process.env.ADMIN_TOKEN).update("educabot-resumen-semanal").digest("base64url").slice(0, 32) : "");
const sameKey = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function registerFeedbackRoutes(app: Express) {
  /** Buzón abierto: cualquier persona puede enviar un fallo, una mejora o una duda */
  app.post("/api/sugerencias", rateLimit(8, 60 * 60_000), async (req, res) => {
    const b = req.body || {};
    if (b.website) return res.status(201).json({ ok: true }); // trampa para robots
    const kind = KINDS.includes(b.kind) ? b.kind : null;
    const text = str(b.text, 2000);
    if (!kind || text.length < 3) return res.status(400).json({ error: "datos" });
    await reportsDb.add({ tester: null, kind, text, screen: raw(b.screen, 120) || null, version: raw(b.version, 20) || null, device: raw(b.device, 60) || null, origin: "abierto" });
    avisar({ apartado: "Sugerencias y avisos", titulo: `${kind} · ${raw(b.screen, 120) || "sin pantalla"} · buzón abierto`, texto: text });
    res.status(201).json({ ok: true });
  });

  /** Estado de las sugerencias enviadas desde este dispositivo */
  app.get("/api/mis-sugerencias", rateLimit(120, 60 * 60_000), async (req, res) => {
    const d = raw(req.query.device, 60);
    if (d.length < 8) return res.json([]);
    res.json((await reportsDb.all()).filter((r) => r.device === d).map((r) => ({ id: r.id, kind: r.kind, text: r.text, status: r.status, note: r.note || null, created_at: r.created_at, resolved_at: r.resolved_at || null })));
  });

  /** Mejoras hechas gracias a las sugerencias (solo las que tienen una nota pública) */
  app.get("/api/mejoras", async (_req, res) => {
    const L = (await reportsDb.all()).filter((r) => r.status === "resuelto" && r.note);
    L.sort((a, b) => +new Date(b.resolved_at || b.created_at) - +new Date(a.resolved_at || a.created_at));
    res.json(L.slice(0, 4).map((r) => ({ note: r.note, kind: r.kind, fecha: r.resolved_at || r.created_at })));
  });

  /** Valoración rápida tras un momento clave (1 a 5 y comentario opcional) */
  app.post("/api/valoracion-rapida", rateLimit(30, 60 * 60_000), async (req, res) => {
    const b = req.body || {};
    const p = Number(b.puntuacion);
    if (!MOMENTOS[b.momento] || !Number.isInteger(p) || p < 1 || p > 5) return res.status(400).json({ error: "datos" });
    await micro.add({ momento: b.momento, puntuacion: p, comentario: str(b.comentario, 600) || null, device: raw(b.device, 60) || null, version: raw(b.version, 20) || null });
    avisar({ apartado: "Valoraciones rápidas", titulo: `${MOMENTOS[b.momento]}: ${p} de 5`, texto: str(b.comentario, 600) });
    res.status(201).json({ ok: true });
  });
  app.get("/api/admin/valoraciones-rapidas", requireAdmin, async (_req, res) => {
    const rows = await micro.all();
    res.json({ resumen: microSummary(rows), comentarios: rows.filter((r) => r.comentario).slice(0, 60).map((r) => ({ momento: MOMENTOS[r.momento] || r.momento, puntuacion: r.puntuacion, comentario: r.comentario, fecha: r.created_at })) });
  });

  /** Enlace privado del resumen semanal (solo se muestra en el panel de administración) */
  app.get("/api/admin/enlace-resumen", requireAdmin, (_req, res) => res.json({ path: "/api/resumen/" + digestKey() }));
  app.get("/api/resumen/:key", rateLimit(30, 60 * 60_000), async (req, res) => {
    const k = digestKey();
    if (!k || !sameKey(String(req.params.key), k)) return res.status(404).json({ error: "not_found" });
    // periodo: ?horas=N (1-720) o ?dias=N (1-60); por defecto, 7 días
    const horas = Number(req.query.horas) > 0 ? Math.min(Number(req.query.horas), 720) : Math.min(Math.max(Number(req.query.dias) || 7, 1), 60) * 24;
    const dias = Math.round((horas / 24) * 10) / 10;
    const desde = Date.now() - horas * 36e5;
    const R = await reportsDb.all(), M = await micro.all();
    const fmt = (r: Row) => ({ id: r.id, tipo: r.kind, texto: r.text, pantalla: r.screen, origen: r.origin === "abierto" ? "buzón abierto" : "equipo de prueba" + (r.tester ? " (" + r.tester + ")" : ""), estado: r.status, fecha: r.created_at });
    const nuevos = R.filter((r) => +new Date(r.created_at) >= desde);
    const abiertos = R.filter((r) => r.status === "abierto" || r.status === "en curso");
    res.json({
      generado: new Date().toISOString(), periodo_dias: dias, periodo_horas: horas,
      actividad: await (async () => {
        const E = await storage.getExperiences(true);
        const tit = new Map(E.map((e: any) => [e.id, e.title]));
        const nuevas = E.filter((e: any) => e.authorId !== "ejemplo" && +new Date(e.createdAt) >= desde);
        const { comentarios, seguimientos } = await actividadDesde(desde);
        return {
          aportaciones_nuevas: nuevas.map((e: any) => ({ tipo: e.kind, titulo: e.title, ambito: e.area, estado: e.status, fecha: e.createdAt })),
          comentarios_y_propuestas: comentarios.map((c) => ({ en: tit.get(c.experience_id) || c.experience_id, texto: String(c.text).slice(0, 600), estado: c.status, fecha: c.created_at })),
          lo_he_probado: seguimientos.map((f) => ({ en: tit.get(f.experience_id) || f.experience_id, resultado: f.result, texto: f.text ? String(f.text).slice(0, 400) : null, fecha: f.created_at })),
        };
      })(),
      avisos: {
        nuevos: nuevos.map(fmt),
        pendientes_por_tipo: Object.fromEntries(KINDS.map((t) => [t, abiertos.filter((r) => r.kind === t).length])),
        pendientes: abiertos.slice(0, 80).map(fmt),
        resueltos_en_el_periodo: R.filter((r) => r.status === "resuelto" && r.resolved_at && +new Date(r.resolved_at) >= desde).length,
      },
      valoraciones_rapidas: {
        periodo: microSummary(M.filter((r) => +new Date(r.created_at) >= desde)),
        total: microSummary(M),
        comentarios: M.filter((r) => r.comentario && +new Date(r.created_at) >= desde).map((r) => ({ momento: MOMENTOS[r.momento] || r.momento, puntuacion: r.puntuacion, comentario: r.comentario })),
      },
    });
  });
}
