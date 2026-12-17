/**
 * @fileoverview Aviso inmediato por correo al responsable cuando hay novedades.
 *
 * EDUCAbot envía las novedades a un script de Google Apps Script
 * (docs/avisos-apps-script.gs), que es quien manda el correo. Las que llegan
 * seguidas se agrupan en un solo mensaje. Sin AVISOS_URL y AVISOS_CLAVE no hace
 * nada, y un fallo del correo nunca afecta a lo que guarda cada docente.
 */
const URL_AVISOS = process.env.AVISOS_URL || "";
const CLAVE = process.env.AVISOS_CLAVE || "";
const ESPERA_MS = Number(process.env.AVISOS_ESPERA_MS || 60_000);
const MAX_POR_CORREO = 50;

export interface Novedad { apartado: string; titulo: string; texto?: string | null; }

let cola: Novedad[] = [];
let omitidas = 0;
let reloj: NodeJS.Timeout | null = null;

const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function entregar(novedades: Novedad[], total: number) {
  const r = await fetch(URL_AVISOS, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clave: CLAVE, total, novedades }),
    signal: AbortSignal.timeout(20_000),
  });
  // Apps Script responde 200 aunque falle: solo vale su JSON { ok: true }
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.ok) throw new Error(`respuesta ${r.status}${j?.error ? " (" + j.error + ")" : ""}`);
}

async function vaciar(intentos: number) {
  if (reloj) clearTimeout(reloj);
  reloj = null;
  if (!cola.length) return;
  const lote = cola, total = cola.length + omitidas;
  cola = []; omitidas = 0;
  for (let i = 1; i <= intentos; i++) {
    try { return await entregar(lote, total); }
    catch (e) {
      console.error(`Aviso por correo no enviado (intento ${i} de ${intentos}):`, e instanceof Error ? e.message : "error");
      if (i < intentos) await pausa(5_000);
    }
  }
}

/** Apunta una novedad; el correo sale al cabo de un minuto, en segundo plano */
export function avisar(n: Novedad) {
  if (!URL_AVISOS || !CLAVE) return;
  if (cola.length >= MAX_POR_CORREO) { omitidas++; return; }
  cola.push({ apartado: n.apartado, titulo: n.titulo.slice(0, 300), texto: n.texto ? n.texto.slice(0, 2000) : null });
  if (!reloj) reloj = setTimeout(() => void vaciar(2), ESPERA_MS);
}

// Render envía SIGTERM al dormir o actualizar el servicio: se manda lo pendiente antes de salir
if (URL_AVISOS && CLAVE) process.once("SIGTERM", () => void vaciar(1).finally(() => process.exit(0)));
