/**
 * @fileoverview Ejemplos contextuales editables desde el panel de administración.
 *
 * La app trae un banco de ejemplos por contexto (cada pregunta de «Compartir», recomendaciones,
 * casos, comentarios…) y por tipo de centro. Desde /admin se puede sustituir el texto de ayuda
 * y la lista de ejemplos de cualquier contexto; aquí se guardan solo esas personalizaciones.
 */
import type { Express } from "express";
import pg from "pg";
import { redactPersonalData } from "@shared/pii";
import { requireAdmin } from "./guards";

type Data = { q?: string; all?: string[]; ceip?: string[]; ies?: string[]; ei?: string[]; eoe?: string[] };
const GRUPOS = ["all", "ceip", "ies", "ei", "eoe"] as const;
const CTX = /^[a-z][a-z_]{1,39}$/;

function clean(b: any): Data {
  const out: Data = {};
  if (typeof b?.q === "string" && b.q.trim()) out.q = redactPersonalData(b.q).trim().slice(0, 300);
  for (const g of GRUPOS) {
    const L = Array.isArray(b?.[g]) ? b[g] : [];
    const v = L.filter((x: unknown) => typeof x === "string" && x.trim()).slice(0, 12).map((x: string) => redactPersonalData(x).trim().slice(0, 500));
    if (v.length) out[g] = v;
  }
  return out;
}

interface Store { all(): Promise<Record<string, Data>>; set(ctx: string, d: Data): Promise<void>; del(ctx: string): Promise<void>; }
class Mem implements Store {
  m = new Map<string, Data>();
  async all() { return Object.fromEntries(this.m); }
  async set(c: string, d: Data) { this.m.set(c, d); }
  async del(c: string) { this.m.delete(c); }
}
class Pg implements Store {
  pool: pg.Pool; ready: Promise<unknown>;
  constructor(url: string) {
    this.pool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1|sslmode=disable/.test(url) ? undefined : { rejectUnauthorized: false }, max: 2 });
    this.ready = this.pool.query("CREATE TABLE IF NOT EXISTS ejemplos (ctx text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamp NOT NULL DEFAULT now())");
  }
  async all() { await this.ready; const { rows } = await this.pool.query("SELECT ctx, data FROM ejemplos"); return Object.fromEntries(rows.map((r: any) => [r.ctx, r.data])); }
  async set(c: string, d: Data) { await this.ready; await this.pool.query("INSERT INTO ejemplos (ctx, data) VALUES ($1,$2::jsonb) ON CONFLICT (ctx) DO UPDATE SET data=EXCLUDED.data, updated_at=now()", [c, JSON.stringify(d)]); }
  async del(c: string) { await this.ready; await this.pool.query("DELETE FROM ejemplos WHERE ctx=$1", [c]); }
}
const db: Store = process.env.DATABASE_URL ? new Pg(process.env.DATABASE_URL) : new Mem();

export function registerEjemplosRoutes(app: Express) {
  /** Personalizaciones vigentes (la app las combina con su banco predeterminado) */
  app.get("/api/ejemplos", async (_req, res) => res.json(await db.all()));
  app.put("/api/admin/ejemplos/:ctx", requireAdmin, async (req, res) => {
    const c = String(req.params.ctx);
    if (!CTX.test(c)) return res.status(400).json({ error: "contexto" });
    const d = clean(req.body);
    if (!d.q && !GRUPOS.some((g) => d[g]?.length)) { await db.del(c); return res.json({ ok: true, restaurado: true }); }
    await db.set(c, d);
    res.json({ ok: true, data: d });
  });
  /** Vuelve a los ejemplos predeterminados de ese contexto */
  app.delete("/api/admin/ejemplos/:ctx", requireAdmin, async (req, res) => {
    const c = String(req.params.ctx);
    if (!CTX.test(c)) return res.status(400).json({ error: "contexto" });
    await db.del(c);
    res.json({ ok: true });
  });
}
