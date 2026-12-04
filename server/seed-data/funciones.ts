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
  intentado: "Lo que ya se ha intentado", pregunta: "La pregunta", paraque: "Para qué sirve", cuando: "Cuándo",
};

function ej(kind: "consejo" | "maleta" | "caso", stage: "infantil" | "primaria" | "secundaria", area: string, title: string, fields: F, fecha: string): { data: InsertExperience; createdAt: Date } {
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
  /* ---------- primer ciclo de Educación Infantil (0-3 años) ---------- */
  ej("consejo", "infantil", "convivencia", "Periodo de adaptación flexible con la familia en el aula", {
    funcion: "tutoria", momento: "acogida", cuando: "Periodo de adaptación", tipoCentro: "Escuela Infantil (primer ciclo)",
    situacion: "Algunas niñas y niños del aula de 1-2 años lloraban durante semanas al separarse y las familias vivían la entrada con mucha angustia.",
    que: "Durante la primera semana, una persona de la familia se queda en el aula un rato que se va acortando día a día. La persona educadora de referencia acuerda con cada familia el ritmo y le cuenta cada tarde cómo ha ido.",
    resultado: "Separaciones más tranquilas y familias que confían antes en el equipo educativo.",
    normativa: "Decreto 100/2023 y Orden de 30 de mayo de 2023 (currículo de Educación Infantil) y propuesta pedagógica del centro.",
  }, "2026-09-15T09:00:00Z"),
  ej("maleta", "infantil", "convivencia", "Maleta de la tutoría del aula de 1-2 años", {
    funcion: "tutoria", momento: "todo", tipoCentro: "Escuela Infantil (primer ciclo)",
    calendario: "Antes de septiembre: entrevistas iniciales con cada familia. Septiembre y octubre: periodo de adaptación. Cada trimestre: informe a las familias basado en la observación. Junio: informe final y preparación del cambio de aula.",
    documentos: "Propuesta pedagógica del centro, registros de observación, agenda diaria con las familias y protocolo de detección temprana.",
    coordinacion: "Dirección del centro, el resto del equipo educativo, las familias y, cuando hace falta, el Centro de Atención Infantil Temprana (CAIT).",
    errores: "Cambiar las rutinas sin avisar a las familias; dejar la observación para final de trimestre.",
    pendientes: "Revisar qué niñas y niños tienen indicaciones de alimentación, descanso o salud, y quién recoge a cada cual.",
    consejo: "Cuida las rutinas: dan seguridad al grupo y te dan tiempo para observar.",
  }, "2026-09-05T09:00:00Z"),
  ej("consejo", "infantil", "diversidad", "Coordinación trimestral con el Centro de Atención Infantil Temprana", {
    funcion: "atencion_temprana", momento: "todo", cuando: "Todo el curso", tipoCentro: "Escuela Infantil (primer ciclo)",
    situacion: "Las orientaciones del CAIT para algunas niñas y niños llegaban por la familia y no siempre se aplicaban igual en la escuela.",
    que: "Con autorización de la familia, una breve reunión trimestral (presencial o en línea) entre la persona educadora de referencia y el CAIT para acordar dos o tres pautas comunes que se anotan en la agenda.",
    resultado: "Las mismas pautas en casa, en la escuela y en el CAIT, y avances más visibles.",
  }, "2026-10-20T09:00:00Z"),
  ej("consejo", "infantil", "diversidad", "Registro de observación para la detección temprana", {
    que: "Llevar una hoja sencilla por niña o niño con hitos del desarrollo (comunicación, motricidad, juego y relación) y anotar observaciones breves cada semana.",
    paraque: "Detectar a tiempo posibles dificultades y hablar con la familia con datos concretos, no con impresiones.",
    cuando: "Todo el curso; se revisa con más detalle al final de cada trimestre.",
  }, "2026-10-01T09:00:00Z"),
  ej("consejo", "infantil", "metodologia", "Cesto de los tesoros y juego heurístico", {
    que: "Ofrecer cestos con objetos cotidianos de materiales naturales (madera, metal, tela, piedra) para que exploren libremente, con la persona educadora cerca, observando sin dirigir.",
    paraque: "Favorecer la exploración sensorial, la concentración y la autonomía desde los primeros meses.",
    cuando: "En el aula de 0-1 años con el cesto de los tesoros y en la de 1-2 años con el juego heurístico.",
  }, "2026-10-12T09:00:00Z"),
  ej("consejo", "infantil", "convivencia", "Agenda diaria compartida con las familias", {
    que: "Una agenda breve (en papel o en una aplicación del centro) con comida, descanso, cambios de pañal y un detalle del día, que la familia completa por la mañana y el equipo por la tarde.",
    paraque: "Dar continuidad entre casa y escuela y cuidar la confianza de las familias.",
    cuando: "Todos los días, sobre todo en el aula de 0-1 años.",
  }, "2026-11-03T09:00:00Z"),
  ej("consejo", "infantil", "evaluacion", "Diario de observación con fotografías para el informe trimestral", {
    que: "Recoger cada semana dos o tres observaciones breves con una fotografía de la actividad (sin rostros si no hay autorización) y usarlas para redactar el informe a las familias.",
    paraque: "Que la evaluación sea global, continua y formativa, basada en lo que la niña o el niño hace, y que las familias lo entiendan.",
    cuando: "Durante todo el trimestre; el informe se prepara en las últimas semanas.",
  }, "2026-11-25T09:00:00Z"),
  /* ---------- Equipos de Orientación Educativa (EOE) ---------- */
  ej("consejo", "primaria", "diversidad", "Devolución de la evaluación psicopedagógica en dos tiempos", {
    funcion: "eoe_neae", momento: "todo", cuando: "Todo el curso", tipoCentro: "Equipo de Orientación Educativa (EOE)",
    situacion: "Las familias salían de la devolución del informe de evaluación psicopedagógica sin entender bien qué significaba ni qué iba a cambiar en el aula.",
    que: "Primero, una reunión breve con la tutoría y el profesorado de apoyo para acordar las medidas. Después, la devolución a la familia con un resumen de una página en lenguaje claro: qué hemos visto, qué haremos en el colegio y qué puede hacer en casa.",
    resultado: "Familias que entienden y apoyan las medidas, y menos dudas posteriores en el centro.",
    normativa: "Decreto 147/2002 y protocolo de detección e identificación de NEAE (Instrucciones de 8 de marzo de 2017 y actualizaciones).",
  }, "2026-11-10T09:00:00Z"),
  ej("consejo", "primaria", "metodologia", "Estimulación del lenguaje oral en 3 años junto a las tutorías", {
    funcion: "eoe_al", momento: "acogida", cuando: "Acogida y primeras semanas", tipoCentro: "Equipo de Orientación Educativa (EOE)",
    situacion: "Muchas demandas de evaluación del lenguaje en 4 y 5 años correspondían a dificultades que podían prevenirse antes.",
    que: "La maestra o el maestro de AL del EOE diseña con las tutorías de 3 años un programa de diez minutos diarios de juegos de lenguaje oral (praxias, vocabulario y conciencia fonológica) y revisa con ellas el avance cada trimestre.",
    resultado: "Menos derivaciones por lenguaje en los cursos siguientes y profesorado de Infantil con más recursos propios.",
  }, "2026-10-05T09:00:00Z"),
  ej("maleta", "primaria", "diversidad", "Maleta de la coordinación del EOE", {
    funcion: "eoe_coord", momento: "todo", tipoCentro: "Equipo de Orientación Educativa (EOE)",
    calendario: "Septiembre: plan de trabajo de la zona y reparto de centros. Primer trimestre: priorización de demandas. Febrero y marzo: dictámenes de nueva escolarización. Mayo y junio: tránsito y memoria final.",
    documentos: "Plan de trabajo del EOE, memoria del curso anterior, relación de centros y profesionales de referencia, documentos de coordinación con el Equipo Técnico Provincial (ETPOEP).",
    coordinacion: "Equipo Técnico Provincial, equipos directivos de los centros de la zona, departamentos de orientación de los IES, EOE especializados, CAIT y servicios sociales.",
    errores: "Aceptar demandas sin priorizar; no dejar por escrito los acuerdos con cada centro.",
    pendientes: "Evaluaciones psicopedagógicas en curso, revisiones de dictamen pendientes y alumnado que cambia de etapa.",
    consejo: "Reúne al equipo pronto para acordar criterios comunes: ahorra mucho tiempo durante el curso.",
  }, "2026-09-08T09:00:00Z"),
  ej("consejo", "primaria", "convivencia", "Mesa de absentismo con un caso al mes", {
    funcion: "eoe_compensacion", momento: "todo", cuando: "Todo el curso", tipoCentro: "Equipo de Orientación Educativa (EOE)",
    situacion: "Los casos de absentismo se acumulaban y se trataban todos a la vez en reuniones largas sin acuerdos.",
    que: "Cada mes, el centro, el EOE y los servicios sociales comunitarios revisan en profundidad un solo caso prioritario y dejan por escrito quién hace qué y cuándo se revisa.",
    resultado: "Acuerdos concretos y seguimiento real de cada caso.",
  }, "2026-11-18T09:00:00Z"),
  ej("caso", "primaria", "diversidad", "¿Cómo reducir las demandas de evaluación que llegan sin medidas previas?", {
    funcion: "eoe_tutorial",
    situacion: "En uno de los centros de la zona, casi todas las solicitudes de evaluación psicopedagógica llegan sin que se hayan aplicado antes medidas generales en el aula.",
    intentado: "Se recordó en el claustro el protocolo, pero las solicitudes siguen llegando igual.",
    pregunta: "¿Qué os ha funcionado para acompañar al profesorado en esa fase previa?",
  }, "2026-11-30T09:00:00Z"),
  ej("consejo", "primaria", "diversidad", "Solicitud al EOE especializado con la información ya recogida", {
    funcion: "eoe_especializado", momento: "todo", cuando: "Todo el curso", tipoCentro: "Equipo de Orientación Educativa (EOE)",
    situacion: "Las intervenciones del EOE especializado se retrasaban porque faltaba información básica del alumno o la alumna.",
    que: "Antes de solicitar la intervención, el EOE de zona reúne en un documento breve lo observado, las medidas aplicadas, los informes externos y las preguntas concretas para el equipo especializado.",
    resultado: "Primeras visitas más útiles y respuestas más rápidas.",
  }, "2026-10-28T09:00:00Z"),
  ej("consejo", "primaria", "metodologia", "Taller de autoconocimiento en 6.º antes del tránsito", {
    funcion: "eoe_vocacional", tramo: "priseso", momento: "transito", cuando: "Tránsito entre etapas", tipoCentro: "Equipo de Orientación Educativa (EOE)",
    situacion: "El alumnado de 6.º llegaba al instituto con mucha inquietud y sin haber pensado en sus intereses ni en cómo estudiar.",
    que: "Tres sesiones con las tutorías de 6.º: quién soy y qué se me da bien, cómo será el instituto (con visita y dudas al alumnado de 1.º de ESO) y cómo organizo mi estudio.",
    resultado: "Alumnado más tranquilo al cambiar de etapa y tutorías del IES con más información.",
  }, "2026-04-22T09:00:00Z"),
];
