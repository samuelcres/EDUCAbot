/**
 * @fileoverview Buzón de sugerencias abierto a cualquier docente, estado de las
 * sugerencias propias, mejoras publicadas en la portada, valoraciones rápidas
 * tras momentos clave, resumen privado para el responsable y periodicidad del aviso por correo.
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
import { actividadDesde, getAjuste, setAjuste } from "./community";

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
    res.status(201).json({ ok: true });
  });
  app.get("/api/admin/valoraciones-rapidas", requireAdmin, async (_req, res) => {
    const rows = await micro.all();
    res.json({ resumen: microSummary(rows), comentarios: rows.filter((r) => r.comentario).slice(0, 60).map((r) => ({ momento: MOMENTOS[r.momento] || r.momento, puntuacion: r.puntuacion, comentario: r.comentario, fecha: r.created_at })) });
  });

  /** Enlace privado del resumen (solo se muestra en el panel de administración) */
  app.get("/api/admin/enlace-resumen", requireAdmin, (_req, res) => res.json({ path: "/api/resumen/" + digestKey() }));

  /** Periodicidad del aviso por correo: se consulta y se cambia desde /admin › Novedades */
  app.get("/api/admin/avisos-config", requireAdmin, async (_req, res) => {
    const cfg = await leerConfig(), est = (await getAjuste("aviso_estado")) || {};
    res.json({ config: cfg, ultimo: est.ultimo || null, proximo: proximoAviso(cfg), opciones: PERIODOS });
  });
  app.put("/api/admin/avisos-config", requireAdmin, async (req, res) => {
    const cfg = normalizarConfig(req.body || {});
    await setAjuste("aviso_config", cfg);
    res.json({ config: cfg, proximo: proximoAviso(cfg) });
  });

  /** Novedades para verlas en el propio panel: ?horas=N (1-720) */
  app.get("/api/admin/novedades", requireAdmin, async (req, res) => {
    const horas = Math.min(Math.max(Number(req.query.horas) || 24, 1), 720);
    res.json(await construirResumen(Date.now() - horas * 36e5, { ids: true }));
  });

  /**
   * Resumen privado de solo lectura (lo lee el aviso programado).
   * ?horas=N (1-720) o ?dias=N (1-60); por defecto, 7 días.
   * ?modo=aviso: usa la periodicidad elegida en /admin y responde en «aviso.toca_enviar»
   * si corresponde mandar el correo ahora; el periodo va desde el último aviso.
   */
  app.get("/api/resumen/:key", rateLimit(30, 60 * 60_000), async (req, res) => {
    const k = digestKey();
    if (!k || !sameKey(String(req.params.key), k)) return res.status(404).json({ error: "not_found" });
    if (req.query.modo === "aviso") {
      const cfg = await leerConfig(), ahora = Date.now();
      const est = (await getAjuste("aviso_estado")) || {};
      const motivo = motivoNoToca(cfg, new Date(ahora));
      // si ya se consultó hace menos de 45 min (reintento), se repite la misma ventana
      const reciente = est.ultimo && ahora - +new Date(est.ultimo) < 45 * 60_000;
      let desde = reciente ? +new Date(est.desde) : est.ultimo ? Math.max(+new Date(est.ultimo), ahora - 8 * 24 * 36e5) : ahora - (cfg.horas || 1) * 36e5;
      if (!motivo && !reciente) await setAjuste("aviso_estado", { ultimo: new Date(ahora).toISOString(), desde: new Date(desde).toISOString() });
      const r = await construirResumen(desde);
      return res.json({ aviso: { toca_enviar: !motivo, motivo: motivo || null, periodicidad: etiqueta(cfg), periodo_texto: periodoTexto(ahora - desde), proximo: proximoAviso(cfg) }, ...r });
    }
    const horas = Number(req.query.horas) > 0 ? Math.min(Number(req.query.horas), 720) : Math.min(Math.max(Number(req.query.dias) || 7, 1), 60) * 24;
    res.json(await construirResumen(Date.now() - horas * 36e5));
  });
}

/* ---------- contenido del resumen (correo y pestaña «Novedades») ---------- */
async function construirResumen(desde: number, o: { ids?: boolean } = {}) {
  const horas = Math.max(Math.round(((Date.now() - desde) / 36e5) * 10) / 10, 0.1);
  const R = await reportsDb.all(), M = await micro.all();
  const fmt = (r: Row) => ({ id: r.id, tipo: r.kind, texto: r.text, pantalla: r.screen, origen: r.origin === "abierto" ? "buzón abierto" : "equipo de prueba" + (r.tester ? " (" + r.tester + ")" : ""), estado: r.status, fecha: r.created_at });
  const nuevos = R.filter((r) => +new Date(r.created_at) >= desde);
  const abiertos = R.filter((r) => r.status === "abierto" || r.status === "en curso");
  const E = await storage.getExperiences(true);
  const tit = new Map(E.map((e: any) => [e.id, e.title]));
  const nuevas = E.filter((e: any) => e.authorId !== "ejemplo" && +new Date(e.createdAt) >= desde);
  const { comentarios, seguimientos } = await actividadDesde(desde);
  const id = (x: unknown) => (o.ids ? { id: x } : {});
  return {
    generado: new Date().toISOString(), periodo_dias: Math.round((horas / 24) * 10) / 10, periodo_horas: horas,
    actividad: {
      aportaciones_nuevas: nuevas.map((e: any) => ({ ...id(e.id), tipo: e.kind, titulo: e.title, ambito: e.area, estado: e.status, fecha: e.createdAt })),
      comentarios_y_propuestas: comentarios.map((c) => ({ ...id(c.experience_id), en: tit.get(c.experience_id) || c.experience_id, texto: String(c.text).slice(0, 600), estado: c.status, fecha: c.created_at })),
      lo_he_probado: seguimientos.map((f) => ({ ...id(f.experience_id), en: tit.get(f.experience_id) || f.experience_id, resultado: f.result, texto: f.text ? String(f.text).slice(0, 400) : null, fecha: f.created_at })),
    },
    avisos: {
      nuevos: nuevos.map(fmt),
      pendientes_por_tipo: Object.fromEntries(KINDS.map((t) => [t, abiertos.filter((r) => r.kind === t).length])),
      pendientes: abiertos.slice(0, 80).map(fmt),
      resueltos_en_el_periodo: R.filter((r) => r.status === "resuelto" && r.resolved_at && +new Date(r.resolved_at) >= desde).length,
      resueltos: R.filter((r) => r.status === "resuelto" && r.resolved_at && +new Date(r.resolved_at) >= desde).map((r) => ({ ...fmt(r), nota: r.note || null, resuelto: r.resolved_at })),
    },
    valoraciones_rapidas: {
      periodo: microSummary(M.filter((r) => +new Date(r.created_at) >= desde)),
      total: microSummary(M),
      comentarios: M.filter((r) => r.comentario && +new Date(r.created_at) >= desde).map((r) => ({ momento: MOMENTOS[r.momento] || r.momento, puntuacion: r.puntuacion, comentario: r.comentario, fecha: r.created_at })),
    },
  };
}

/* ---------- periodicidad del aviso por correo ---------- */
/** horas: 0 = sin avisos; 1-12 = cada N horas; 24 = una vez al día; 168 = una vez por semana */
const PERIODOS = [
  { horas: 1, nombre: "Cada hora" }, { horas: 2, nombre: "Cada 2 horas" }, { horas: 3, nombre: "Cada 3 horas" },
  { horas: 6, nombre: "Cada 6 horas" }, { horas: 12, nombre: "Cada 12 horas" }, { horas: 24, nombre: "Una vez al día" },
  { horas: 168, nombre: "Una vez por semana" }, { horas: 0, nombre: "Sin avisos por correo" },
];
const DIAS = ["", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
interface Cfg { horas: number; hora: number; dia: number; noche: boolean }
const DEF: Cfg = { horas: 1, hora: 9, dia: 1, noche: false };
function normalizarConfig(b: Row): Cfg {
  const horas = PERIODOS.some((p) => p.horas === Number(b.horas)) ? Number(b.horas) : DEF.horas;
  const hora = Number.isInteger(Number(b.hora)) && +b.hora >= 0 && +b.hora <= 23 ? Number(b.hora) : DEF.hora;
  const dia = Number.isInteger(Number(b.dia)) && +b.dia >= 1 && +b.dia <= 7 ? Number(b.dia) : DEF.dia;
  return { horas, hora, dia, noche: !!b.noche };
}
const leerConfig = async (): Promise<Cfg> => normalizarConfig({ ...DEF, ...((await getAjuste("aviso_config")) || {}) });
/** Hora (0-23) y día de la semana (1 = lunes) en la España peninsular */
function horaMadrid(d: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Madrid", hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(d).map((x) => [x.type, x.value]));
  return { h: Number(p.hour) % 24, dia: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(String(p.weekday)) + 1 };
}
/** null si toca avisar en esta hora; si no, el motivo */
function motivoNoToca(c: Cfg, d: Date): string | null {
  if (!c.horas) return "Los avisos por correo están desactivados en /admin.";
  const { h, dia } = horaMadrid(d);
  if (c.horas < 24 && c.noche && (h >= 22 || h < 8)) return "Horario nocturno (22:00-8:00): no se avisa.";
  if (c.horas === 168) return dia === c.dia && h === c.hora ? null : "Solo se avisa los " + DIAS[c.dia] + " a las " + c.hora + ":00.";
  if (c.horas === 24) return h === c.hora ? null : "Solo se avisa una vez al día, a las " + c.hora + ":00.";
  return (((h - c.hora) % c.horas) + c.horas) % c.horas === 0 ? null : "Ahora no toca: se avisa " + etiqueta(c).toLowerCase() + ".";
}
function etiqueta(c: Cfg) {
  if (!c.horas) return "Sin avisos por correo";
  if (c.horas === 168) return "Una vez por semana (" + DIAS[c.dia] + ", " + c.hora + ":00)";
  if (c.horas === 24) return "Una vez al día (" + c.hora + ":00)";
  return (PERIODOS.find((p) => p.horas === c.horas)?.nombre || "Cada " + c.horas + " horas") + (c.noche ? ", salvo de noche" : "");
}
function proximoAviso(c: Cfg): string | null {
  if (!c.horas) return null;
  const t = new Date(); t.setUTCMinutes(0, 0, 0);
  for (let i = 1; i <= 8 * 24; i++) { const d = new Date(+t + i * 36e5); if (!motivoNoToca(c, d)) return d.toISOString(); }
  return null;
}
function periodoTexto(ms: number) {
  const h = Math.max(1, Math.round(ms / 36e5));
  if (h === 1) return "de la última hora";
  if (h < 36) return "de las últimas " + h + " horas";
  const d = Math.round(h / 24);
  return d === 7 ? "de la última semana" : "de los últimos " + d + " días";
}
