import type { Express, Request, Response, NextFunction } from "express";

/**
 * Capa de anonimización en el servidor (segunda barrera, además de la del navegador).
 * Ningún texto con datos de carácter personal se registra ni se envía a la IA.
 * Base normativa: RGPD (UE) 2016/679, arts. 5.1.c (minimización), 9 (categorías especiales)
 * y 25 (protección de datos desde el diseño y por defecto); LOPDGDD (LO 3/2018), arts. 5, 7 y 92;
 * LOE, disposición adicional vigesimotercera (datos del alumnado y deber de sigilo).
 */
const PD: [string, RegExp][] = [
  ["un correo electrónico", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["un DNI", /\b\d{8}\s?-?[A-Za-z]\b/],
  ["un NIE", /\b[XYZxyz]\s?-?\d{7}\s?-?[A-Za-z]\b/],
  ["un número de teléfono", /(?:\+34|0034)?[\s.-]?\b[6789]\d{2}(?:(?:[\s.-]?\d{2}){3}|[\s.-]?\d{3}[\s.-]?\d{3})\b/],
  ["una cuenta bancaria", /\bES\d{2}[\s-]?(?:\d{4}[\s-]?){5}\b/i],
  ["datos ya ocultados", /\[dato personal omitido\]/],
];
const SKIP = new Set(["centro", "circulo", "version", "participant", "session", "did", "userId", "authorId", "stage", "area", "kind", "task", "etapa", "mode", "phase", "next", "editKey", "code"]);
const RUTAS = /^\/api\/(experiences(\/[^/]+)?|experiences\/[^/]+\/comments|followups|ia-feedback|ratings|ai|research\/survey|research\/conversation)$/;

function scan(o: unknown, out: string[]): void {
  if (typeof o === "string") { for (const [l, r] of PD) if (r.test(o) && !out.includes(l)) out.push(l); }
  else if (Array.isArray(o)) o.forEach((x) => scan(x, out));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) if (!SKIP.has(k)) scan(v, out);
}

export function registerPrivacyGuard(app: Express) {
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (!["POST", "PUT", "PATCH"].includes(req.method) || !RUTAS.test(req.path) || req.path.startsWith("/api/admin")) return next();
    const found: string[] = [];
    let body: unknown = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { /* texto plano */ } }
    scan(body, found);
    if (found.length) return res.status(422).json({ error: "datos_personales", tipos: found });
    next();
  });
}
