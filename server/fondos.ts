import type { Express } from "express";

/**
 * Fondos fotográficos servidos desde el propio servidor de EDUCAbot: el navegador del
 * profesorado no se conecta a webs de terceros (minimización de datos, RGPD art. 5.1.c).
 * Foto: docente explicando en la pizarra a un grupo de Secundaria, de espaldas (Pexels,
 * https://www.pexels.com/photo/5212345/), licencia Pexels (uso gratuito).
 */
const FOTO = "https://images.pexels.com/photos/5212345/pexels-photo-5212345.jpeg?auto=compress&cs=tinysrgb";
const VARIANTES: Record<string, string> = {
  "aula2.jpg": `${FOTO}&w=1920`,
  "aula2-movil.jpg": `${FOTO}&w=1100&h=1600&fit=crop`,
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
