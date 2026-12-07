import type { Express } from "express";

/**
 * Fondos fotográficos servidos desde el propio servidor de EDUCAbot: el navegador del
 * profesorado no se conecta a webs de terceros (minimización de datos, RGPD art. 5.1.c).
 * Foto: «Profesor dando clases a los estudiantes en un salón de clases», de Vitaly Gariev,
 * en Unsplash (https://unsplash.com/photos/14jNrPntbgk), licencia Unsplash (uso gratuito).
 */
const FOTO = "https://images.unsplash.com/photo-1758270704925-fa59d93119c1?fm=jpg&fit=crop&ixlib=rb-4.1.0";
const VARIANTES: Record<string, string> = {
  "aula.jpg": `${FOTO}&w=1920&q=62`,
  "aula-movil.jpg": `${FOTO}&w=900&h=1600&q=60&crop=faces,edges`,
};
const cache = new Map<string, Buffer>();

export function registerFondos(app: Express) {
  app.get("/fondos/:f", async (req, res) => {
    const src = VARIANTES[req.params.f];
    if (!src) return res.status(404).end();
    try {
      let buf = cache.get(req.params.f);
      if (!buf) {
        const r = await fetch(src);
        if (!r.ok) throw new Error(String(r.status));
        buf = Buffer.from(await r.arrayBuffer());
        cache.set(req.params.f, buf);
      }
      res.set({ "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=2592000, immutable" }).send(buf);
    } catch {
      res.status(404).end();
    }
  });
}
