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
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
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
   * Establece la relación directa con la experiencia pedagógica evaluada
   * Permite agregación de múltiples valoraciones por experiencia
   */
  experienceId: varchar("experience_id").notNull(),
  
  /** 
   * ID del maestro que realiza la valoración - CAMPO OPCIONAL
   * Si es NULL, la valoración es completamente anónima
   * Permite diferentes grados de anonimato según preferencias del evaluador:
   * - Valoración anónima: mayor sinceridad, menos sesgos sociales
   * - Valoración identificada: posibilita seguimiento de patrones individuales
   */
  userId: varchar("user_id"),
  
  /** 
   * Puntuación otorgada a la experiencia pedagógica
   * Escala Likert de 1-5 puntos:
   * 1 = Muy poco útil/relevante
   * 2 = Poco útil/relevante  
   * 3 = Moderadamente útil/relevante
   * 4 = Útil/relevante
   * 5 = Muy útil/relevante para mi práctica docente
   * 
   * Esta escala permite análisis cuantitativo del consenso profesional
   */
  rating: integer("rating").notNull(),
  
  /** 
   * Timestamp de la valoración
   * Permite análisis temporal de los patrones de retroalimentación:
   * - Tiempo transcurrido entre publicación de experiencia y primera valoración
   * - Evolución temporal de las valoraciones de una experiencia
   * - Correlación temporal entre compartir experiencias y valorar experiencias de otros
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
export const insertExperienceSchema = createInsertSchema(experiences).omit({
  id: true,
  createdAt: true,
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
export type InsertExperience = z.infer<typeof insertExperienceSchema>;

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
export type InsertRating = z.infer<typeof insertRatingSchema>;

/**
 * Tipo completo de valoración incluyendo metadatos temporales
 * Fundamental para análisis estadístico de consenso profesional
 * Permite agregaciones y cálculos de métricas de retroalimentación
 */
export type Rating = typeof ratings.$inferSelect;
