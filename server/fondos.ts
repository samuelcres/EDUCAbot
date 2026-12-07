import type { Express } from "express";

/**
 * Fondos fotográficos servidos desde el propio servidor de EDUCAbot: el navegador del
 * profesorado no se conecta a webs de terceros (minimización de datos, RGPD art. 5.1.c).
 * Foto: docente de espaldas dirigiéndose a su clase (PresentationGO,
 * https://www.presentationgo.com/presentation/male-teacher-classroom/), uso gratuito
 * personal, educativo y comercial, sin atribución obligatoria.
 */
const FOTO = "https://images.presentationgo.com/2025/05/male-teacher-classroom.jpg";
const VARIANTES: Record<string, string> = {
  "aula3.jpg": FOTO,
  "aula3-movil.jpg": FOTO,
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
