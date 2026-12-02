/**
 * @fileoverview Protecciones comunes de las rutas: límite por IP y acceso de administración.
 */
import type { Request, Response, NextFunction } from "express";

/** Limitador sencillo en memoria: máximo `max` peticiones por IP en `windowMs` */
export function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || "anon";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      return res.status(429).json({ error: "rate_limited", message: "Demasiadas peticiones. Inténtalo más tarde." });
    }
    recent.push(now);
    hits.set(ip, recent);
    if (hits.size > 5000) hits.clear();
    next();
  };
}

/** Rutas de administración: requieren la cabecera x-admin-token = ADMIN_TOKEN */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return res.status(403).json({ error: "admin_disabled", message: "Define ADMIN_TOKEN en el servidor para usar esta función." });
  if (req.get("x-admin-token") !== token) return res.status(401).json({ error: "unauthorized" });
  next();
}

/** Convierte filas en CSV (separador «;» y BOM para que Excel lo abra bien en español) */
export function toCSV(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "﻿";
  const cols = Array.from(rows.reduce((s, r) => { Object.keys(r).forEach((k) => s.add(k)); return s; }, new Set<string>()));
  const cell = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const t = v instanceof Date ? v.toISOString() : typeof v === "object" ? JSON.stringify(v) : String(v);
    return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return "﻿" + [cols.join(";"), ...rows.map((r) => cols.map((c) => cell(r[c])).join(";"))].join("\r\n");
}
