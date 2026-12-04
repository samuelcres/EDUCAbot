/**
 * Ejemplos ilustrativos de la sección «Funciones del centro» (tutoría, coordinación
 * de ciclo, jefatura de departamento, orientación, convivencia, TDE…).
 *
 * NO son aportaciones reales del profesorado: los ha redactado el equipo de EDUCAbot
 * para que la sección no esté vacía y sirva de modelo. Se guardan con authorId
 * «ejemplo» y la etiqueta «ejemplo», se muestran como «Ejemplo ilustrativo» y se
 * excluyen de las estadísticas. Se cargan una sola vez si no existen ya.
 */
import type { InsertExperience } from "@shared/schema";
import { EJEMPLO_AUTHOR } from "./practicas-secundaria";

type F = Record<string, string>;
const LBL: F = {
  situacion: "La situación", que: "Lo que se hizo", resultado: "Resultado", normativa: "Marco de referencia",
  calendario: "Calendario de tareas", documentos: "Documentos clave", coordinacion: "Con quién coordinarse",
  errores: "Errores que conviene evitar", pendientes: "Qué revisar al llegar", consejo: "Un consejo para quien llega",
  intentado: "Lo que ya se ha intentado", pregunta: "La pregunta",
};

function ej(kind: "consejo" | "maleta" | "caso", stage: "primaria" | "secundaria", area: string, title: string, fields: F, fecha: string): { data: InsertExperience; createdAt: Date } {
  const content = Object.entries(fields).filter(([k]) => LBL[k]).map(([k, v]) => `${LBL[k]}: ${v}`).join("\n\n");
  return {
    data: {
      title, content, area, stage, kind, status: "publicada", authorId: EJEMPLO_AUTHOR, tags: ["ejemplo"],
      description: fields.que || fields.situacion || fields.consejo || null,
      fields: kind === "caso" ? { ...fields, ambitos: [area] as unknown as string, mirada: "1" } : fields,
    } as InsertExperience,
    createdAt: new Date(fecha),
  };
}

export const seedFunciones = [
  ej("consejo", "primaria", "convivencia", "Primera reunión con familias por rincones", {
    funcion: "tutoria", momento: "familias", cuando: "Primera reunión con familias", tipoCentro: "Infantil y Primaria (CEIP)",
    situacion: "En la reunión de inicio de curso las familias escuchaban una exposición larga, apenas preguntaban y muchas se iban sin saber lo esencial.",
    que: "Organizar la reunión en cuatro rincones de diez minutos (normas y rutinas, evaluación, deberes y lectura, cómo contactar con la tutoría). Las familias rotan en pequeños grupos y se llevan una hoja-resumen de una cara.",
    resultado: "Más preguntas y más concretas; durante el primer trimestre bajaron las consultas repetidas sobre normas y horarios.",
    normativa: "Funciones de la tutoría en el Reglamento Orgánico (Decreto 328/2010) y Plan de Orientación y Acción Tutorial del centro.",
  }, "2026-10-02T09:00:00Z"),
  ej("consejo", "secundaria", "evaluacion", "Preevaluación con la voz del grupo", {
    funcion: "tutoria", momento: "evaluacion", cuando: "Sesiones de evaluación", tipoCentro: "Instituto de Secundaria (IES)",
    situacion: "Las sesiones de evaluación se alargaban repasando notas una a una y el alumnado no sabía qué se había dicho de su grupo.",
    que: "Una semana antes, en la hora de tutoría, el grupo responde en parejas tres preguntas (qué funciona, qué dificulta el estudio, qué pedimos al equipo docente). La tutoría lleva un resumen de media página a la sesión y, después, devuelve al grupo los acuerdos.",
    resultado: "Sesiones más cortas y centradas en acuerdos; el grupo reconoce cambios pedidos por él mismo.",
    normativa: "Reglamento Orgánico de los institutos (Decreto 327/2010) y normativa de evaluación vigente.",
  }, "2026-11-20T09:00:00Z"),
  ej("consejo", "primaria", "metodologia", "Actas de ciclo en tres columnas", {
    funcion: "coord_ciclo", momento: "todo", cuando: "Todo el curso", tipoCentro: "Infantil y Primaria (CEIP)",
    situacion: "Los acuerdos de las reuniones de ciclo se perdían entre actas largas y nadie recordaba quién se encargaba de qué.",
    que: "Redactar el acta en una tabla de tres columnas: acuerdo, responsable y fecha de revisión. Cada reunión empieza revisando la columna de fechas de la anterior.",
    resultado: "Los acuerdos se cumplen más y el ETCP recibe las propuestas del ciclo a tiempo.",
    normativa: "Equipos de ciclo y su coordinación en el Reglamento Orgánico (Decreto 328/2010).",
  }, "2026-09-25T09:00:00Z"),
  ej("consejo", "primaria", "evaluacion", "Análisis de resultados del trimestre en 30 minutos", {
    funcion: "coord_ciclo", momento: "trimestre", cuando: "Cierre de trimestre", tipoCentro: "Infantil y Primaria (CEIP)",
    situacion: "El análisis de resultados del trimestre se convertía en una lectura de porcentajes sin decisiones.",
    que: "Cada tutoría trae solo dos datos y una propuesta. En la reunión se eligen como máximo dos medidas comunes para el trimestre siguiente y se anotan en el acta.",
    resultado: "Reuniones más breves y medidas que se revisan de verdad en el trimestre siguiente.",
  }, "2026-12-01T09:00:00Z"),
  ej("maleta", "primaria", "metodologia", "Maleta de la coordinación de ciclo", {
    funcion: "coord_ciclo", momento: "todo", tipoCentro: "Infantil y Primaria (CEIP)",
    calendario: "Septiembre: calendario de reuniones y revisión de programaciones. Cada trimestre: análisis de resultados y propuestas al ETCP. Junio: memoria del ciclo y propuestas de mejora.",
    documentos: "Actas del ciclo del curso anterior, programaciones didácticas, memoria final del ciclo y plan de mejora del centro.",
    coordinacion: "Jefatura de estudios, resto de coordinaciones de ciclo en el ETCP, orientación (EOE) y coordinación de convivencia.",
    errores: "Convocar sin orden del día cerrado; asumir tareas que corresponden a cada tutoría; no registrar los acuerdos.",
    pendientes: "Revisar qué propuestas de mejora de la memoria siguen abiertas y qué materiales compartidos hay en la carpeta del ciclo.",
    consejo: "La primera reunión, mejor escuchar: pregunta qué funcionó el curso pasado antes de cambiar nada.",
  }, "2026-09-10T09:00:00Z"),
  ej("maleta", "secundaria", "convivencia", "Maleta de la tutoría de 1.º de ESO", {
    funcion: "tutoria", momento: "todo", tipoCentro: "Instituto de Secundaria (IES)",
    calendario: "Septiembre: acogida, elección de delegación y reunión con familias. Cada trimestre: preevaluación y sesión de evaluación. Mayo y junio: consejo orientador.",
    documentos: "Informes de tránsito de Primaria, Plan de Orientación y Acción Tutorial, normas de convivencia del aula.",
    coordinacion: "Departamento de orientación, jefatura de estudios, equipo docente del grupo y coordinación de convivencia.",
    errores: "Esperar a la primera evaluación para hablar con las familias que más lo necesitan; no leer los informes de tránsito.",
    pendientes: "Comprobar qué alumnado tiene medidas de atención a la diversidad y si el equipo docente las conoce.",
    consejo: "Lee los informes de tránsito la primera semana: te ahorrarán muchas sorpresas.",
  }, "2026-09-12T09:00:00Z"),
  ej("caso", "secundaria", "evaluacion", "¿Cómo acordar criterios de calificación comunes sin imponerlos?", {
    funcion: "jefatura_dpto",
    situacion: "En un departamento didáctico cada docente pondera de forma distinta los instrumentos de evaluación y las familias han señalado diferencias entre grupos del mismo nivel.",
    intentado: "Se planteó en una reunión una propuesta cerrada de la jefatura y generó rechazo.",
    pregunta: "¿Cómo lo habéis trabajado en vuestro departamento para llegar a acuerdos compartidos?",
  }, "2026-11-28T09:00:00Z"),
  ej("consejo", "primaria", "diversidad", "Tránsito de 6.º a 1.º de ESO con fichas de una página", {
    funcion: "transito", tramo: "priseso", momento: "transito", cuando: "Tránsito entre etapas", tipoCentro: "Infantil y Primaria (CEIP)",
    situacion: "Los informes de tránsito eran extensos y en el instituto apenas se leían antes de empezar el curso.",
    que: "Junto a cada informe, la tutoría y orientación preparan una ficha de una página por estudiante con necesidades: qué le ayuda, qué evitar y qué medidas tiene.",
    resultado: "El instituto confirma que las fichas se leen en la primera semana y las medidas se aplican antes.",
    normativa: "Programa de tránsito del centro y normativa de atención a la diversidad vigente.",
  }, "2026-05-12T09:00:00Z"),
  ej("consejo", "secundaria", "convivencia", "Equipo de mediación que se renueva cada trimestre", {
    funcion: "coord_convivencia", momento: "acogida", cuando: "Acogida y primeras semanas", tipoCentro: "Instituto de Secundaria (IES)",
    situacion: "El equipo de alumnado mediador se quedaba en el mismo grupo reducido y perdía fuerza a mitad de curso.",
    que: "Formar cada trimestre a un pequeño grupo nuevo que acompaña al anterior durante dos semanas antes del relevo.",
    resultado: "Más estudiantes formados al final del curso y la mediación se mantiene activa todo el año.",
    normativa: "Plan de Convivencia del centro (Decreto 19/2007 y Orden de 20 de junio de 2011).",
  }, "2026-10-08T09:00:00Z"),
  ej("consejo", "primaria", "metodologia", "Píldoras digitales de diez minutos en el claustro", {
    funcion: "tde", momento: "todo", cuando: "Todo el curso", tipoCentro: "Infantil y Primaria (CEIP)",
    situacion: "Las formaciones digitales largas tenían poca asistencia y se olvidaban pronto.",
    que: "Al inicio de cada claustro, diez minutos para una sola herramienta o un solo truco, con una ficha de una cara que se guarda en la carpeta común.",
    resultado: "Más profesorado usa las herramientas comunes y las dudas se resuelven entre colegas.",
  }, "2026-11-05T09:00:00Z"),
  ej("consejo", "primaria", "metodologia", "Visitas cruzadas entre el aula de 3 años y la escuela infantil", {
    funcion: "transito", tramo: "inf", momento: "transito", cuando: "Tránsito entre etapas", tipoCentro: "Infantil y Primaria (CEIP)",
    situacion: "El alumnado que llegaba al aula de 3 años desde la escuela infantil vivía la adaptación con mucha ansiedad y las familias apenas conocían el centro.",
    que: "En mayo, la tutoría de 3 años visita la escuela infantil y, en junio, el grupo de la escuela infantil pasa una mañana en el aula con su educadora. Ambas comparten una ficha breve de rutinas y necesidades de cada niña o niño.",
    resultado: "Periodo de adaptación más tranquilo y familias que llegan en septiembre conociendo el aula y a la tutoría.",
    normativa: "Programa de tránsito del centro y Plan de Orientación y Acción Tutorial.",
  }, "2026-05-20T09:00:00Z"),
  ej("consejo", "primaria", "evaluacion", "Reunión de tránsito de Infantil a Primaria con muestras de trabajo", {
    funcion: "transito", tramo: "infpri", momento: "final", cuando: "Final de curso y memoria", tipoCentro: "Infantil y Primaria (CEIP)",
    situacion: "Los informes de final de Infantil no transmitían bien cómo se encontraba cada estudiante en lectoescritura y en autonomía.",
    que: "En junio, la tutoría de 5 años y la futura tutoría de 1.º revisan juntas una carpeta con tres muestras de trabajo por estudiante y acuerdan las primeras actividades de septiembre.",
    resultado: "La tutoría de 1.º planifica el inicio de curso con información real y se reducen las evaluaciones iniciales repetidas.",
  }, "2026-06-10T09:00:00Z"),
];
