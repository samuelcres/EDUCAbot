/**
 * @fileoverview Esquema de Base de Datos para Investigación Doctoral sobre Retroalimentación Educativa
 * 
 * Este archivo define el esquema completo de base de datos que soporta una tesis doctoral enfocada
 * en el análisis de la retroalimentación horizontal entre maestros de educación primaria.
 * La investigación se centra en cuatro áreas pedagógicas específicas: diversidad, metodología,
 * convivencia y evaluación.
 * 
 * El diseño del esquema ha sido especialmente concebido para:
 * - Preservar el anonimato de los participantes (requisito ético fundamental)
 * - Capturar experiencias pedagógicas auténticas de maestros en ejercicio
 * - Facilitar el análisis de patrones de colaboración temporal
 * - Permitir la valoración horizontal entre pares educativos
 * - Garantizar la integridad y consistencia de los datos de investigación
 * 
 * @author Investigación Doctoral - Universidad de Almería
 * @version 1.0.0
 * @since 2025
 */

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

/**
 * Tabla de usuarios - Maestros participantes en la investigación doctoral
 * 
 * Esta tabla almacena la información mínima necesaria de los maestros de educación primaria
 * que participan voluntariamente en el estudio de retroalimentación horizontal.
 * El diseño prioriza el anonimato y la protección de datos personales según normativas GDPR.
 * 
 * Características del anonimato en la investigación:
 * - Los nombres de usuario son pseudónimos elegidos por los participantes
 * - No se almacenan datos personales identificables (nombre real, centro educativo, etc.)
 * - Las contraseñas están hasheadas para protección adicional
 * - La relación authorId en experiencias es OPCIONAL para permitir contribuciones completamente anónimas
 * 
 * @table users
 */
export const users = pgTable("users", {
  /** Identificador único UUID generado automáticamente para cada maestro participante */
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  /** 
   * Pseudónimo elegido por el maestro participante
   * Debe ser único en el sistema pero NO refleja identidad real (anonimato de investigación)
   */
  username: text("username").notNull().unique(),
  
  /** 
   * Contraseña hasheada del maestro
   * Utilizada únicamente para autenticación segura en la plataforma de investigación
   */
  password: text("password").notNull(),
});

/**
 * Tabla de experiencias pedagógicas - Corazón de la investigación doctoral
 * 
 * Esta tabla contiene las experiencias educativas compartidas por los maestros participantes,
 * representando el conocimiento práctico y las innovaciones pedagógicas desarrolladas en aula.
 * Cada experiencia constituye una unidad de análisis para el estudio de retroalimentación horizontal.
 * 
 * Las experiencias se categorizan en cuatro áreas de investigación doctoral:
 * 1. DIVERSIDAD: Estrategias de inclusión, atención a la diversidad, adaptaciones curriculares
 * 2. METODOLOGÍA: Enfoques didácticos, técnicas de enseñanza, recursos pedagógicos innovadores  
 * 3. CONVIVENCIA: Gestión del aula, resolución de conflictos, clima educativo positivo
 * 4. EVALUACIÓN: Métodos de evaluación, feedback formativo, criterios de calificación
 * 
 * Aspectos temporales para análisis longitudinal:
 * - El timestamp permite estudiar la evolución temporal de la colaboración docente
 * - Facilita el análisis de picos de actividad colaborativa
 * - Permite correlaciones con calendarios escolares y momentos pedagógicos clave
 * 
 * @table experiences
 */
export const experiences = pgTable("experiences", {
  /** Identificador único UUID para cada experiencia pedagógica compartida */
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  /** 
   * Título descriptivo de la experiencia educativa
   * Debe ser conciso pero informativo para facilitar búsquedas y categorización
   */
  title: text("title").notNull(),
  
  /** 
   * Descripción detallada de la experiencia pedagógica
   * Incluye contexto, metodología aplicada, resultados obtenidos y reflexiones del maestro
   * Representa el conocimiento tácito convertido en conocimiento explícito (Nonaka & Takeuchi)
   */
  content: text("content").notNull(),
  
  /** 
   * Área pedagógica de la experiencia - Campo obligatorio para investigación
   * Valores permitidos: "diversidad", "metodologia", "convivencia", "evaluacion"
   * Esta categorización es fundamental para el análisis por áreas temáticas de la tesis doctoral
   */
  area: text("area").notNull(),
  
  /** 
   * Grado escolar donde se implementó la experiencia (OPCIONAL)
   * Valores: "1", "2", "3", "4", "5", "6" (cursos de educación primaria)
   * Permite análisis de experiencias por nivel educativo y desarrollo evolutivo del alumnado
   */
  grade: text("grade"),
  
  /** 
   * Materia o asignatura específica (OPCIONAL)
   * Ejemplos: "Lengua Castellana y Literatura", "Matemáticas", "Ciencias Naturales", etc.
   * Facilita análisis interdisciplinar y especialización por áreas curriculares
   */
  subject: text("subject"),
  
  /** 
   * ID del autor de la experiencia - CAMPO OPCIONAL para preservar anonimato
   * Si es NULL, la experiencia es completamente anónima
   * Si contiene ID, permite seguimiento de contribuciones por participante (análisis longitudinal)
   * Esta flexibilidad respeta diferentes niveles de comfort con el anonimato en la investigación
   */
  authorId: varchar("author_id"),
  
  /**
   * Descripción detallada de la práctica y su justificación
   * Por qué el docente decidió llevarla a cabo y contexto de aplicación
   */
  description: text("description"),

  /**
   * Objetivos pretendidos con la práctica
   * Metas pedagógicas concretas que se perseguían alcanzar
   */
  objectives: text("objectives"),

  /**
   * Metodología o estrategias empleadas
   * Descripción del enfoque didáctico y las técnicas utilizadas
   */
  methodology: text("methodology"),

  /**
   * Resultados obtenidos tras la aplicación de la práctica
   * Logros, aprendizajes generados y valoración del impacto
   */
  results: text("results"),

  /**
   * Nivel de madurez del conocimiento compartido (escalera de madurez):
   * - "consejo": saber práctico breve del oficio (qué hacer, para qué, cuándo)
   * - "experiencia": práctica descrita que aún no reúne los cuatro requisitos BPD
   * - "buena_practica": práctica que la revisión con IA considera innovadora,
   *   efectiva, sostenible y replicable
   */
  kind: text("kind").notNull().default("experiencia"),

  /** Campos de la ficha por separado (necesidad, objetivos… o que/paraque/cuando en los consejos) */
  fields: jsonb("fields"),

  /** Resultado de la revisión de requisitos BPD: {innovadora:{estado,motivo}, …} */
  criteria: jsonb("criteria"),

  /** Etiquetas libres (p. ej. "recreo", "observación informal") */
  tags: text("tags").array(),

  /** Consejo o experiencia del que nace esta aportación (trazabilidad tácito → explícito) */
  parentId: varchar("parent_id"),

  /** Moderación: "publicada" | "pendiente" | "oculta". Solo las publicadas se muestran. */
  status: text("status").notNull().default("publicada"),

  /** Etapa educativa: "infantil" (primer ciclo, 0-3) | "primaria" | "secundaria" */
  stage: text("stage").notNull().default("primaria"),

  /** 
   * Timestamp de creación de la experiencia
   * Fundamental para análisis temporal de la colaboración docente:
   * - Identificación de patrones estacionales en el compartir experiencias
   * - Correlación con eventos del calendario escolar
   * - Análisis de la evolución temporal de cada área pedagógica
   * - Seguimiento longitudinal del proceso colaborativo
   */
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/**
 * Tabla de valoraciones - Sistema de retroalimentación horizontal entre pares
 * 
 * Esta tabla implementa el mecanismo de evaluación entre pares educativos, permitiendo que
 * los maestros valoren las experiencias compartidas por sus compañeros. Representa la
 * materialización de la retroalimentación horizontal objeto central de la investigación doctoral.
 * 
 * Sistema de valoración por pares:
 * - Escala Likert de 1-5 puntos para cuantificar la percepción de utilidad/calidad
 * - Permite análisis estadístico de consenso profesional
 * - Facilita identificación de experiencias más valoradas por la comunidad docente
 * - Genera indicadores de impacto de las prácticas pedagógicas compartidas
 * 
 * Retroalimentación horizontal características:
 * - Evaluación entre iguales (maestro a maestro) vs. evaluación jerárquica
 * - Basada en experiencia práctica y conocimiento tácito compartido
 * - Fomenta la reflexión profesional y el desarrollo colaborativo
 * - Construcción social del conocimiento pedagógico
 * 
 * Anonimato flexible en valoraciones:
 * - userId opcional permite ratings completamente anónimos
 * - Respeta diferentes preferencias de privacidad de los participantes
 * - Evita sesgos por relaciones interpersonales o jerarquías informales
 * 
 * @table ratings
 */
export const ratings = pgTable("ratings", {
  /** Identificador único UUID para cada valoración registrada */
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  /** 
   * ID de la experiencia siendo valorada - Campo obligatorio
   */
  experienceId: varchar("experience_id").notNull(),
  
  /** 
   * ID del maestro que realiza la valoración - CAMPO OPCIONAL
   */
  userId: varchar("user_id"),
  
  /** 
   * Puntuación otorgada a la experiencia pedagógica (escala Likert 1-5)
   */
  rating: integer("rating").notNull(),

  /**
   * Comentario cualitativo opcional del evaluador
   * Complementa la valoración numérica con retroalimentación narrativa,
   * aportando datos cualitativos para el análisis de la investigación.
   */
  comment: text("comment"),

  /** El docente indica que ha probado la experiencia o el consejo en su aula */
  tried: boolean("tried").notNull().default(false),
  
  /** 
   * Timestamp de la valoración
   */
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================================
// ESQUEMAS DE VALIDACIÓN CON ZOD Y DRIZZLE
// ============================================================================

/**
 * Esquema de validación para inserción de nuevos usuarios (maestros)
 * 
 * Utiliza Zod para garantizar integridad de datos en el registro de participantes.
 * Solo requiere username y password, manteniendo el diseño minimalista orientado
 * al anonimato de la investigación. Omite campos autogenerados (id).
 * 
 * Validaciones aplicadas:
 * - Username: texto requerido, único en sistema
 * - Password: texto requerido (será hasheado antes de almacenamiento)
 */
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

/**
 * Esquema de validación para inserción de nuevas experiencias pedagógicas
 * 
 * Garantiza la integridad y completitud de las experiencias compartidas por maestros.
 * Omite campos autogenerados (id, createdAt) pero mantiene flexibilidad en campos
 * opcionales para respetar diferentes contextos de implementación.
 * 
 * Campos validados:
 * - title: requerido, debe ser descriptivo
 * - content: requerido, descripción detallada de la experiencia
 * - area: requerido, debe corresponder a una de las 4 áreas de investigación
 * - grade: opcional, permite experiencias transversales
 * - subject: opcional, permite experiencias interdisciplinares
 * - authorId: opcional, preserva posibilidad de anonimato completo
 */
export const EXPERIENCE_KINDS = ["consejo", "experiencia", "buena_practica", "caso", "maleta"] as const;
export const EXPERIENCE_STATUSES = ["publicada", "pendiente", "oculta", "retirada"] as const;

export const insertExperienceSchema = createInsertSchema(experiences)
  .omit({
    id: true,
    createdAt: true,
  })
  .extend({
    kind: z.enum(EXPERIENCE_KINDS).default("experiencia"),
    status: z.enum(EXPERIENCE_STATUSES).default("publicada"),
    fields: z.record(z.string(), z.unknown()).nullish(),
    criteria: z.record(z.string(), z.unknown()).nullish(),
    tags: z.array(z.string().max(40)).max(12).nullish(),
    parentId: z.string().max(64).nullish(),
    stage: z.enum(["infantil", "primaria", "secundaria"]).default("primaria"),
  });

/**
 * Esquema de validación para inserción de nuevas valoraciones
 * 
 * Implementa validación estricta de la escala Likert utilizada en la investigación.
 * La extensión con Zod garantiza que las valoraciones cumplan criterios académicos
 * específicos para el análisis estadístico posterior.
 * 
 * Validaciones específicas:
 * - rating: entero obligatorio entre 1-5 (escala Likert estándar)
 * - experienceId: requerido para establecer relación
 * - userId: opcional para permitir evaluaciones anónimas
 */
export const insertRatingSchema = createInsertSchema(ratings)
  .omit({
    id: true,
    createdAt: true,
  })
  .extend({
    /** Validación estricta de escala Likert 1-5 para consistencia en análisis estadístico */
    rating: z.number().int().min(1).max(5),
    tried: z.boolean().default(false),
  });

// ============================================================================
// TIPOS TYPESCRIPT PARA CONSISTENCIA EN APLICACIÓN DE INVESTIGACIÓN
// ============================================================================

/**
 * Tipo para inserción de nuevos usuarios
 * Garantiza type-safety en el registro de maestros participantes
 * Derivado automáticamente del esquema de validación Zod
 */
export type InsertUser = z.infer<typeof insertUserSchema>;

/**
 * Tipo completo de usuario incluyendo campos autogenerados
 * Utilizado para operaciones de lectura y representación de maestros registrados
 * Derivado automáticamente de la definición de tabla Drizzle
 */
export type User = typeof users.$inferSelect;

/**
 * Tipo para inserción de nuevas experiencias pedagógicas
 * Garantiza consistencia en la captura de experiencias educativas
 * Incluye validación de campos opcionales para máxima flexibilidad
 */
export type InsertExperience = z.input<typeof insertExperienceSchema>;

/**
 * Tipo completo de experiencia incluyendo timestamps y IDs autogenerados
 * Utilizado para operaciones de lectura, listado y análisis de experiencias
 * Base para componentes UI que muestran experiencias a otros maestros
 */
export type Experience = typeof experiences.$inferSelect;

/**
 * Tipo para inserción de nuevas valoraciones
 * Incluye validación estricta de escala Likert para integridad de datos
 * Soporta tanto valoraciones identificadas como anónimas
 */
export type InsertRating = z.input<typeof insertRatingSchema>;

/**
 * Tipo completo de valoración incluyendo metadatos temporales
 * Fundamental para análisis estadístico de consenso profesional
 * Permite agregaciones y cálculos de métricas de retroalimentación
 */
export type Rating = typeof ratings.$inferSelect;
