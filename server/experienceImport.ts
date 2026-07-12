/**
 * @fileoverview Importador de experiencias pedagógicas preparadas externamente
 *
 * Convierte objetos JSON con la estructura "de investigación" (claves en español
 * como `titulo`, `necesidad_detectada`, `innovacion`, `efectividad`,
 * `sostenibilidad`, `replicabilidad`, etc.) al formato interno `InsertExperience`
 * que valida el esquema Zod y que almacena la base de datos.
 *
 * Objetivos del mapeo:
 * - Aceptar nombres de campo flexibles (varios sinónimos habituales).
 * - Normalizar el área al código interno (diversidad|metodologia|convivencia|evaluacion).
 * - Preservar TODA la información aportada, distribuyéndola entre las columnas
 *   estructuradas (description, objectives, methodology, results) y un `content`
 *   narrativo completo que sirve de resumen y de índice de búsqueda.
 * - Anonimizar todo el texto con los mismos patrones GDPR del chat.
 */

import type { InsertExperience } from "@shared/schema";
import { redactPersonalData } from "@shared/pii";

/** Códigos de área válidos en la aplicación. */
const AREA_CODES = ["diversidad", "metodologia", "convivencia", "evaluacion"] as const;

/** Elimina acentos y normaliza a minúsculas para comparar de forma robusta. */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Convierte un valor de área libre al código interno.
 * Acepta "Convivencia", "convivencia", "Atención a la Diversidad", etc.
 * @returns el código válido o null si no se reconoce.
 */
export function normalizeArea(rawArea: unknown): (typeof AREA_CODES)[number] | null {
  if (typeof rawArea !== "string") return null;
  const value = normalize(rawArea);
  if (!value) return null;

  // Coincidencia directa por código
  const direct = AREA_CODES.find((code) => value === code || value.startsWith(code));
  if (direct) return direct;

  // Sinónimos habituales
  if (value.includes("diversidad") || value.includes("inclusi")) return "diversidad";
  if (value.includes("metodolog") || value.includes("didactic")) return "metodologia";
  if (value.includes("convivencia") || value.includes("clima")) return "convivencia";
  if (value.includes("evaluac")) return "evaluacion";

  return null;
}

/** Devuelve el primer valor de texto no vacío de las claves indicadas. */
function pick(raw: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
}

/** Añade una sección "Etiqueta: valor" al array si el valor existe. */
function addSection(target: string[], label: string, value: string | null): void {
  if (value) target.push(`${label}: ${value}`);
}

export interface MapResult {
  data?: InsertExperience;
  error?: string;
}

/**
 * Mapea un objeto JSON externo al formato InsertExperience.
 * No lanza excepciones: devuelve `{ error }` cuando faltan datos obligatorios.
 */
export function mapRawToInsertExperience(input: unknown): MapResult {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Cada experiencia debe ser un objeto JSON." };
  }
  const raw = input as Record<string, unknown>;

  const title = pick(raw, ["titulo", "título", "title", "nombre"]);
  if (!title) {
    return { error: 'Falta el título (campo "titulo").' };
  }

  const area = normalizeArea(raw["area"] ?? raw["área"] ?? raw["area_pedagogica"]);
  if (!area) {
    return {
      error:
        'Área no reconocida. Usa una de: diversidad, metodologia, convivencia, evaluacion (campo "area").',
    };
  }

  // Campos estructurados (opcionales)
  const necesidad = pick(raw, [
    "necesidad_detectada",
    "necesidad",
    "necesidadDetectada",
    "description",
    "descripcion_necesidad",
  ]);
  const objetivos = pick(raw, ["objetivos", "objectives", "objetivo"]);
  const desarrollo = pick(raw, [
    "descripcion",
    "descripción",
    "desarrollo",
    "metodologia",
    "metodología",
    "methodology",
  ]);
  const innovacion = pick(raw, ["innovacion", "innovación", "innovation"]);
  const efectividad = pick(raw, ["efectividad", "resultados", "results", "eficacia"]);
  const sostenibilidad = pick(raw, ["sostenibilidad", "sustainability"]);
  const replicabilidad = pick(raw, ["replicabilidad", "replicability", "transferibilidad"]);
  const etapa = pick(raw, ["etapa", "stage"]);
  const ciclo = pick(raw, ["ciclo", "cycle"]);

  // grade sólo si es un curso válido de primaria (1-6)
  const rawGrade = pick(raw, ["grade", "curso", "nivel"]);
  const grade = rawGrade && /^[1-6]$/.test(rawGrade) ? rawGrade : null;
  const subject = pick(raw, ["subject", "materia", "asignatura", "area_curricular"]);

  // results: combina los criterios de buena práctica que encajan con "resultados"
  const resultsParts: string[] = [];
  addSection(resultsParts, "Efectividad", efectividad);
  addSection(resultsParts, "Sostenibilidad", sostenibilidad);
  addSection(resultsParts, "Replicabilidad", replicabilidad);
  const results = resultsParts.length > 0 ? resultsParts.join("\n\n") : null;

  // content: narrativa completa que preserva toda la información aportada
  const contentParts: string[] = [];
  if (desarrollo) contentParts.push(desarrollo);
  addSection(contentParts, "Necesidad detectada", necesidad);
  addSection(contentParts, "Objetivos", objetivos);
  addSection(contentParts, "Innovación", innovacion);
  addSection(contentParts, "Efectividad", efectividad);
  addSection(contentParts, "Sostenibilidad", sostenibilidad);
  addSection(contentParts, "Replicabilidad", replicabilidad);
  addSection(contentParts, "Etapa", etapa);
  addSection(contentParts, "Ciclo", ciclo);

  const content = contentParts.join("\n\n");
  if (!content.trim()) {
    return {
      error:
        "La experiencia no tiene contenido suficiente (necesita al menos descripción, necesidad o resultados).",
    };
  }

  // methodology: el desarrollo/descripción de la práctica; si no existe, no se fuerza
  const methodology = desarrollo;

  // Anonimización GDPR de todos los campos de texto antes de almacenar
  const redact = (value: string | null): string | null =>
    value === null ? null : redactPersonalData(value);

  const data: InsertExperience = {
    title: redactPersonalData(title).slice(0, 200),
    content: redactPersonalData(content),
    area,
    grade,
    subject: redact(subject),
    authorId: null,
    description: redact(necesidad),
    objectives: redact(objetivos),
    methodology: redact(methodology),
    results: redact(results),
  };

  return { data };
}

/**
 * Extrae la lista de experiencias de un cuerpo de petición flexible.
 * Acepta: un objeto suelto, un array, o { experiencias: [...] } / { experiences: [...] }.
 */
export function extractRawExperiences(body: unknown): unknown[] {
  if (Array.isArray(body)) return body;
  if (body !== null && typeof body === "object") {
    const obj = body as Record<string, unknown>;
    if (Array.isArray(obj.experiencias)) return obj.experiencias;
    if (Array.isArray(obj.experiences)) return obj.experiences;
    return [body];
  }
  return [];
}
