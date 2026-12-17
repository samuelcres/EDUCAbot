/**
 * @fileoverview Rutas API para la investigación doctoral sobre retroalimentación educativa
 * 
 * CONTEXTO ACADÉMICO:
 * Este archivo contiene las rutas API que soportan una tesis doctoral sobre el intercambio
 * de conocimiento pedagógico entre maestros de educación primaria. El objetivo principal
 * es facilitar la transformación del conocimiento tácito (experiencias personales) en
 * conocimiento explícito (experiencias documentadas y compartibles), promoviendo así
 * la retroalimentación horizontal entre pares educativos.
 * 
 * La plataforma permite a los maestros:
 * 1. APRENDER: Acceder y estudiar experiencias pedagógicas de otros docentes
 * 2. COMPARTIR: Contribuir con sus propias experiencias al repositorio colectivo
 * 3. VALORAR: Proporcionar retroalimentación sobre la efectividad de las experiencias
 * 
 * Esta API constituye la columna vertebral tecnológica que permite capturar, organizar
 * y analizar datos cualitativos y cuantitativos sobre el intercambio de conocimiento
 * pedagógico en comunidades docentes.
 * 
 * @author Equipo de Investigación Doctoral
 * @version 1.0.0
 * @since 2025
 */

import type { Express } from "express";
import { redactPersonalData } from "@shared/pii";
import { createServer, type Server } from "http";
import { randomBytes, createHash } from "crypto";
import fs from "fs";
import path from "path";
import { storage } from "./storage";
import { insertRatingSchema, insertExperienceSchema, EXPERIENCE_STATUSES, type Experience } from "@shared/schema";
import { mapRawToInsertExperience, extractRawExperiences } from "./experienceImport";
import { registerAiRoutes } from "./ai";
import { rateLimit, requireAdmin, toCSV } from "./guards";
import { registerResearchRoutes } from "./research";
import { registerCommunityRoutes } from "./community";
import { registerReliabilityRoutes } from "./reliability";
import { registerFeedbackRoutes } from "./feedback";
import { registerEjemplosRoutes } from "./ejemplos";
import { avisar } from "./avisos";

/**
 * Registra todas las rutas API para el sistema de intercambio de conocimiento pedagógico
 * 
 * @param {Express} app - Instancia de la aplicación Express
 * @returns {Promise<Server>} Servidor HTTP configurado con todas las rutas
 */
/* ---------- protección básica de las rutas de escritura ---------- */

/** Clave de edición: se entrega una sola vez al autor; en la base de datos solo se guarda su hash */
const newEditKey = () => { const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const b = randomBytes(12); return Array.from(b, (x) => a[x % a.length]).join("").replace(/(.{4})(?=.)/g, "$1-"); };
const hashKey = (k: string) => createHash("sha256").update(k.replace(/[^A-Z0-9]/gi, "").toUpperCase()).digest("hex");
const OWN_FIELDS = ["title", "content", "area", "grade", "subject", "description", "objectives", "methodology", "results", "fields", "tags", "stage"] as const;

/** Estado con el que entra una aportación nueva desde la web */
const initialStatus = () => (process.env.MODERACION_PREVIA === "1" ? "pendiente" : "publicada");

/** Anonimiza (GDPR) todos los textos de una aportación antes de guardarla */
function sanitize(body: any) {
  const clean = (v: unknown) => (typeof v === "string" ? redactPersonalData(v) : v);
  const out: any = { ...body };
  for (const k of ["title", "content", "description", "objectives", "methodology", "results"]) out[k] = clean(out[k]);
  if (out.fields && typeof out.fields === "object") {
    out.fields = Object.fromEntries(Object.entries(out.fields).map(([k, v]) => [k, clean(v)]));
  }
  if (Array.isArray(out.tags)) out.tags = out.tags.filter((t: unknown) => typeof t === "string").map((t: string) => redactPersonalData(t).trim().slice(0, 40)).filter(Boolean);
  return out;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // ========================================
  // RUTAS DE EXPERIENCIAS PEDAGÓGICAS
  // ========================================
  
  /**
   * GET /api/experiences - Repositorio de experiencias pedagógicas
   * 
   * PROPÓSITO ACADÉMICO:
   * Esta ruta es fundamental para el objetivo "APRENDER" de la investigación. Permite
   * a los maestros acceder al repositorio colectivo de experiencias pedagógicas,
   * facilitando el proceso de transferencia de conocimiento entre pares.
   * 
   * FUNCIONALIDAD DE INVESTIGACIÓN:
   * - Modo exploración: Los maestros pueden navegar por todas las experiencias disponibles
   * - Modo filtrado: Búsqueda específica por área, grado y materia para investigación dirigida
   * - Facilita la identificación de patrones pedagógicos exitosos en contextos similares
   * 
   * PARÁMETROS DE CONSULTA:
   * @param {string} [area] - Área del conocimiento (Matemáticas, Ciencias, etc.)
   * @param {string} [grade] - Grado escolar específico
   * @param {string} [subject] - Materia o tema específico
   * 
   * @returns {Experience[]} Lista de experiencias pedagógicas filtradas o completas
   */
  app.get("/api/experiences", async (req, res) => {
    try {
      // Extraemos los parámetros de filtrado para la investigación pedagógica
      const { area, grade, subject } = req.query;
      
      let experiences;
      
      // Sistema de filtrado inteligente para facilitar la búsqueda de experiencias relevantes
      // Este filtrado es crucial para que los maestros encuentren experiencias aplicables
      // a sus contextos específicos de enseñanza
      if (area) {
        // Búsqueda contextualizada: permite a los maestros encontrar experiencias 
        // específicas de su área de enseñanza, optimizando la transferencia de conocimiento
        experiences = await storage.getExperiencesByArea(
          area as string, 
          grade as string | undefined, 
          subject as string | undefined
        );
      } else {
        // Exploración general: acceso completo al repositorio para análisis amplio
        // y descubrimiento de prácticas pedagógicas innovadoras
        experiences = await storage.getExperiences();
      }
      
      // Las aportaciones de un círculo solo se devuelven a quien aporta su código
      const circulos = String(req.query.circulos || "").toUpperCase().split(",").filter(Boolean);
      experiences = experiences.filter((e: any) => !e.fields?.circulo || circulos.includes(String(e.fields.circulo).toUpperCase()));
      // Retornamos las experiencias para su análisis y aplicación pedagógica
      res.json(experiences);
    } catch (error) {
      // Manejo robusto de errores para asegurar continuidad del proceso investigativo
      // Es crítico que los maestros no pierdan acceso al repositorio de conocimiento
      console.error("Error al recuperar experiencias pedagógicas:", error);
      res.status(500).json({ error: "No se pudieron recuperar las experiencias. El sistema de intercambio pedagógico está temporalmente no disponible." });
    }
  });

  /**
   * GET /api/experiences/:id - Acceso individual a experiencias específicas
   * 
   * PROPÓSITO ACADÉMICO:
   * Esta ruta facilita el análisis detallado de experiencias pedagógicas específicas,
   * permitiendo a los investigadores y maestros estudiar en profundidad las prácticas
   * exitosas y sus contextos de aplicación.
   * 
   * IMPORTANCIA PARA LA INVESTIGACIÓN:
   * - Permite retroalimentación horizontal detallada entre maestros
   * - Facilita el análisis cualitativo de prácticas pedagógicas específicas
   * - Soporta el estudio de casos individuales para identificar factores de éxito
   * - Permite la replicación de experiencias exitosas en contextos similares
   * 
   * CASOS DE USO EN LA METODOLOGÍA:
   * 1. Análisis de caso: Estudio profundo de una experiencia para extraer lecciones
   * 2. Replicación: Obtener detalles suficientes para implementar la experiencia
   * 3. Validación: Verificar la aplicabilidad de la experiencia al contexto propio
   * 
   * @param {string} id - Identificador único de la experiencia pedagógica
   * @returns {Experience} Experiencia pedagógica completa con todos sus detalles
   */
  app.get("/api/experiences/:id", async (req, res) => {
    try {
      // Recuperamos la experiencia específica para análisis detallado
      const experience = await storage.getExperience(req.params.id);
      
      // Validación crucial: aseguramos que la experiencia existe antes de proceder
      // con el análisis pedagógico
      if (!experience) {
        return res.status(404).json({ 
          error: "Experiencia pedagógica no encontrada",
          message: "La experiencia solicitada no existe en el repositorio o ha sido removida" 
        });
      }
      
      // Proporcionamos acceso completo a la experiencia para análisis pedagógico
      res.json(experience);
    } catch (error) {
      // Manejo de errores que preserve la integridad del proceso de investigación
      console.error("Error al recuperar experiencia específica:", error);
      res.status(500).json({ error: "No se pudo acceder a la experiencia pedagógica solicitada" });
    }
  });

  /**
   * POST /api/experiences - Contribución de experiencias al conocimiento colectivo
   * 
   * PROPÓSITO ACADÉMICO FUNDAMENTAL:
   * Esta ruta materializa el objetivo "COMPARTIR" de la investigación, permitiendo
   * la transformación del conocimiento tácito individual en conocimiento explícito
   * colectivo. Es el mecanismo principal para capturar y documentar las prácticas
   * pedagógicas exitosas de los maestros.
   * 
   * PROCESO DE TRANSFORMACIÓN DEL CONOCIMIENTO:
   * 1. TÁCITO → EXPLÍCITO: Los maestros documentan sus experiencias intuitivas
   * 2. INDIVIDUAL → COLECTIVO: Las experiencias se incorporan al repositorio compartido
   * 3. CONTEXTUAL → TRANSFERIBLE: La documentación permite replicación en otros contextos
   * 
   * VALIDACIÓN RIGUROSA PARA INVESTIGACIÓN:
   * - Uso de esquemas Zod para garantizar integridad y consistencia de datos
   * - Validación semántica para asegurar que las experiencias contengan información útil
   * - Preservación de la calidad del repositorio de conocimiento pedagógico
   * 
   * IMPORTANCIA PARA LA TESIS:
   * - Genera datos primarios sobre prácticas pedagógicas exitosas
   * - Permite análisis longitudinal del desarrollo profesional docente
   * - Facilita la identificación de patrones de innovación pedagógica
   * 
   * @param {Experience} req.body - Datos de la experiencia pedagógica a documentar
   * @returns {Experience} Experiencia creada y validada en el sistema
   */
  app.post("/api/experiences", rateLimit(10, 60 * 60_000), async (req, res) => {
    try {
      // Campo trampa (honeypot): los formularios humanos lo dejan vacío
      if (req.body?.website) return res.status(201).json({ ok: true });
      // El estado de moderación lo decide el servidor, nunca el navegador
      req.body = { ...sanitize(req.body), status: initialStatus() };
      // FASE 1: Validación rigurosa para investigación académica
      // La validación con Zod asegura que todos los datos necesarios para la investigación
      // estén presentes y sean consistentes
      const validatedData = insertExperienceSchema.parse(req.body);
      
      // FASE 2: Transformación de conocimiento tácito a explícito
      // Al crear la experiencia, estamos documentando formalmente el conocimiento
      // pedagógico del maestro, haciéndolo accesible para la comunidad educativa
      const editKey = newEditKey();
      const experience = await storage.createExperience(validatedData, hashKey(editKey));
      avisar({ apartado: "Aportaciones nuevas", titulo: `${experience.kind} · ${experience.area} · «${experience.title}»${experience.status === "pendiente" ? " (pendiente de moderar)" : ""}` });
      
      // FASE 3: Confirmación de contribución al conocimiento colectivo
      // La respuesta confirma que la experiencia ha sido incorporada exitosamente
      // al repositorio de conocimiento pedagógico
      res.status(201).json({ ...experience, editKey });
    } catch (error) {
      console.error("Error al crear experiencia pedagógica:", error);
      
      // Manejo especializado de errores de validación
      // Es crucial proporcionar retroalimentación específica para que los maestros
      // puedan corregir y completar adecuadamente sus contribuciones
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ 
          error: "Datos de experiencia incompletos o inválidos", 
          message: "Por favor verifique que todos los campos requeridos estén completos y correctos",
          details: (error as any).errors 
        });
      }
      
      // Manejo de errores sistémicos - crucial para no perder contribuciones valiosas
      // Las experiencias pedagógicas son datos únicos y valiosos que no pueden perderse
      res.status(500).json({ 
        error: "No se pudo guardar la experiencia pedagógica",
        message: "Su experiencia es valiosa. Por favor intente nuevamente o contacte al soporte técnico." 
      });
    }
  });

  /** POST /api/mine { keys } — aportaciones propias a partir de sus claves de edición */
  app.post("/api/mine", rateLimit(60, 60 * 60_000), async (req, res) => {
    const keys: string[] = (Array.isArray(req.body?.keys) ? req.body.keys : []).filter((k: unknown) => typeof k === "string").slice(0, 100);
    const byHash = new Map(keys.map((k) => [hashKey(k), k]));
    const found = await storage.findByEditHashes(Array.from(byHash.keys()));
    res.json(found.map(({ editHash, ...e }) => ({ ...e, editKey: byHash.get(editHash) })));
  });

  /** PUT /api/experiences/:id { key, ...campos } — el autor edita su aportación */
  app.put("/api/experiences/:id", rateLimit(30, 60 * 60_000), async (req, res) => {
    const key = req.body?.key;
    if (typeof key !== "string") return res.status(401).json({ error: "key" });
    const clean = sanitize(req.body);
    const patch: Record<string, unknown> = {};
    for (const k of OWN_FIELDS) if (clean[k] !== undefined) patch[k] = clean[k];
    if (typeof patch.title === "string") patch.title = (patch.title as string).slice(0, 200);
    if (patch.stage && !["infantil", "primaria", "secundaria"].includes(patch.stage as string)) delete patch.stage;
    if (process.env.MODERACION_PREVIA === "1") patch.status = "pendiente";
    const e = await storage.updateOwn(req.params.id, hashKey(key), patch);
    if (!e) return res.status(403).json({ error: "forbidden" });
    res.json(e);
  });

  /** POST /api/experiences/:id/withdraw { key } — el autor retira su aportación */
  app.post("/api/experiences/:id/withdraw", rateLimit(30, 60 * 60_000), async (req, res) => {
    const key = req.body?.key;
    if (typeof key !== "string") return res.status(401).json({ error: "key" });
    const e = await storage.updateOwn(req.params.id, hashKey(key), { status: "retirada" });
    if (!e) return res.status(403).json({ error: "forbidden" });
    res.json({ ok: true });
  });

  /** GET /a/:id — página propia de cada aportación, con vista previa al compartir */
  app.get("/a/:id", async (req, res, next) => {
    const file = path.resolve(import.meta.dirname, "public", "index.html");
    if (!fs.existsSync(file)) return next();
    const e = await storage.getExperience(req.params.id).catch(() => undefined);
    let html = fs.readFileSync(file, "utf8");
    if (e) {
      const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      const f = (e.fields || {}) as Record<string, string>;
      const desc = esc(String(f.que || f.necesidad || e.description || e.content || "").replace(/\s+/g, " ").slice(0, 190));
      const kind = e.kind === "consejo" ? "Recomendación" : e.kind === "buena_practica" ? "Buena Práctica Docente" : e.kind === "maleta" ? "Maleta del cargo" : e.kind === "caso" ? "Consulta a colegas" : "Experiencia";
      const title = esc(`${e.title} · ${kind} en EDUCAbot`);
      const base = `https://${req.get("host")}`;
      html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
        .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${desc}">`)
        .replace(/<!--og-->[\s\S]*?<!--\/og-->/, `<!--og--><meta property="og:type" content="article"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${base}/og/${e.area}.png"><meta property="og:url" content="${base}/a/${e.id}"><meta name="twitter:card" content="summary_large_image"><!--/og-->`);
    }
    res.type("html").send(html);
  });

  /**
   * POST /api/experiences/import - Importación masiva de experiencias preparadas
   *
   * Acepta experiencias en el formato "de investigación" (claves en español como
   * `titulo`, `necesidad_detectada`, `innovacion`, `efectividad`, `sostenibilidad`,
   * `replicabilidad`, etc.). El cuerpo puede ser un objeto suelto, un array o
   * { experiencias: [...] }.
   *
   * Cada elemento se mapea al formato interno, se anonimiza (GDPR), se valida con
   * Zod y se almacena. Devuelve un resumen con las importadas y los errores por
   * elemento, sin abortar todo el lote si una experiencia falla.
   */
  app.post("/api/experiences/import", requireAdmin, async (req, res) => {
    try {
      const rawList = extractRawExperiences(req.body);

      if (rawList.length === 0) {
        return res.status(400).json({
          error: "No se encontraron experiencias para importar",
          message:
            "Envía un objeto JSON, un array de objetos o { experiencias: [...] }.",
        });
      }

      const imported: Experience[] = [];
      const errors: { index: number; title?: string; error: string }[] = [];

      for (let i = 0; i < rawList.length; i++) {
        const raw = rawList[i];
        const mapped = mapRawToInsertExperience(raw);

        if (mapped.error || !mapped.data) {
          const title =
            raw && typeof raw === "object" && !Array.isArray(raw)
              ? (raw as Record<string, unknown>).titulo
              : undefined;
          errors.push({
            index: i,
            title: typeof title === "string" ? title : undefined,
            error: mapped.error ?? "No se pudo mapear la experiencia.",
          });
          continue;
        }

        try {
          const validatedData = insertExperienceSchema.parse(mapped.data);
          const experience = await storage.createExperience(validatedData);
          imported.push(experience);
        } catch (validationError) {
          errors.push({
            index: i,
            title: mapped.data.title,
            error:
              validationError instanceof Error
                ? validationError.message
                : "Error de validación desconocido.",
          });
        }
      }

      res.status(imported.length > 0 ? 201 : 400).json({
        importedCount: imported.length,
        failedCount: errors.length,
        imported,
        errors,
      });
    } catch (error) {
      console.error("Error al importar experiencias pedagógicas:", error);
      res.status(500).json({
        error: "No se pudo procesar la importación",
        message: "Revisa el formato del archivo e inténtalo de nuevo.",
      });
    }
  });

  // ========================================
  // SISTEMA DE RETROALIMENTACIÓN ENTRE PARES
  // ========================================

  /**
   * POST /api/ratings - Sistema de valoración horizontal entre maestros
   * 
   * PROPÓSITO ACADÉMICO:
   * Implementa el sistema de retroalimentación horizontal entre pares, elemento central
   * de la investigación sobre intercambio de conocimiento pedagógico. Permite capturar
   * la percepción de efectividad y relevancia de las experiencias pedagógicas.
   * 
   * RETROALIMENTACIÓN HORIZONTAL VS. VERTICAL:
   * - HORIZONTAL: Maestros evaluando experiencias de otros maestros (implementado aquí)
   * - VERTICAL: Supervisores o directivos evaluando maestros (no es el foco de esta investigación)
   * 
   * METODOLOGÍA DE VALORACIÓN:
   * - Escala de 1-5 estrellas para facilidad de uso y análisis cuantitativo
   * - Cada valoración representa la percepción de utilidad pedagógica
   * - Permite identificar experiencias más exitosas según la comunidad docente
   * 
   * DATOS PARA LA INVESTIGACIÓN:
   * - Análisis cuantitativo de efectividad percibida
   * - Identificación de patrones en valoraciones por área/grado
   * - Medición de impacto de experiencias en la comunidad docente
   * 
   * @param {Rating} req.body - Valoración del maestro (1-5 estrellas + experienceId)
   * @returns {Rating} Valoración registrada en el sistema
   */
  app.post("/api/ratings", rateLimit(40, 60 * 60_000), async (req, res) => {
    try {
      if (typeof req.body?.comment === "string") req.body.comment = redactPersonalData(req.body.comment).slice(0, 500);
      // FASE 1: Validación de integridad de datos para investigación
      // La validación asegura que las valoraciones sean consistentes y confiables
      // para el análisis estadístico posterior
      const validatedData = insertRatingSchema.parse(req.body);
      if (!(await storage.getExperience(validatedData.experienceId))) {
        return res.status(404).json({ error: "Experiencia no encontrada" });
      }
      
      // FASE 2: Registro de retroalimentación horizontal
      // Cada valoración representa un acto de retroalimentación entre pares,
      // contribuyendo al proceso de validación colectiva del conocimiento pedagógico
      const rating = await storage.createRating(validatedData);
      
      // FASE 3: Confirmación de participación en el proceso de retroalimentación
      res.status(201).json(rating);
    } catch (error) {
      console.error("Error al crear valoración de experiencia:", error);
      
      // Manejo de errores de validación específicos para valoraciones
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ 
          error: "Datos de valoración inválidos", 
          message: "La valoración debe incluir una calificación válida (1-5) y una experiencia válida",
          details: (error as any).errors 
        });
      }
      
      // Preservación de datos de retroalimentación - cada valoración es valiosa
      // para la investigación sobre efectividad pedagógica
      res.status(500).json({ 
        error: "No se pudo registrar la valoración",
        message: "Su opinión es importante para la comunidad docente. Por favor intente nuevamente." 
      });
    }
  });

  /**
   * GET /api/ratings/average - Análisis cuantitativo de efectividad pedagógica
   * 
   * PROPÓSITO ACADÉMICO:
   * Proporciona análisis cuantitativo de las valoraciones comunitarias, permitiendo
   * identificar las experiencias pedagógicas más exitosas según la percepción
   * colectiva de los maestros participantes.
   * 
   * IMPORTANCIA PARA LA INVESTIGACIÓN:
   * - Identifica experiencias con mayor impacto percibido en la comunidad docente
   * - Facilita análisis estadístico de efectividad de prácticas pedagógicas
   * - Permite correlaciones entre características de experiencias y valoraciones
   * - Soporta la validación empírica de la efectividad del intercambio pedagógico
   * 
   * ANÁLISIS CUANTITATIVO DISPONIBLE:
   * - Promedios de valoración por experiencia individual
   * - Distribución de valoraciones para análisis de consenso
   * - Identificación de experiencias "altamente valoradas" vs. "controvertidas"
   * 
   * CASOS DE USO EN LA METODOLOGÍA:
   * 1. Ranking de experiencias más efectivas
   * 2. Análisis de factores que influyen en la valoración
   * 3. Identificación de prácticas pedagógicas consensuadas como exitosas
   * 
   * @param {string} experienceIds - Lista de IDs de experiencias a analizar (separadas por comas)
   * @returns {Object} Mapa de experienceId -> valoración promedio
   */
  app.get("/api/ratings/average", async (req, res) => {
    try {
      const { experienceIds } = req.query;
      
      // Validación de parámetros requeridos para el análisis cuantitativo
      if (!experienceIds) {
        return res.status(400).json({ 
          error: "Parámetro experienceIds requerido",
          message: "Se necesita al menos una experiencia para calcular valoraciones promedio" 
        });
      }
      
      // Procesamiento inteligente de IDs para análisis flexible
      // Permite análisis individual o masivo de experiencias
      const idsArray = typeof experienceIds === 'string' 
        ? experienceIds.split(',').map(id => id.trim()).filter(Boolean)
        : [];
      
      // Validación de datos de entrada para análisis estadístico
      if (idsArray.length === 0) {
        return res.json({});
      }
      
      // ANÁLISIS CUANTITATIVO: Cálculo de valoraciones promedio
      // Este cálculo es fundamental para identificar las experiencias pedagógicas
      // más exitosas según la percepción de la comunidad docente
      const averages = await storage.getAverageRatings(idsArray);
      
      // Retorno de datos estadísticos para análisis de investigación
      res.json(averages);
    } catch (error) {
      // Manejo de errores en análisis cuantitativo
      console.error("Error al calcular valoraciones promedio:", error);
      res.status(500).json({ 
        error: "No se pudieron calcular las valoraciones promedio",
        message: "Los datos estadísticos están temporalmente no disponibles" 
      });
    }
  });

  /**
   * GET /api/ratings/summary - Media, número de valoraciones y últimos comentarios
   * por experiencia. Solo incluye valoraciones reales emitidas por docentes.
   */
  app.get("/api/ratings/summary", async (_req, res) => {
    try {
      res.json(await storage.getRatingsSummary());
    } catch (error) {
      console.error("Error al obtener el resumen de valoraciones:", error);
      res.status(500).json({ error: "No se pudo obtener el resumen de valoraciones" });
    }
  });

  // ========================================
  // MODERACIÓN (requiere ADMIN_TOKEN)
  // ========================================

  /** GET /api/admin/experiences?status=pendiente — todas las aportaciones, con su estado */
  app.get("/api/admin/experiences", requireAdmin, async (req, res) => {
    const all = await storage.getExperiences(true);
    const st = typeof req.query.status === "string" ? req.query.status : "";
    res.json(st ? all.filter((e) => e.status === st) : all);
  });

  /** PATCH /api/admin/experiences/:id { status: "publicada" | "pendiente" | "oculta" } */
  app.patch("/api/admin/experiences/:id", requireAdmin, async (req, res) => {
    const status = req.body?.status;
    if (!EXPERIENCE_STATUSES.includes(status)) return res.status(400).json({ error: "Estado no válido" });
    const e = await storage.setExperienceStatus(req.params.id, status);
    if (!e) return res.status(404).json({ error: "No encontrada" });
    res.json(e);
  });

  /** DELETE /api/admin/experiences/:id — borrado definitivo. Los ejemplos ilustrativos no se borran
   *  (se vuelven a crear al arrancar): para quitarlos de la vista se ocultan. */
  app.delete("/api/admin/experiences/:id", requireAdmin, async (req, res) => {
    const e: any = await storage.getExperience(req.params.id, true);
    if (!e) return res.status(404).json({ error: "No encontrada" });
    if (e.authorId === "ejemplo") return res.status(409).json({ error: "ejemplo" });
    await storage.deleteExperience(req.params.id);
    res.json({ ok: true });
  });

  /** Exportaciones del repositorio para análisis */
  app.get("/api/admin/export/:what", requireAdmin, async (req, res, next) => {
    const what = req.params.what;
    if (what === "aportaciones") {
      const rows = (await storage.getExperiences(true)).map((e) => ({ id: e.id, tipo: e.kind, estado: e.status, ambito: e.area, titulo: e.title, curso_ciclo: e.grade, materia: e.subject, etiquetas: e.tags, criterios: e.criteria, campos: e.fields, origen: e.parentId, creada: e.createdAt }));
      return res.type("text/csv").attachment("educabot-aportaciones.csv").send(toCSV(rows));
    }
    if (what === "procomun") {
      // Buenas Prácticas publicadas y reales (sin ejemplos ni círculos), con metadatos para repositorios abiertos como Procomún (INTEF)
      const base = `${req.protocol}://${req.get("host")}`;
      const AMB: Record<string, string> = { diversidad: "Atención a la Diversidad", metodologia: "Metodología", convivencia: "Convivencia", evaluacion: "Evaluación" };
      const rows = (await storage.getExperiences())
        .filter((e: any) => e.kind === "buena_practica" && e.status === "publicada" && e.authorId !== "ejemplo" && !e.fields?.circulo)
        .map((e: any) => ({
          titulo: e.title, descripcion: (e.description || "").slice(0, 600), ambito: AMB[e.area] || e.area,
          etapa: e.stage === "secundaria" ? "Educación Secundaria Obligatoria" : e.stage === "infantil" ? "Educación Infantil (primer ciclo)" : "Educación Primaria", curso_ciclo: e.grade, materia: e.subject,
          palabras_clave: [AMB[e.area], ...(e.tags || [])].filter(Boolean).join(", "), tipo_recurso: "Buena práctica docente",
          idioma: "es", url: `${base}/a/${e.id}`, fecha: e.createdAt,
          licencia: "Pendiente de autorización de la persona autora",
        }));
      return res.type("text/csv").attachment("educabot-buenas-practicas-procomun.csv").send(toCSV(rows));
    }
    if (what === "valoraciones") {
      const all = await storage.getExperiences(true);
      const rows: Record<string, unknown>[] = [];
      for (const e of all) for (const r of await storage.getRatingsForExperience(e.id)) rows.push({ aportacion: e.id, ambito: e.area, tipo: e.kind, valoracion: r.rating, probado: r.tried, comentario: r.comment, dispositivo: r.userId, fecha: r.createdAt });
      return res.type("text/csv").attachment("educabot-valoraciones.csv").send(toCSV(rows));
    }
    next();
  });

  // Fiabilidad IA–expertos
  registerReliabilityRoutes(app);

  // Buzón de sugerencias, mejoras publicadas, valoraciones rápidas y resumen semanal
  registerFeedbackRoutes(app);

  // Ejemplos contextuales editables desde /admin
  registerEjemplosRoutes(app);

  // Comunidad: comentarios, seguimiento y retos
  registerCommunityRoutes(app);

  // Investigación (consentimiento, registro de uso, cuestionarios)
  registerResearchRoutes(app);

  // Retroalimentación con IA (prompts en el servidor; clave en ANTHROPIC_API_KEY)
  registerAiRoutes(app);

  // ========================================
  // CONFIGURACIÓN DEL SERVIDOR HTTP
  // ========================================
  
  // Creación del servidor HTTP que soporta toda la infraestructura
  // de intercambio de conocimiento pedagógico
  const httpServer = createServer(app);

  return httpServer;
}
