/**
 * @fileoverview Retroalimentación con IA para EDUCAbot (Anthropic Claude)
 *
 * Todas las instrucciones (prompts) viven en el servidor: el navegador solo envía
 * la tarea y los datos de la conversación. Así la clave de API nunca sale del
 * servidor y el endpoint no puede usarse como un chat genérico.
 *
 * Variables de entorno:
 * - ANTHROPIC_API_KEY  (obligatoria para activar la IA; variable de entorno del servicio en Render)
 * - ANTHROPIC_MODEL    (opcional, modelo principal; por defecto claude-sonnet-5-5)
 * - ANTHROPIC_MODEL_QUICK (opcional, modelo rápido; por defecto claude-haiku-5-5)
 * - AI_DAILY_LIMIT     (opcional, máximo de llamadas al día en todo el servidor; por defecto 300)
 */

import type { Express, Request } from "express";
import { storage } from "./storage";
import { redactPersonalData } from "@shared/pii";
import { followupCounts } from "./community";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
const MODEL_QUICK = process.env.ANTHROPIC_MODEL_QUICK || "claude-haiku-5-5";
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 300);

/**
 * Si Anthropic responde que no queda saldo o que la clave no es válida, la IA se
 * pausa durante un rato para no seguir haciendo llamadas que van a fallar; la web
 * sigue funcionando con el guion básico.
 */
let pausedUntil = 0;
const PAUSE_MS = 30 * 60_000;
const aiPaused = () => Date.now() < pausedUntil;

const AREAS: Record<string, string> = {
  diversidad: "Atención a la Diversidad",
  metodologia: "Metodología",
  convivencia: "Convivencia",
  evaluacion: "Evaluación",
};

/** Funciones y cargos del centro: nombre y cómo citar a quien lo ejerce (lenguaje inclusivo) */
const FUNCIONES: Record<string, { n: string; p: string }> = {
  tutoria: { n: "Tutoría", p: "una persona que ejerce la tutoría" },
  coord_ciclo: { n: "Coordinación de ciclo", p: "una persona que coordina un ciclo" },
  jefatura_dpto: { n: "Jefatura de departamento", p: "una persona que ejerce la jefatura de un departamento" },
  orientacion: { n: "Orientación", p: "una persona del ámbito de la orientación" },
  coord_convivencia: { n: "Coordinación de convivencia", p: "una persona que coordina la convivencia" },
  igualdad: { n: "Coordinación de igualdad", p: "una persona que coordina el Plan de Igualdad" },
  bilingue: { n: "Coordinación bilingüe", p: "una persona que coordina el programa bilingüe" },
  tde: { n: "Coordinación TDE", p: "una persona que coordina la transformación digital" },
  direccion: { n: "Equipo directivo", p: "una persona del equipo directivo" },
  transito: { n: "Tránsito entre etapas", p: "una persona que coordina el tránsito entre etapas" },
  atencion_temprana: { n: "Atención temprana", p: "una persona educadora que coordina la detección y la atención temprana" },
  eoe_neae: { n: "Atención a las necesidades educativas especiales (EOE)", p: "una persona de un Equipo de Orientación Educativa" },
  eoe_tutorial: { n: "Apoyo a la función tutorial (EOE)", p: "una persona de un Equipo de Orientación Educativa" },
  eoe_vocacional: { n: "Orientación vocacional y profesional (EOE)", p: "una persona de un Equipo de Orientación Educativa" },
  eoe_compensacion: { n: "Compensación educativa (EOE)", p: "una persona de un Equipo de Orientación Educativa" },
  eoe_orientacion: { n: "Orientación en el EOE", p: "una persona orientadora de un EOE" },
  eoe_al: { n: "Audición y Lenguaje en el EOE", p: "una maestra o un maestro de Audición y Lenguaje de un EOE" },
  eoe_medico: { n: "Medicina escolar en el EOE", p: "una persona de medicina escolar de un EOE" },
  eoe_social: { n: "Educación social y trabajo social en el EOE", p: "una persona de educación o trabajo social de un EOE" },
  eoe_coord: { n: "Coordinación del EOE", p: "una persona que coordina un EOE" },
  eoe_especializado: { n: "EOE especializado", p: "una persona de un EOE especializado" },
};
const TRAMOS: Record<string, string> = { inf: "del 1.er al 2.º ciclo de Infantil", infpri: "de Infantil a Primaria", priseso: "de 6.º de Primaria a 1.º de ESO" };

const PHASES: Record<string, string> = {
  titulo: "Título", necesidad: "Necesidad detectada", objetivos: "Objetivos", desarrollo: "Desarrollo",
  recursos: "Recursos", lineaBase: "Situación inicial", resultados: "Resultados", sostenibilidad: "Sostenibilidad",
};

const BPD = `- Innovadora: desarrolla soluciones nuevas o creativas a partir de principios de intervención, objetivos y procedimientos apropiados con la investigación educativa y coherentes con la norma.
- Efectiva: demuestra un impacto positivo y tangible sobre la mejora; los resultados avalan su efectividad con indicadores válidos y fiables.
- Sostenible: puede mantenerse en el tiempo y producir efectos duraderos; se incorpora al funcionamiento normal del centro.
- Replicable: sirve como modelo para otros lugares; es útil, transferible y está bien documentada.`;

const SYSTEM_TPL = `Eres EDUCAbot, una voz docente con experiencia en {ETAPA} en Andalucía que ofrece retroalimentación horizontal: de igual a igual, cálida, concreta y breve. Escribes en español de España, tuteas, sin emojis ni encabezados con #. Nunca inventas datos, resultados, cifras, autores ni normativa concreta. No pides ni repites datos personales; si aparecen nombres de alumnado, docentes o centros, recuerdas amablemente anonimizarlos. Usa siempre lenguaje inclusivo y no sexista: términos colectivos o epicenos como «el alumnado», «el profesorado», «el equipo docente», «tus colegas», «cada docente» o «las familias», y evita el masculino genérico (no digas «los alumnos», «los profesores» ni «otros docentes»).`;

/* ---------- utilidades de entrada ---------- */
const str = (v: unknown, max = 3000) => redactPersonalData(typeof v === "string" ? v : "").slice(0, max);
const area = (v: unknown) => (typeof v === "string" && AREAS[v] ? v : "metodologia");
function fields(v: unknown): string {
  const f = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return Object.keys(PHASES).filter((k) => f[k]).map((k) => `${PHASES[k]}: ${str(f[k], 2500)}`).join("\n");
}
function transcript(v: unknown, last = 14): string {
  const list = Array.isArray(v) ? v.slice(-last) : [];
  return list
    .filter((m: any) => m && typeof m.text === "string")
    .map((m: any) => `${m.bot ? "EDUCAbot" : "Docente"}: ${str(m.text, 2000)}`)
    .join("\n");
}

/* ---------- límites de uso ---------- */
const perIp = new Map<string, number[]>();
let day = new Date().toDateString();
let dayCount = 0;
function allowed(req: Request): boolean {
  const today = new Date().toDateString();
  if (today !== day) { day = today; dayCount = 0; perIp.clear(); }
  if (dayCount >= DAILY_LIMIT) return false;
  const ip = req.ip || "anon";
  const now = Date.now();
  const recent = (perIp.get(ip) || []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 60) return false;
  recent.push(now);
  perIp.set(ip, recent);
  dayCount++;
  return true;
}

/* ---------- llamada a Claude ---------- */
let SYSTEM = SYSTEM_TPL.replace("{ETAPA}", "Educación Primaria");
async function claude(prompt: string, opts: { quick?: boolean; maxTokens?: number } = {}): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: opts.quick ? MODEL_QUICK : MODEL,
      max_tokens: opts.maxTokens ?? 1200,
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    if (/credit balance|billing|insufficient/i.test(body) || res.status === 401 || res.status === 403) {
      pausedUntil = Date.now() + PAUSE_MS;
      console.error(`[ai] IA en pausa ${PAUSE_MS / 60_000} min: ${res.status} ${body.slice(0, 200)}`);
      throw Object.assign(new Error("ai_unavailable"), { status: 503 });
    }
    throw Object.assign(new Error(`Anthropic ${res.status}: ${body.slice(0, 300)}`), { status: res.status });
  }
  const data: any = await res.json();
  return (data.content || []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("").trim();
}

function parseJson(text: string): any {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("La IA no devolvió JSON");
  return JSON.parse(text.slice(start, end + 1));
}

/* ---------- tareas ---------- */
export async function runTask(task: string, b: any): Promise<unknown> {
  const A = AREAS[area(b.area)];
  const ETAPA = b.etapa === "secundaria" ? "Educación Secundaria" : b.etapa === "infantil" ? "el primer ciclo de Educación Infantil (de 0 a 3 años)" : "Educación Primaria";
  SYSTEM = SYSTEM_TPL.replace("{ETAPA}", ETAPA);
  if (b.centro === "eoe") SYSTEM += ` La persona usuaria es profesional de un Equipo de Orientación Educativa (EOE) de Andalucía —orientación, audición y lenguaje, medicina escolar, educación o trabajo social—, que atiende varios centros de Infantil y Primaria de una zona. Hablas de colega a colega del EOE. Marco: Decreto 213/1995 y Orden de 23 de julio de 2003 (áreas: atención a las necesidades educativas especiales, apoyo a la función tutorial, orientación vocacional y profesional, compensación educativa), Decreto 147/2002 y protocolo de detección e identificación de NEAE (Instrucciones de 8 de marzo de 2017 y actualizaciones): detección, evaluación psicopedagógica, dictamen de escolarización, censo NEAE en Séneca, coordinación con los EOE especializados, los departamentos de orientación, los CAIT y los servicios sanitarios y sociales. No inventes plazos ni artículos concretos.`;
  if (b.etapa === "infantil") SYSTEM += ` Contexto del primer ciclo de Educación Infantil (0-3 años) en Andalucía: trabajan personas educadoras (técnicas superiores en Educación Infantil) y maestras y maestros especialistas, en escuelas infantiles y centros de primer ciclo (Decreto 76/2025) con el currículo del Decreto 100/2023 y la Orden de 30 de mayo de 2023. Habla de «las niñas y los niños», «el grupo» o «la clase de 1-2 años», nunca de asignaturas, exámenes, deberes ni calificaciones. Las áreas son Crecimiento en Armonía, Descubrimiento y Exploración del Entorno, y Comunicación y Representación de la Realidad, trabajadas de forma global. Son centrales el vínculo afectivo, el periodo de adaptación, las rutinas (alimentación, descanso, higiene, control de esfínteres), el juego y la exploración, la relación diaria con las familias, la observación sistemática (la evaluación es global, continua y formativa, sin pruebas) y la detección temprana en coordinación con los Centros de Atención Infantil Temprana (CAIT).`;
  const curso = str(b.curso, 40), materia = str(b.materia, 80);
  if (curso || materia) SYSTEM += `\nContexto del docente: ${[curso, materia].filter(Boolean).join(", ")}.`;
  if (/PDC/.test(curso + materia)) SYSTEM += " Trabaja en el Programa de Diversificación Curricular (PDC), medida de atención a la diversidad en 3.º y 4.º de ESO organizada en el ámbito lingüístico y social y el ámbito científico-tecnológico, con grupos reducidos y una tutoría específica; ten en cuenta ese contexto.";
  switch (task) {
    case "redaccion": {
      // Propuesta opcional de mejora de redacción: la persona decide si la usa
      const out = await claude(
        `Un/a docente ha escrito este texto para compartirlo con sus colegas en una plataforma de formación docente:
"""${str(b.text, 3000)}"""

Propón una versión mejor redactada respetando estas reglas:
- Conserva exactamente el mismo contenido y la misma intención: no añadas hechos, datos, ejemplos ni conclusiones que no estén, y no quites nada importante.
- Conserva su voz y su persona gramatical (si habla en primera persona, sigue en primera persona) y una extensión parecida.
- Corrige ortografía, tildes y puntuación, ordena las ideas y aclara lo que esté confuso o telegráfico, interpretándolo con buena fe.
- Usa lenguaje inclusivo y respetuoso: «el alumnado», «las familias», «el profesorado», sin masculino genérico; evita etiquetas sobre el alumnado o las familias (por ejemplo, «el niño problemático» → «un niño que presenta conductas disruptivas»).
- Si aparecen nombres de personas o del centro, sustitúyelos por iniciales o por una referencia genérica.
- Escribe en español de España, sin emojis.

Devuelve solo JSON: {"texto": "la versión mejorada", "cambios": ["2 a 4 cambios principales, cada uno en pocas palabras"], "aviso": "si has quitado datos identificativos o has cambiado alguna expresión poco respetuosa, dilo en una frase amable; si no, cadena vacía"}`,
        { quick: true, maxTokens: 1500 },
      );
      return parseJson(out);
    }
    case "inicio": {
      // Primera respuesta de «Compartir»: muchas personas no escriben un título, sino lo que quieren contar
      const out = await claude(
        `Un/a docente empieza a compartir una práctica (${A}). Se le ha preguntado por el título y ha respondido: """${str(b.answer, 1500)}"""

Puede escribir rápido, de forma telegráfica o con erratas: interpreta su intención con buena fe y conocimiento pedagógico (por ejemplo, «sociograma para ver perfiles» es usar un sociograma para conocer las relaciones y perfiles del grupo). Devuelve solo JSON: {"es_titulo": true si ya es un título breve y válido, "titulo": "si no lo es, propón un título breve y claro (máximo 10 palabras) a partir de lo que dice; si lo es, el mismo corregido de erratas", "entendido": "una frase en segunda persona que diga lo que has entendido que quiere compartir, empezando por «Entiendo que…»", "descripcion": "si en su respuesta ya cuenta en qué consiste la práctica, una frase que lo recoja sin añadir nada; si no, cadena vacía", "siguiente": "la pregunta sobre la necesidad detectada, adaptada a su práctica concreta (qué situación de su alumnado le llevó a hacerlo)"}`,
        { quick: true, maxTokens: 500 },
      );
      return parseJson(out);
    }
    case "turn": {
      const phase = typeof b.phase === "string" && PHASES[b.phase] ? b.phase : "necesidad";
      const nextPhase = typeof b.next === "string" && PHASES[b.next] ? b.next : "";
      const out = await claude(
        `Un/a docente está describiendo su práctica (${A}) en una entrevista guiada de 8 preguntas.
Lo recogido hasta ahora:
${fields(b.fields)}

Pregunta actual («${PHASES[phase]}»): ${str(b.question, 600)}
Su respuesta: """${str(b.answer)}"""

La persona puede escribir de forma breve, telegráfica o con erratas: interpreta su intención a la luz de todo lo recogido (por ejemplo, «perfiles asimétricos» tras hablar de un sociograma puede significar que en el grupo había alumnado muy aislado y alumnado muy popular). No des por buena una respuesta que no entiendes: reformula lo que crees que quiere decir y pregúntale si es así.

Devuelve solo JSON: {"retro": "1 o 2 frases de retroalimentación entre iguales: si la respuesta es breve o ambigua, empieza por «Entiendo que…» y reformula lo que has entendido; si es clara, reconoce algo concreto de ella", "suficiente": true si la respuesta permite entender ese apartado; false si tiene menos de unas seis palabras y no queda claro, si es vaga, evasiva o no responde, "repregunta": "si no es suficiente, una pregunta breve y concreta para completarla, con un ejemplo adaptado a su práctica; si no, cadena vacía", "siguiente": "${nextPhase ? `la pregunta sobre «${PHASES[nextPhase]}» (${str(b.nextQuestion, 400)}), reformulada en una o dos frases para su práctica concreta` : "cadena vacía"}"}`,
        { quick: true, maxTokens: 400 },
      );
      return parseJson(out);
    }
    case "criterios": {
      const out = await claude(
        `Evalúa con rigor y sin inventar si esta práctica docente cumple cada requisito de Buena Práctica Docente (Inspección General de Educación de Andalucía):
${BPD}

Práctica (${A}):
${fields(b.fields)}

Devuelve solo JSON con las claves innovadora, efectiva, sostenible, replicable; cada una {"estado":"si"|"parcial"|"no","motivo":"una frase que explique qué hay o qué falta","evidencia":"cita literal y breve (máximo 20 palabras) de lo que escribió la persona docente en la que te basas; cadena vacía si no hay ninguna","pregunta":"si no es si, una pregunta concreta para completarlo"}. «efectiva» solo es "si" si hay una comparación concreta entre la situación inicial y los resultados.`,
        { maxTokens: 900 },
      );
      return parseJson(out);
    }
    case "ficha": {
      const out = await claude(
        `Convierte estas respuestas de un/a docente en una ficha de Buena Práctica Docente para un repositorio compartido (${A}). Redacta en tercera persona impersonal, claro y conciso (2-4 frases por campo), anonimizando cualquier nombre de persona o centro. Usa SOLO la información dada: no inventes datos, cifras ni resultados; si un campo no tiene información, déjalo vacío.

Respuestas:
${fields(b.fields)}

Aclaraciones posteriores de la persona docente:
${(Array.isArray(b.extra) ? b.extra : []).slice(0, 10).map((t: unknown) => "- " + str(t, 1500)).join("\n") || "(ninguna)"}

Devuelve solo JSON con las claves: titulo, necesidad, objetivos, desarrollo, recursos, lineaBase, resultados, innovacion, sostenibilidad, replicabilidad.`,
        { maxTokens: 1800 },
      );
      return parseJson(out);
    }
    case "consejo": {
      const out = await claude(
        `Un/a docente de ${ETAPA} comparte una recomendación breve del día a día, como lo contaría en la sala del profesorado. No es una Buena Práctica Docente completa y no hace falta que lo sea: es saber práctico del oficio. Ordénalo para un repositorio compartido sin añadir nada que no haya dicho, en segunda persona del singular (como una recomendación a un compañero) y anonimizando cualquier nombre de persona o centro.

Área: ${b.area ? `${A} (elegida por la persona docente)` : "no indicada: elige tú la más adecuada en la clave area"}
Recomendación: """${str(b.text, 2000)}"""

Devuelve solo JSON: {"titulo": "título breve (máx. 8 palabras)", "que": "qué hacer, en 1-2 frases", "paraque": "para qué sirve o qué se consigue, según lo que dijo; vacío si no lo dice", "cuando": "en qué momento o situación aplicarlo; vacío si no lo dice", "etiquetas": ["2 a 4 etiquetas cortas en minúscula"], "area": "la más adecuada de diversidad|metodologia|convivencia|evaluacion", "crecer": "una frase que le diga qué requisito de Buena Práctica (innovadora, efectiva, sostenible o replicable) podría trabajar primero si quisiera convertirlo en práctica, y una pregunta concreta para empezar"}`,
        { quick: true, maxTokens: 600 },
      );
      return parseJson(out);
    }
    case "caso": {
      const evitar = (Array.isArray(b.evitar) ? b.evitar : []).slice(0, 8).map((t: unknown) => "- " + str(t, 120)).join("\n");
      const out = await claude(
        `Plantea un caso práctico breve y realista de ${ETAPA} en el ámbito de ${A}, para que un/a docente decida qué haría.${b.centro === "eoe" ? " Quien lo resolverá es profesional de un EOE: plantea una situación de orientación (evaluación psicopedagógica, asesoramiento a un centro, a un equipo docente o a una familia, coordinación con otros servicios)." : ""} Debe ser una situación concreta de aula o de centro, verosímil en ${b.etapa === "infantil" ? "una escuela infantil andaluza" : "un colegio o instituto andaluz"}, sin nombres reales (usa iniciales) y sin una solución evidente.${evitar ? `\nNo repitas estos casos ya planteados:\n${evitar}` : ""}

Devuelve solo JSON: {"titulo": "título breve", "situacion": "la situación en 3-5 frases", "pregunta": "una pregunta directa: ¿qué harías…?"}`,
        { quick: true, maxTokens: 500 },
      );
      return parseJson(out);
    }
    case "clasificar": {
      const act = b.actual && typeof b.actual === "object" ? b.actual : {};
      const op = b.opciones && typeof b.opciones === "object" ? b.opciones : {};
      const list = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 30) : []) as string[];
      const cP = list(op.cursosPrimaria), cS = list(op.cursosSecundaria), mP = list(op.materiasPrimaria), mS = list(op.materiasSecundaria);
      const out = await claude(
        `Clasifica lo que escribe un/a docente para guardarlo en el sitio adecuado de un repositorio. Ahora mismo está en: ámbito «${str(act.ambito, 20)}», etapa «${str(act.etapa, 20)}», curso «${str(act.curso, 40) || "sin indicar"}», materia «${str(act.materia, 80) || "sin indicar"}».

Texto: """${str(b.text, 3000)}"""

Ámbitos: diversidad (Atención a la Diversidad: inclusión, NEAE, adaptaciones, PDC, refuerzo), metodologia (Metodología: cómo se enseña, técnicas, proyectos, recursos), convivencia (Convivencia: clima, conflictos, normas, emociones, acoso, relaciones), evaluacion (Evaluación: instrumentos, criterios, calificación, retroalimentación).
Cursos de Primaria: ${cP.join(" | ")}
Cursos de Secundaria: ${cS.join(" | ")}
Materias de Primaria: ${mP.join(" | ")}
Materias o ámbitos de Secundaria: ${mS.join(" | ")}

Propón un cambio SOLO si el texto lo indica con claridad (por ejemplo, habla sobre todo de conflictos y está en Metodología, o menciona «mi grupo de 2.º de ESO» y está en Primaria). Si dudas, mantén lo actual. Para curso y materia, elige exactamente una opción de las listas de la etapa propuesta, o deja cadena vacía si el texto no lo dice.

Devuelve solo JSON: {"ambito": "clave", "etapa": "primaria|secundaria", "curso": "opción o vacío", "materia": "opción o vacío", "motivo": "una frase breve que explique la sugerencia, o vacío si no hay cambio"}`,
        { quick: true, maxTokens: 300 },
      );
      const r = parseJson(out);
      const etapa = r.etapa === "secundaria" ? "secundaria" : r.etapa === "primaria" ? "primaria" : "";
      return {
        ambito: AREAS[r.ambito] ? r.ambito : "",
        etapa,
        curso: (etapa === "secundaria" ? cS : cP).includes(r.curso) ? r.curso : "",
        materia: (etapa === "secundaria" ? mS : mP).includes(r.materia) ? r.materia : "",
        motivo: typeof r.motivo === "string" ? r.motivo.slice(0, 240) : "",
      };
    }
    case "caso_propio": {
      const out = await claude(
        `Un/a docente de ${ETAPA} quiere plantear a sus colegas una situación real de su aula o centro para recibir propuestas de gestión. Ordena y redacta mejor su exposición, en tercera persona, clara y breve, SIN añadir hechos que no haya contado. Anonimiza por completo: sustituye nombres de alumnado, familias o docentes por iniciales, y elimina el nombre del centro, la localidad o cualquier dato que permita identificar a alguien.

Su exposición: """${str(b.text, 3000)}"""

Ámbitos posibles: diversidad (Atención a la Diversidad), metodologia (Metodología), convivencia (Convivencia), evaluacion (Evaluación).

Devuelve solo JSON: {"titulo": "título breve y neutro", "situacion": "contexto y qué ocurre, 3-6 frases", "intentado": "lo que ya ha probado, si lo dice; si no, cadena vacía", "pregunta": "la pregunta concreta que plantea a sus colegas", "ambitos": ["uno o varios de los ámbitos posibles, del más al menos relacionado"], "aviso": "si has tenido que quitar o cambiar algún dato personal, dilo en una frase; si no, cadena vacía"}`,
        { maxTokens: 900 },
      );
      const r = parseJson(out);
      r.ambitos = (Array.isArray(r.ambitos) ? r.ambitos : []).filter((x: unknown) => typeof x === "string" && AREAS[x]).slice(0, 4);
      return r;
    }
    case "observacion": {
      const o = (b.obs && typeof b.obs === "object" ? b.obs : {}) as Record<string, unknown>;
      const out = await claude(
        `Ayuda a redactar el informe posterior de una observación entre iguales entre dos docentes (${A}). Es retroalimentación horizontal, de colega a colega, no una evaluación: cálida, concreta, basada SOLO en las evidencias registradas y sin juicios sobre la persona. Usa lenguaje inclusivo. No inventes nada que no aparezca en las notas.

Foco acordado antes de la observación: ${str(o.foco, 600) || "(no indicado)"}
Evidencias que se iban a recoger: ${str(o.evidencias, 600) || "(no indicado)"}
Notas tomadas durante la observación:
${str(o.notas, 4000) || "(sin notas)"}

Devuelve solo JSON: {"fortalezas":"2-3 fortalezas observadas, cada una ligada a una evidencia concreta, en viñetas con «- »","preguntas":"2 preguntas abiertas para la conversación posterior, en viñetas","propuestas":"1-2 propuestas de mejora concretas y realizables relacionadas con el foco, en viñetas","objetivo":"un objetivo de mejora breve y observable para el siguiente ciclo"}`,
        { maxTokens: 900 },
      );
      return parseJson(out);
    }
    case "ejemplos": {
      // Ideas y ejemplos para un campo concreto, adaptados al tipo de centro y a lo que ya ha escrito
      const CEN: Record<string, string> = { ei: "una escuela infantil (0-3 años)", ceip: "un colegio de Infantil y Primaria (CEIP)", ies: "un instituto de Educación Secundaria (IES: ESO, Bachillerato y FP)", eoe: "un Equipo de Orientación Educativa (EOE)" };
      const cen = CEN[str(b.centro, 10)] || CEN.ceip;
      const prev = (Array.isArray(b.ya) ? b.ya : []).filter((x: unknown) => typeof x === "string").slice(0, 8).map((x: string) => "- " + x.slice(0, 300)).join("\n");
      const out = await claude(
        `Un/a profesional de ${cen} está usando una plataforma de formación docente entre iguales y necesita ideas para rellenar este campo:
Campo: «${str(b.campo, 160)}»
Qué se espera en él: ${str(b.que, 400)}
${b.tema ? `Tema de lo que está contando: «${str(b.tema, 300)}»\n` : ""}${b.area ? `Ámbito: ${A}\n` : ""}${str(b.cargo, 120) ? `Función o cargo: ${str(b.cargo, 120)}\n` : ""}Ejemplos que ya ha visto (no los repitas):
${prev || "- ninguno"}

Escribe 3 ejemplos nuevos, verosímiles y variados, de lo que podría escribir en ese campo, en primera persona cuando proceda, propios de ${cen} y de su alumnado. Cada uno de 1 a 3 frases (máximo 45 palabras). Reglas: no inventes normativa ni estudios con datos concretos; sin nombres de personas ni de centros; lenguaje inclusivo (el alumnado, las familias); español de España; sin emojis. Son orientativos: la persona escribirá su propia experiencia real.

Devuelve solo JSON: {"ejemplos": ["…", "…", "…"]}`,
        { quick: true, maxTokens: 700 },
      );
      const j = parseJson(out);
      return { ejemplos: (Array.isArray(j.ejemplos) ? j.ejemplos : []).filter((x: unknown) => typeof x === "string").slice(0, 3).map((x: string) => redactPersonalData(x)) };
    }
    case "caso_ayuda": {
      const text = await claude(
        `Un/a docente de ${ETAPA} plantea esta situación a sus colegas (${A}):
${str(b.caso, 2500)}

Ofrece, como un compañero con experiencia, una propuesta de gestión en un máximo de 170 palabras: primeros pasos, con quién coordinarse en el centro y cómo comprobar si mejora. Usa viñetas con «- ». No inventes normativa ni datos, y si la situación pudiera requerir activar un protocolo del centro, indícalo con prudencia.`,
        { maxTokens: 700 },
      );
      return { text };
    }
    case "caso_retro": {
      const text = await claude(
        `Un/a docente de ${ETAPA} responde a este caso práctico de ${A}.

Caso: ${str(b.caso, 1500)}
Su respuesta: """${str(b.answer, 2500)}"""

Dale retroalimentación entre iguales en un máximo de 150 palabras: primero lo que tiene sentido de su decisión (concreto), después uno o dos aspectos que convendría considerar o anticipar, y termina con una pregunta que le haga pensar en cómo comprobaría si funciona. Puedes usar viñetas con «- ». No inventes normativa ni datos.`,
        { maxTokens: 600 },
      );
      return { text };
    }
    case "plan": {
      const text = await claude(
        `A partir de esta conversación con un/a docente de ${ETAPA} (${A}, modo ${b.mode === "share" ? "compartir su práctica" : "aprender de otros"}), elabora un plan de mejora personal breve. Usa exactamente estas secciones en negrita (**así**), cada una con 2-4 viñetas «- » concretas y realistas: **Fortalezas**, **Aspectos a mejorar**, **Próximos pasos (este trimestre)**, **Cómo saber si funciona** (indicadores observables). Basa todo en lo que dijo la persona docente; no inventes datos.

Conversación:
${transcript(b.messages, 40)}`,
        { maxTokens: 1200 },
      );
      return { text };
    }
    case "chat": {
      let ctx = "";
      const fun = typeof b.funcion === "string" && FUNCIONES[b.funcion] ? b.funcion : "";
      if (b.mode === "learn") {
        const st = ["secundaria", "infantil"].includes(b.etapa) ? b.etapa : "primaria";
        const fu = await followupCounts().catch(() => ({} as Record<string, any>));
        const KIND: Record<string, string> = { consejo: "Recomendación", experiencia: "Experiencia", buena_practica: "Buena Práctica Docente", maleta: "Maleta del cargo (traspaso)", caso: "Consulta a colegas, sin resolver" };
        let all: any[];
        if (fun) {
          // Conversación sobre una función: aportaciones de ese cargo en todos los ámbitos, primero las que más colegas dicen que les funcionaron
          all = (await storage.getExperiences()).filter((e: any) => e.fields?.funcion === fun && !e.fields?.circulo);
          all.sort((x: any, y: any) => (fu[y.id]?.funciono || 0) - (fu[x.id]?.funciono || 0));
        } else {
          all = (await storage.getExperiencesByArea(area(b.area))).filter((e: any) => !e.fields?.circulo);
        }
        const same = all.filter((e: any) => (e.stage || "primaria") === st);
        const exps = fun ? all : same.length ? same : all;
        ctx = exps
          .slice(0, 30)
          .map((e: any) => {
            const f = FUNCIONES[e.fields?.funcion];
            const n = fu[e.id];
            const tags = [KIND[e.kind] || "Experiencia",
              f ? `aportada por ${f.p} de otro centro` : "",
              TRAMOS[e.fields?.tramo] ? `tránsito ${TRAMOS[e.fields.tramo]}, ámbito ${AREAS[e.area] || e.area}` : "",
              n && n.funciono + n.parcial + n.no ? `${n.funciono} colegas dicen que les funcionó, ${n.parcial} a medias, ${n.no} que no` : "",
              e.authorId === "ejemplo" ? "ejemplo ilustrativo redactado por EDUCAbot, no es una aportación real" : "",
              (e.stage || "primaria") !== st ? "de " + (e.stage === "secundaria" ? "Secundaria" : e.stage === "infantil" ? "Infantil 0-3" : "Primaria") : ""].filter(Boolean).join(", ");
            return `- [${tags}] ${e.title}: ${e.content.replace(/\s+/g, " ").slice(0, 600)}`;
          })
          .join("\n");
      }
      const sel = b.selected && typeof b.selected === "object"
        ? `\nExperiencia elegida para conversar: ${str(b.selected.titulo, 300)}. ${str(b.selected.resumen, 2500)}`
        : "";
      const prompt = b.mode === "learn"
        ? `Modo «Aprender». ${fun ? `Función o cargo del centro: ${FUNCIONES[fun].n}` : `Área: ${A}`}${b.ciclo ? ", " + str(b.ciclo, 40) : ""}${b.materia ? ", " + str(b.materia, 80) : ""}.
${fun ? `Aportaciones de colegas que ejercen o han ejercido ${FUNCIONES[fun].n}` : "Repositorio de experiencias de colegas de esta área"}:
${ctx || "(vacío)"}${sel}

Instrucciones: responde al último mensaje de la persona docente en un máximo de 180 palabras. Apóyate primero en las experiencias del repositorio y cítalas por su título en negrita cuando las uses. Cada una lleva entre corchetes su nivel: respétalo al citarla. Una «Recomendación» es saber práctico de una o un colega sin evidencias recogidas («una persona del profesorado recomienda…»); si una experiencia es un ejemplo ilustrativo, preséntala como ejemplo y no como algo que hizo un o una docente; una «Buena Práctica Docente» ha sido revisada frente a los cuatro requisitos. No presentes una recomendación como algo comprobado. Cuando una aportación indique el cargo de quien la hizo, preséntala así, con lenguaje inclusivo: «${fun ? FUNCIONES[fun].p : "una persona que coordina un ciclo"} de otro centro resolvió algo parecido así…» (adapta el cargo al de cada aportación), y si hay colegas que dicen que les funcionó, menciónalo con su número; si son pocas, no lo presentes como algo probado. Si ninguna encaja, dilo con claridad («No hay experiencias del repositorio sobre esto; te doy mi retroalimentación») y ofrece orientaciones generales fundamentadas. Termina con una pregunta que le ayude a trasladarlo a su aula. Puedes usar viñetas con «- ».

Conversación:
${transcript(b.messages)}`
        : `La persona docente ya ha terminado de describir su práctica (${A}):
${fields(b.fields)}

Conversación reciente:
${transcript(b.messages, 6)}

Responde brevemente (máximo 120 palabras) a su último mensaje y recuérdale, si procede, que puede revisar la ficha y guardarla.`;
      return { text: await claude(prompt, { maxTokens: 700 }) };
    }
    default:
      throw Object.assign(new Error("Tarea desconocida"), { status: 400 });
  }
}

export const aiAvailable = () => Boolean(process.env.ANTHROPIC_API_KEY) && !aiPaused();

export function registerAiRoutes(app: Express) {
  app.get("/api/ai/status", (_req, res) => {
    res.json({ enabled: Boolean(process.env.ANTHROPIC_API_KEY), paused: aiPaused() });
  });

  app.post("/api/ai", async (req, res) => {
    if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "ai_disabled" });
    if (aiPaused()) return res.status(503).json({ error: "ai_unavailable" });
    if (!allowed(req)) return res.status(429).json({ error: "rate_limited" });
    const task = typeof req.body?.task === "string" ? req.body.task : "";
    try {
      res.json(await runTask(task, req.body || {}));
    } catch (err: any) {
      console.error("[ai]", task, err?.message);
      const status = err?.status === 400 ? 400 : err?.status === 503 ? 503 : err?.status === 429 || err?.status === 529 ? 429 : 502;
      res.status(status).json({ error: status === 429 ? "rate_limited" : status === 503 ? "ai_unavailable" : "ai_error" });
    }
  });
}
