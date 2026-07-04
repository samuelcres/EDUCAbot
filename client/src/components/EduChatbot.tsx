import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { WelcomeScreen } from './WelcomeScreen'
import { GDPRConsent } from './GDPRConsent'
import { ChoiceSelector } from './ChoiceSelector'
import { AreaSelector, type AreaSelectionData } from './AreaSelector'
import { ExperienceList } from './ExperienceList'
import { ChatInterface } from './ChatInterface'
import { ThemeToggle } from './ThemeToggle'
import { type Experience, type InsertExperience } from '@shared/schema'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'

/**
 * Pasos del flujo de investigación doctoral sobre intercambio pedagógico horizontal.
 * 
 * Este enum define la secuencia metodológica de la investigación:
 * - welcome: Punto de entrada para captar maestros participantes
 * - gdpr: Cumplimiento ético y consentimiento informado requerido para investigación académica
 * - choice: Diferenciación metodológica clave entre COMPARTIR (contribuir conocimiento) vs APRENDER (consumir conocimiento)
 * - area: Selección de área pedagógica específica para dirigir la investigación hacia dominios concretos
 * - experiences: Exploración del repositorio colectivo de experiencias de otros maestros (solo en modo APRENDER)
 * - chat: Conversación educativa donde se genera el intercambio pedagógico horizontal
 */
type ChatStep = 'welcome' | 'gdpr' | 'choice' | 'area' | 'experiences' | 'chat'

/**
 * Tipos de participación en la investigación sobre retroalimentación docente horizontal.
 * 
 * Esta distinción es fundamental para la metodología doctoral:
 * - 'share': Maestros que contribuyen al repositorio colectivo compartiendo sus experiencias pedagógicas
 * - 'learn': Maestros que acceden al conocimiento de sus pares para enriquecer su práctica docente
 */
type UserChoice = 'share' | 'learn'

/**
 * Estructura de mensaje para capturar interacciones educativas durante la investigación.
 * 
 * Cada mensaje representa un intercambio en el diálogo pedagógico horizontal:
 * @interface Message
 * @property {string} id - Identificador único para rastreo temporal de interacciones
 * @property {string} content - Contenido del intercambio educativo (experiencia, pregunta, reflexión)
 * @property {boolean} isBot - Diferencia entre aporte del maestro vs retroalimentación IA
 * @property {string} timestamp - Marca temporal crucial para análisis de patrones temporales de intercambio
 */
interface Message {
  id: string
  content: string
  isBot: boolean
  timestamp: string
}

/**
 * Estado del chatbot orchestrador del flujo de investigación doctoral.
 * 
 * Mantiene el contexto completo del proceso de intercambio pedagógico horizontal:
 * @interface ChatState
 * @property {ChatStep} step - Paso actual en la secuencia metodológica de investigación
 * @property {UserChoice} choice - Modalidad de participación (compartir vs aprender conocimiento pedagógico)
 * @property {AreaSelectionData} areaData - Área específica de investigación pedagógica (diversidad, metodología, convivencia, evaluación)
 * @property {Experience} selectedExperience - Experiencia seleccionada del repositorio colectivo para discusión profunda
 * @property {Message[]} messages - Array de mensajes que captura toda la conversación educativa para análisis posterior
 * @property {boolean} isTyping - Simulador de interacción natural para mejorar la experiencia de intercambio pedagógico
 */
// 8 fases de recogida (ficha modelo BPD) + seguimiento de criterios + done
type ConversationPhase =
  | 'titulo' | 'necesidad' | 'objetivos' | 'desarrollo'
  | 'recursos' | 'linea_base' | 'resultados' | 'sostenibilidad'
  | 'criteria_followup' | 'done'

interface CollectedFields {
  title?: string
  necesidad?: string
  objetivos?: string
  desarrollo?: string
  recursos?: string
  lineaBase?: string
  resultados?: string
  sostenibilidad?: string
}

interface ChatState {
  step: ChatStep
  choice?: UserChoice
  areaData?: AreaSelectionData
  selectedExperience?: Experience
  messages: Message[]
  isTyping: boolean
  conversationPhase?: ConversationPhase
  collectedFields?: CollectedFields
  pendingCriteria?: string[]
  criteriaAttempts?: Record<string, number>
}

// ─── Detección de criterios de Buena Práctica Docente ────────────────────────
// Guía de orientación BPD · Inspección Educativa de Andalucía 2015-2016

const INNOVADORA_KW = [
  // Novedad contextual
  'nuevo','nueva','creativ','innovad','original','diferente','novedos','distinto','distinta',
  'cambia','cambio','alternativa','nunca antes','primera vez',
  // Verbos de diseño/creación
  'diseñé','diseñamos','desarrollé','desarrollamos','creé','creamos',
  'implementé','implementamos','introduje','propuse','elaboré','elaboramos',
  // Fundamentación (novedad con base)
  'principio','evidencia','investigación','fundament','base teórica',
  // Mejora sobre lo anterior
  'a diferencia','respecto a lo que','mejor que','más que antes','mejora respecto',
  'antes se hacía','antes hacíamos','antes hacía',
]
const EFECTIVA_KW = [
  // Evidencia cuantitativa
  'resultado','resultados','datos','porcentaje','%','indicador','medición','cifra',
  // Comparación con línea base
  'antes era','ha pasado de','comparando','respecto al año anterior','antes de aplicar',
  'situación de partida','línea base','diagnóstico inicial','ha mejorado','mejor que antes',
  // Medición concreta
  'medimos','medí','se midió','comprobé','verificamos','evaluamos','se evaluó',
  // Impacto más allá de notas
  'motivación','participación','convivencia','actitud','proceso','competencia',
  'clima','relación','mejoró','mejora','impacto','logré','logramos','aumentó','redujo',
]
const SOSTENIBLE_KW = [
  // Continuidad temporal
  'sigue','continúa','continúan','mantiene','mantenemos','trimestre','año',
  'largo plazo','continuidad','rutina','habitual','cada curso','todos los años',
  // Institucionalización
  'plan de centro','proyecto educativo','programación','etcp','claustro',
  'equipo docente','incorporad','integrad','recogida en','integrada en','documento del centro',
  // Independencia de una persona
  'no depende','equipo','compartida','independient','siguiente curso','relevo',
  'si no estuviera','más allá de mí','recursos habituales',
]
const REPLICABLE_KW = [
  // Documentación
  'documentad','ficha','guía','instrucciones','protocolo','paso a paso',
  'descrit','explicad','manual','plantilla','registrad',
  // Transferibilidad
  'transferible','otros centros','otros docentes','compañeros','replicable',
  'adaptable','exportable','generalizar','cualquier centro','otra aula',
  // Descripción de contexto
  'núcleo','esencial','adaptar','contexto','condiciones','ajustar','modificar',
  'lo que depende','lo que es común',
]

const CRITERIA_CONFIG: Record<string, { keywords: string[]; firstAsk: string; reAsk: string }> = {
  innovadora: {
    keywords: INNOVADORA_KW,
    firstAsk: 'Para valorar el **carácter innovador** de tu práctica, necesito entender qué había antes.\n\n¿Qué se hacía ante esta misma necesidad y qué cambia exactamente con tu propuesta? ¿En qué se diferencia de lo que ya se hacía en tu centro?\n\nRecuerda: la novedad no tiene que ser revolucionaria, basta con que aporte algo nuevo para tu aula o tu centro, pero debe estar fundamentada en por qué funciona mejor.',
    reAsk: '¿En qué principios pedagógicos, evidencias o investigación educativa te apoyas para justificar que tu enfoque es mejor que lo anterior? Una práctica innovadora necesita tanto la novedad como el fundamento que explique por qué resuelve mejor el problema.',
  },
  efectiva: {
    keywords: EFECTIVA_KW,
    firstAsk: 'Para acreditar la **efectividad** necesito datos comparativos. ¿Los resultados que describes mejoran la situación de partida que me indicaste?\n\n¿Con qué indicadores concretos puedes demostrarlo? Recuerda: "resultado" no es solo nota, puede ser motivación, participación, convivencia, competencias, clima de aula…',
    reAsk: '¿Puedes concretar la mejora con algo medible? Por ejemplo: "antes el número de conflictos era X y ahora es Y", "la participación pasó de baja a que el 80% del alumnado interviene activamente". Sin una comparación concreta, la efectividad queda solo en impresiones subjetivas.',
  },
  sostenible: {
    keywords: SOSTENIBLE_KW,
    firstAsk: 'Para evaluar la **sostenibilidad** necesito saber: si el próximo curso no pudieras seguir tú, ¿la práctica continuaría?\n\n¿Está recogida en algún documento del centro (programaciones, plan de centro, ETCP) o depende solo de tu voluntad personal? Una práctica sostenible se incorpora al funcionamiento normal del centro.',
    reAsk: '¿Depende de recursos extraordinarios o de una financiación que podría terminar? ¿Cómo aseguras su continuidad y quién podría dar el relevo? Describe cómo esta práctica ha pasado de ser algo tuyo a formar parte del funcionamiento ordinario del equipo o del centro.',
  },
  replicable: {
    keywords: REPLICABLE_KW,
    firstAsk: 'Para que sea **replicable**, otro/a docente debe poder entenderla y adaptarla sin hablar contigo directamente.\n\n¿Está documentada de modo que alguien de otro centro pudiera implementarla? ¿Qué es el núcleo esencial (lo que no puede cambiar) y qué elementos dependen de tu contexto concreto (lo que habría que adaptar)?',
    reAsk: '¿Has descrito con claridad la secuencia de actuaciones, los recursos necesarios y los indicadores de éxito? ¿Señalas qué habría que ajustar en un centro con distinto barrio, alumnado o recursos? Sin esa documentación, el conocimiento no puede transferirse a otros contextos.',
  },
}

function countKeywordMatches(text: string, keywords: string[]): number {
  return keywords.filter(kw => text.includes(kw)).length
}

function isCriterionMet(text: string, keywords: string[]): boolean {
  return countKeywordMatches(text, keywords) >= 3
}

function isCriterionPartial(text: string, keywords: string[]): boolean {
  const n = countKeywordMatches(text, keywords)
  return n >= 1 && n < 3
}

function getUnmetCriteria(userText: string): string[] {
  return Object.entries(CRITERIA_CONFIG)
    .filter(([, cfg]) => !isCriterionMet(userText, cfg.keywords))
    .map(([key]) => key)
}

function criterionLabel(key: string): string {
  const labels: Record<string, string> = {
    innovadora: 'Innovadora', efectiva: 'Efectiva',
    sostenible: 'Sostenible', replicable: 'Replicable',
  }
  return labels[key] ?? key
}

function criterionHint(key: string): string {
  const hints: Record<string, string> = {
    innovadora: 'Conviene añadir con qué base pedagógica o evidencia fundamentas la novedad y por qué tu propuesta mejora lo que se venía haciendo.',
    efectiva: 'Conviene incluir indicadores concretos y datos comparativos antes/después. Sin esa comparación, la efectividad queda como impresión subjetiva.',
    sostenible: 'Conviene explicar cómo esta práctica está integrada en el funcionamiento ordinario del centro y qué ocurriría si tú no pudieras seguir aplicándola.',
    replicable: 'Conviene documentar los pasos esenciales y señalar qué habría que adaptar en otro contexto, para que otro/a docente pueda implementarla sin necesitar hablar contigo.',
  }
  return hints[key] ?? ''
}

function buildSummaryMessage(fields: CollectedFields): string {
  const parts: string[] = []
  if (fields.necesidad)     parts.push(`Necesidad detectada: ${fields.necesidad}`)
  if (fields.objetivos)     parts.push(`Objetivos: ${fields.objetivos}`)
  if (fields.desarrollo)    parts.push(`Desarrollo: ${fields.desarrollo}`)
  if (fields.recursos)      parts.push(`Recursos: ${fields.recursos}`)
  if (fields.lineaBase)     parts.push(`Situación de partida: ${fields.lineaBase}`)
  if (fields.resultados)    parts.push(`Resultados: ${fields.resultados}`)
  if (fields.sostenibilidad) parts.push(`Sostenibilidad: ${fields.sostenibilidad}`)

  return (
    `¡Excelente trabajo! Tu práctica reúne los cuatro requisitos de Buena Práctica Docente: innovadora, efectiva, sostenible y replicable.\n\n` +
    `Aquí tienes el resumen completo:\n\n` +
    `Título: ${fields.title}\n\n` +
    parts.join('\n\n') +
    `\n\nPulsa el botón "Guardar como experiencia" para añadirla al repositorio y compartirla con tus compañeros/as.`
  )
}

/**
 * Patrones de datos de carácter personal de alta confianza.
 *
 * PROTECCIÓN DE DATOS EN INVESTIGACIÓN:
 * Detectamos identificadores personales (DNI/NIE, correos, teléfonos). Son
 * patrones de alta confianza para evitar falsos positivos que frustren al
 * docente. NO detectamos nombres propios porque generaría demasiados falsos
 * positivos en texto pedagógico. La coincidencia usa el flag global para poder
 * redactar TODAS las apariciones, no solo la primera.
 */
const PERSONAL_DATA_PATTERNS: RegExp[] = [
  // Correo electrónico
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  // DNI español: 8 dígitos + letra
  /\b\d{8}\s?[A-Za-z]\b/g,
  // NIE español: X/Y/Z + 7 dígitos + letra
  /\b[XYZxyz]\s?\d{7}\s?[A-Za-z]\b/g,
  // Teléfono español: móvil/fijo de 9 dígitos (6/7/8/9) con separadores opcionales
  /(?:\+34|0034)?[\s.-]?[6789]\d{2}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}\b/g,
]

/**
 * Comprueba si el texto contiene datos de carácter personal.
 *
 * @param {string} text - Texto escrito por el participante
 * @returns {boolean} true si se detectan datos personales que no deben guardarse
 */
function containsPersonalData(text: string): boolean {
  // Reiniciamos lastIndex por seguridad al reutilizar regex con flag global
  return PERSONAL_DATA_PATTERNS.some((p) => {
    p.lastIndex = 0
    return p.test(text)
  })
}

/**
 * Sustituye los datos personales detectados por un marcador, de modo que el
 * texto que se muestra y se almacena NUNCA contenga la información sensible.
 *
 * @param {string} text - Texto original del participante
 * @returns {string} Texto con los datos personales redactados
 */
function redactPersonalData(text: string): string {
  return PERSONAL_DATA_PATTERNS.reduce(
    (acc, p) => acc.replace(p, '[dato personal omitido]'),
    text
  )
}

/**
 * EduChatbot - Componente principal orchestador del flujo de retroalimentación docente
 * para la investigación doctoral sobre intercambio pedagógico horizontal.
 * 
 * Este es el componente central que gestiona todo el flujo de intercambio pedagógico horizontal
 * entre maestros de primaria en 4 áreas específicas: Atención a la Diversidad, Metodología,
 * Convivencia y Evaluación.
 * 
 * CONTEXTO DE INVESTIGACIÓN:
 * Este componente implementa la metodología de investigación doctoral que estudia cómo los maestros
 * de primaria pueden beneficiarse del intercambio horizontal de experiencias pedagógicas mediado
 * por inteligencia artificial. La investigación busca evidenciar que el acceso al conocimiento
 * práctico de pares mejora las competencias docentes y fomenta la innovación educativa.
 * 
 * FLUJO METODOLÓGICO:
 * 1. Captación ética de participantes (GDPR compliance)
 * 2. Diferenciación de roles (contribuir vs consumir conocimiento)
 * 3. Selección de dominio pedagógico específico
 * 4. Intercambio educativo mediado por IA
 * 5. Almacenamiento en repositorio colectivo de conocimiento
 * 
 * @returns {JSX.Element} Interfaz completa del sistema de intercambio pedagógico horizontal
 */
export function EduChatbot() {
  // Estado principal que mantiene el contexto completo del flujo de investigación
  const [state, setState] = useState<ChatState>({
    step: 'welcome', // Inicio del proceso de captación de maestros participantes
    messages: [], // Array vacío para capturar conversaciones pedagógicas
    isTyping: false // Estado inicial sin actividad de bot para simular interacción natural
  })
  
  // Hook para notificaciones de usuario durante el proceso de investigación
  const { toast } = useToast()
  
  /**
   * Hook de guardado de experiencias pedagógicas en el repositorio colectivo.
   * 
   * PROPÓSITO EN LA INVESTIGACIÓN:
   * Este mutation transforma las conversaciones educativas en experiencias almacenables
   * que contribuyen al repositorio colectivo de conocimiento pedagógico. Es fundamental
   * para la metodología de investigación ya que permite que el conocimiento práctico
   * de un maestro se convierta en recurso disponible para la comunidad educativa.
   * 
   * PROCESO DE TRANSFORMACIÓN:
   * 1. Extrae mensajes del maestro de la conversación educativa
   * 2. Construye metadatos pedagógicos (área, grado, materia)
   * 3. Genera título descriptivo basado en contenido
   * 4. Almacena en base de datos para acceso de otros maestros
   * 
   * MANEJO DE ÉXITO:
   * - Notifica contribución exitosa al repositorio
   * - Reinicia flujo para nueva participación
   * - Invalida caché para actualizar lista de experiencias disponibles
   * 
   * MANEJO DE ERROR:
   * - Preserva conversación para no perder trabajo del maestro
   * - Notifica error de manera comprensible
   * - Mantiene posibilidad de reintento
   */
  const saveExperienceMutation = useMutation({
    mutationFn: async (experienceData: InsertExperience) => {
      // Envía experiencia pedagógica al repositorio colectivo
      const response = await apiRequest('POST', '/api/experiences', experienceData)
      return response.json()
    },
    onSuccess: () => {
      // Confirmación de contribución exitosa al repositorio de conocimiento pedagógico
      toast({
        title: 'Experiencia guardada',
        description: 'Tu experiencia ha sido guardada exitosamente y estará disponible para otros maestros.',
      })
      
      // Reinicia el flujo para permitir nueva participación en la investigación
      setState({
        step: 'welcome',
        messages: [],
        isTyping: false
      })
      
      // Invalida caché para mantener datos actualizados para otros maestros
      // Esto asegura que las nuevas experiencias estén disponibles inmediatamente
      queryClient.invalidateQueries({ queryKey: ['/api/experiences'] })
    },
    onError: (error) => {
      // Manejo de error en el contexto de investigación académica
      toast({
        title: 'Error al guardar',
        description: 'Hubo un problema al guardar tu experiencia. Por favor, inténtalo de nuevo.',
        variant: 'destructive',
      })
      console.error('Error saving experience:', error)
    }
  })

  /**
   * Función para capturar interacciones educativas durante el intercambio pedagógico.
   * 
   * IMPORTANCIA PARA LA INVESTIGACIÓN:
   * Cada mensaje representa un momento de intercambio educativo que será analizado
   * posteriormente para entender patrones de comunicación pedagógica horizontal.
   * Los timestamps permiten análisis temporal de las interacciones.
   * 
   * @param {string} content - Contenido del intercambio educativo (experiencia, reflexión, pregunta)
   * @param {boolean} isBot - Diferencia entre aporte del maestro vs retroalimentación de IA
   */
  const addMessage = (content: string, isBot: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(), // ID único para rastreo en análisis posterior
      content, // El intercambio educativo real
      isBot, // Clasifica el origen del mensaje para análisis de interacción
      // Timestamp en formato español para análisis temporal de interacciones
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    }
    
    // Añade el nuevo intercambio al historial de conversación educativa
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, newMessage]
    }))
  }

  /**
   * Simulación de retroalimentación AI para apoyo pedagógico.
   * 
   * CONTEXTO EDUCATIVO:
   * La IA actúa como facilitador del diálogo pedagógico, proporcionando preguntas
   * de reflexión y comentarios que estimulan el pensamiento crítico del maestro
   * sobre sus prácticas educativas. El delay simula procesamiento natural para
   * mejorar la experiencia de intercambio.
   * 
   * @param {string} content - Retroalimentación o pregunta pedagógica de la IA
   * @param {number} delay - Tiempo de simulación de "pensamiento" de la IA (default: 1500ms)
   */
  const simulateBotResponse = (content: string, delay = 1500) => {
    // Activa indicador visual de que la IA está "procesando" la información pedagógica
    setState(prev => ({ ...prev, isTyping: true }))
    
    // Simula tiempo de procesamiento para crear interacción más natural
    setTimeout(() => {
      setState(prev => ({ ...prev, isTyping: false }))
      addMessage(content, true) // Añade respuesta de IA al intercambio educativo
    }, delay)
  }

  /**
   * Inicia el proceso de investigación participativa.
   * 
   * METODOLOGÍA DE INVESTIGACIÓN:
   * Este es el punto de entrada al flujo de intercambio pedagógico horizontal.
   * Redirige al consentimiento GDPR como requisito ético para la participación
   * en investigación académica con maestros.
   */
  const handleStart = () => {
    setState(prev => ({ ...prev, step: 'gdpr' }))
  }

  /**
   * Maneja aceptación del consentimiento informado.
   * 
   * CUMPLIMIENTO ÉTICO PARA INVESTIGACIÓN ACADÉMICA:
   * El consentimiento GDPR es obligatorio para investigaciones que involucran
   * datos de maestros. Solo tras la aceptación se puede proceder con la
   * recolección de experiencias pedagógicas.
   */
  const handleGDPRAccept = () => {
    setState(prev => ({ ...prev, step: 'choice' }))
  }

  /**
   * Maneja rechazo del consentimiento informado.
   * 
   * RESPETO A LA AUTONOMÍA DEL PARTICIPANTE:
   * Si el maestro no acepta participar en la investigación, se respeta su
   * decisión y se retorna a la pantalla de bienvenida sin recopilar datos.
   */
  const handleGDPRDecline = () => {
    setState(prev => ({ ...prev, step: 'welcome' }))
    // En aplicación real, se podría redirigir a página alternativa
  }

  /**
   * Diferenciación metodológica clave entre COMPARTIR vs APRENDER.
   * 
   * METODOLOGÍA CLAVE DE LA INVESTIGACIÓN:
   * Esta función implementa la distinción fundamental de la investigación:
   * - COMPARTIR: Maestros que contribuyen conocimiento al repositorio colectivo
   * - APRENDER: Maestros que acceden al conocimiento de sus pares
   * 
   * Esta diferenciación permite estudiar ambos lados del intercambio pedagógico
   * horizontal: la contribución y el consumo de conocimiento educativo.
   * 
   * @param {UserChoice} choice - Modalidad de participación en la investigación
   */
  const handleChoice = (choice: UserChoice) => {
    setState(prev => ({ ...prev, choice, step: 'area' }))
  }

  /**
   * Selección de área pedagógica específica para investigación dirigida.
   * 
   * INVESTIGACIÓN DIRIGIDA POR DOMINIOS:
   * La selección de área específica (Diversidad, Metodología, Convivencia, Evaluación)
   * permite dirigir la investigación hacia dominios pedagógicos concretos, facilitando
   * el análisis posterior de patrones de intercambio por área temática.
   * 
   * FLUJO DIFERENCIADO:
   * - APRENDER: Muestra lista de experiencias existentes para exploración
   * - COMPARTIR: Va directamente a conversación para capturar nueva experiencia
   * 
   * @param {AreaSelectionData} areaData - Datos del área pedagógica seleccionada
   */
  const handleAreaSelection = (areaData: AreaSelectionData) => {
    // Si el maestro eligió APRENDER, mostrar repositorio de experiencias de pares
    if (state.choice === 'learn') {
      setState(prev => ({ ...prev, areaData, step: 'experiences' }))
    } else {
      // Si el maestro eligió COMPARTIR, ir directamente a conversación para contribuir
      setState(prev => ({ ...prev, areaData }))
      startChatSession(areaData)
    }
  }

  const startChatSession = (areaData: AreaSelectionData, experience?: Experience) => {
    const areaNames = {
      diversidad: 'Atención a la Diversidad',
      metodologia: 'Metodología',
      convivencia: 'Convivencia',
      evaluacion: 'Evaluación'
    }

    const isShare = state.choice === 'share'

    setState(prev => ({ 
      ...prev, 
      step: 'chat',
      messages: [],
      selectedExperience: experience,
      conversationPhase: isShare ? 'titulo' : undefined,
      collectedFields: isShare ? {} : undefined,
    }))

    let welcomeMessage = `¡Perfecto! Has elegido ${isShare ? 'compartir' : 'aprender sobre'} experiencias en ${areaNames[areaData.area as keyof typeof areaNames]}.`
    
    if (areaData.grade) {
      welcomeMessage += ` Para ${areaData.grade}º de primaria.`
    }
    if (areaData.subject) {
      welcomeMessage += ` En el área de ${areaData.subject}.`
    }

    if (isShare) {
      welcomeMessage += '\n\nVamos a acompañarte para que tu experiencia reúna las condiciones de una Buena Práctica Docente: **innovadora, efectiva, sostenible y replicable**. Te haré ocho preguntas breves, una a una.\n\nEmpecemos: ¿cómo llamarías a esta práctica? ¿Cuál sería su título?'
    } else if (experience) {
      welcomeMessage += `\n\nVas a discutir sobre: "${experience.title}"\n\n${experience.content}\n\n¿Qué aspectos de esta experiencia te gustaría profundizar o qué preguntas tienes al respecto?`
    } else {
      welcomeMessage += '\n\n¿Qué aspectos específicos te gustaría conocer o qué tipo de experiencias estás buscando?'
    }

    setTimeout(() => {
      addMessage(welcomeMessage, true)
    }, 500)
  }

  /**
   * Acceso de maestros al conocimiento de sus pares.
   * 
   * INTERCAMBIO PEDAGÓGICO HORIZONTAL:
   * Permite que un maestro acceda a una experiencia específica compartida
   * por un colega, iniciando una conversación dirigida sobre esa práctica
   * educativa concreta. Esto facilita el aprendizaje entre pares.
   * 
   * @param {Experience} experience - Experiencia pedagógica seleccionada del repositorio
   */
  const handleSelectExperience = (experience: Experience) => {
    if (state.areaData) {
      startChatSession(state.areaData, experience)
    }
  }

  /**
   * Inicio de conversación general sobre área pedagógica.
   * 
   * EXPLORACIÓN ABIERTA:
   * Permite conversación exploratoria sobre el área pedagógica sin
   * experiencia específica, útil para maestros que buscan orientación
   * general o tienen preguntas abiertas.
   */
  const handleStartGeneralChat = () => {
    if (state.areaData) {
      startChatSession(state.areaData)
    }
  }

  /**
   * Retorno a selección de área pedagógica.
   * 
   * FLEXIBILIDAD DE EXPLORACIÓN:
   * Permite cambiar de área pedagógica si el maestro desea explorar
   * un dominio diferente del conocimiento educativo.
   */
  const handleBackToArea = () => {
    setState(prev => ({ ...prev, step: 'area' }))
  }

  const handleSendMessage = (message: string) => {
    // ── Protección de datos personales ────────────────────────────────────────
    // Si el mensaje contiene datos de carácter personal (DNI/NIE, correo,
    // teléfono), lo REDACTAMOS antes de guardarlo en cualquier sitio (historial,
    // experiencia guardada o exportación), avisamos de que no se guardará y
    // pedimos al docente que lo reescriba de forma anónima. No avanzamos de fase.
    if (containsPersonalData(message)) {
      addMessage(redactPersonalData(message), false)
      simulateBotResponse(
        'He detectado lo que parecen datos de carácter personal (por ejemplo, un DNI, un correo electrónico o un teléfono). Por protección de datos, esa información no se guardará: la he ocultado en tu mensaje. Por favor, vuelve a escribir tu respuesta de forma anónima, sin datos personales de alumnos, docentes ni del centro.'
      )
      return
    }

    addMessage(message, false)

    if (state.choice === 'share') {
      const phase = state.conversationPhase

      // ── Fase 1: Título ──────────────────────────────────────────────────────
      if (phase === 'titulo') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'necesidad',
          collectedFields: { ...prev.collectedFields, title: message },
        }))
        simulateBotResponse(
          'Gracias. Para entender el origen de tu práctica, cuéntame: ¿qué necesidad detectaste en tu alumnado o en tu centro que te llevó a desarrollarla? ¿Cuál era el problema concreto que querías resolver?'
        )

      // ── Fase 2: Necesidad detectada ────────────────────────────────────────
      } else if (phase === 'necesidad') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'objetivos',
          collectedFields: { ...prev.collectedFields, necesidad: message },
        }))
        simulateBotResponse(
          '¿Qué objetivos concretos y realistas te planteaste? ¿Qué querías lograr exactamente con esta práctica?'
        )

      // ── Fase 3: Objetivos ──────────────────────────────────────────────────
      } else if (phase === 'objetivos') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'desarrollo',
          collectedFields: { ...prev.collectedFields, objetivos: message },
        }))
        simulateBotResponse(
          'Describe qué se hace exactamente en el aula: ¿cuál es la secuencia de actuaciones? Cuéntame paso a paso cómo se desarrolla la práctica.'
        )

      // ── Fase 4: Desarrollo (secuencia de actuaciones) ─────────────────────
      } else if (phase === 'desarrollo') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'recursos',
          collectedFields: { ...prev.collectedFields, desarrollo: message },
        }))
        simulateBotResponse(
          '¿Qué recursos materiales y humanos necesitas para llevarla a cabo? ¿Son los habituales del centro o requieres algo especial o extraordinario?'
        )

      // ── Fase 5: Recursos ───────────────────────────────────────────────────
      } else if (phase === 'recursos') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'linea_base',
          collectedFields: { ...prev.collectedFields, recursos: message },
        }))
        simulateBotResponse(
          'Antes de hablar de resultados, es importante conocer el punto de partida. ¿Cuál era la situación de tu alumnado antes de aplicar esta práctica? ¿Cómo la observaste o mediste?'
        )

      // ── Fase 6: Línea base (situación de partida) ──────────────────────────
      } else if (phase === 'linea_base') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'resultados',
          collectedFields: { ...prev.collectedFields, lineaBase: message },
        }))
        simulateBotResponse(
          '¿Qué resultados has obtenido? Puedes hablar de calificaciones, pero también de motivación, participación, convivencia o cualquier cambio observable. ¿Puedes comparar con la situación inicial que me describiste?'
        )

      // ── Fase 7: Resultados ─────────────────────────────────────────────────
      } else if (phase === 'resultados') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'sostenibilidad',
          collectedFields: { ...prev.collectedFields, resultados: message },
        }))
        simulateBotResponse(
          'Por último: ¿cómo garantizas que esta práctica continúe el próximo curso? ¿Depende solo de ti, o está compartida con el equipo docente? ¿Está recogida en algún documento del centro (programaciones, plan de centro, ETCP)?'
        )

      // ── Fase 8: Sostenibilidad → diagnóstico de los 4 requisitos BPD ───────
      } else if (phase === 'sostenibilidad') {
        const updatedFields = { ...state.collectedFields, sostenibilidad: message }

        // Evalúa los 4 criterios con todo el texto recogido
        const allText = Object.values(updatedFields).filter(Boolean).join(' ').toLowerCase()
        const unmet = getUnmetCriteria(allText)

        if (unmet.length === 0) {
          setState(prev => ({
            ...prev,
            conversationPhase: 'done',
            collectedFields: updatedFields,
          }))
          simulateBotResponse(buildSummaryMessage(updatedFields))
        } else {
          const firstCriterion = unmet[0]
          const cfg = CRITERIA_CONFIG[firstCriterion]
          setState(prev => ({
            ...prev,
            conversationPhase: 'criteria_followup',
            collectedFields: updatedFields,
            pendingCriteria: unmet,
            criteriaAttempts: {},
          }))
          simulateBotResponse(
            `¡Gracias! Ya tengo toda la información. Antes de cerrar el registro, quiero ayudarte a reforzar algunos requisitos de las Buenas Prácticas Docentes.\n\n${cfg.firstAsk}`
          )
        }

      // ── Seguimiento de criterios ────────────────────────────────────────────
      } else if (phase === 'criteria_followup') {
        const pending = state.pendingCriteria ?? []
        const attempts = state.criteriaAttempts ?? {}
        const currentKey = pending[0]

        if (!currentKey) {
          setState(prev => ({ ...prev, conversationPhase: 'done' }))
          simulateBotResponse('¡Perfecto! Ya tienes todo listo. Pulsa el botón "Guardar como experiencia" para añadirla al repositorio.')
          return
        }

        const cfg = CRITERIA_CONFIG[currentKey]

        // Añade la respuesta al campo más relevante para re-evaluar
        const updatedFields = { ...state.collectedFields }
        const appendField: keyof CollectedFields =
          currentKey === 'efectiva' ? 'resultados'
          : currentKey === 'sostenible' ? 'sostenibilidad'
          : 'desarrollo' // innovadora + replicable → desarrollo

        updatedFields[appendField] =
          ((updatedFields[appendField] ?? '') + ' ' + message).trim()

        const allText = Object.values(updatedFields).filter(Boolean).join(' ').toLowerCase()
        const nowMet = isCriterionMet(allText, cfg.keywords)
        const currentAttempts = (attempts[currentKey] ?? 0) + 1
        const maxAttempts = 2

        if (nowMet || currentAttempts >= maxAttempts) {
          const remainingPending = pending.slice(1)

          if (remainingPending.length === 0) {
            setState(prev => ({
              ...prev,
              conversationPhase: 'done',
              collectedFields: updatedFields,
              pendingCriteria: [],
            }))
            simulateBotResponse(
              nowMet
                ? `¡Muy bien! Con esa información queda cubierto el requisito de ${criterionLabel(currentKey)}.\n\n¡Tu práctica está lista para registrarse como Buena Práctica Docente! Pulsa el botón "Guardar como experiencia" para compartirla con tus compañeros/as.`
                : `Anotado. ${criterionHint(currentKey)}\n\nPuedes guardar la experiencia ahora. Te recomiendo añadir ese detalle más adelante para fortalecer aún más tu práctica.`
            )
          } else {
            const nextKey = remainingPending[0]
            const nextCfg = CRITERIA_CONFIG[nextKey]
            setState(prev => ({
              ...prev,
              collectedFields: updatedFields,
              pendingCriteria: remainingPending,
              criteriaAttempts: { ...attempts, [currentKey]: currentAttempts },
            }))
            simulateBotResponse(
              nowMet
                ? `¡Perfecto! El requisito de ${criterionLabel(currentKey)} queda bien cubierto.\n\nPasemos al siguiente: ${nextCfg.firstAsk}`
                : `Anotado. ${criterionHint(currentKey)}\n\nPasemos al siguiente requisito: ${nextCfg.firstAsk}`
            )
          }
        } else {
          setState(prev => ({
            ...prev,
            collectedFields: updatedFields,
            criteriaAttempts: { ...attempts, [currentKey]: currentAttempts },
          }))
          simulateBotResponse(cfg.reAsk)
        }

      } else {
        // Fase 'done' — conversación libre
        const freeResponses = [
          '¿Hay algún aspecto adicional que quieras añadir antes de guardar la experiencia?',
          '¿Te gustaría ajustar o completar alguna de las respuestas?',
          'Puedes guardar la experiencia cuando quieras pulsando el botón de arriba.',
        ]
        simulateBotResponse(freeResponses[Math.floor(Math.random() * freeResponses.length)])
      }

    } else {
      // Modo aprender — respuestas libres para reflexión pedagógica
      const responses = [
        'Esa es una perspectiva muy interesante. ¿Podrías profundizar un poco más en esa idea?',
        'Gracias por compartir esa reflexión. ¿Cómo crees que podrías aplicarlo en tu aula?',
        'Me parece una observación muy valiosa. ¿Qué aspectos te gustaría explorar más?',
        'Excelente punto. ¿Cómo crees que esto podría adaptarse a tu contexto educativo concreto?',
        'Muy interesante. ¿Qué recursos o apoyos necesitarías para implementar algo similar?',
      ]
      simulateBotResponse(responses[Math.floor(Math.random() * responses.length)])
    }
  }

  const handleRestart = () => {
    setState({
      step: 'welcome',
      messages: [],
      isTyping: false
    })
  }

  /**
   * Exporta la práctica en curso como un fichero JSON reanudable.
   *
   * PROPÓSITO:
   * Permite al maestro descargar el estado completo de su conversación
   * (mensajes, área, modalidad, fase y campos recogidos) para poder retomar
   * la edición más tarde subiendo de nuevo el fichero. A diferencia de una
   * simple transcripción, este formato conserva todo el contexto necesario
   * para seguir editando y acabar de compartir la práctica.
   */
  const handleExportSession = () => {
    const session = {
      app: 'EDUCAbot',
      type: 'practica',
      version: 1,
      savedAt: new Date().toISOString(),
      choice: state.choice,
      areaData: state.areaData,
      selectedExperience: state.selectedExperience,
      messages: state.messages,
      conversationPhase: state.conversationPhase,
      collectedFields: state.collectedFields,
      pendingCriteria: state.pendingCriteria,
      criteriaAttempts: state.criteriaAttempts,
    }

    const blob = new Blob([JSON.stringify(session, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url

    const rawTitle = state.collectedFields?.title ?? ''
    const slug = rawTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
    const titlePart = slug ? `-${slug}` : ''

    a.download = `educabot-practica${titlePart}-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    toast({
      title: 'Práctica descargada',
      description: 'Guarda este archivo para retomar tu práctica más adelante subiéndolo de nuevo.',
    })
  }

  /**
   * Restaura una práctica guardada a partir de un fichero JSON descargado
   * previamente, y sitúa al maestro directamente en la conversación para
   * que pueda seguir editándola y acabar de compartirla.
   *
   * @param {File} file - Fichero JSON de práctica de EDUCAbot
   */
  const handleImportSession = (file: File) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)

        // Validación básica de procedencia del archivo
        if (!data || data.app !== 'EDUCAbot' || !Array.isArray(data.messages)) {
          throw new Error('Formato de archivo no válido')
        }

        // El modo (compartir/aprender) debe ser válido para no romper la navegación
        const choice: UserChoice | null =
          data.choice === 'share' || data.choice === 'learn' ? data.choice : null
        if (!choice) {
          throw new Error('El archivo no indica un modo de práctica válido')
        }

        // Saneamos los mensajes para evitar fallos de renderizado
        const messages: Message[] = data.messages
          .filter(
            (m: any) =>
              m && typeof m.content === 'string' && typeof m.isBot === 'boolean'
          )
          .map((m: any) => ({
            id: typeof m.id === 'string' ? m.id : crypto.randomUUID(),
            // Redactamos también al importar: un archivo antiguo o manipulado
            // no debe poder reintroducir datos personales en el historial.
            content: m.isBot === true ? m.content : redactPersonalData(m.content),
            isBot: m.isBot,
            timestamp:
              typeof m.timestamp === 'string'
                ? m.timestamp
                : new Date().toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
          }))

        if (messages.length === 0) {
          throw new Error('El archivo no contiene una conversación válida')
        }

        // Invariante de flujo: para continuar en el chat se necesita el área elegida
        const areaData: AreaSelectionData | undefined =
          data.areaData && typeof data.areaData === 'object' && data.areaData.area
            ? data.areaData
            : undefined
        if (!areaData) {
          throw new Error('El archivo no contiene el área de la práctica')
        }

        const validPhases: ConversationPhase[] = [
          'titulo', 'necesidad', 'objetivos', 'desarrollo',
          'recursos', 'linea_base', 'resultados', 'sostenibilidad',
          'criteria_followup', 'done',
        ]
        const conversationPhase: ConversationPhase | undefined =
          validPhases.includes(data.conversationPhase)
            ? data.conversationPhase
            : undefined

        setState({
          step: 'chat',
          choice,
          areaData,
          selectedExperience:
            data.selectedExperience && typeof data.selectedExperience === 'object'
              ? data.selectedExperience
              : null,
          messages,
          isTyping: false,
          conversationPhase,
          collectedFields:
            data.collectedFields && typeof data.collectedFields === 'object'
              ? Object.fromEntries(
                  Object.entries(data.collectedFields).map(([k, v]) => [
                    k,
                    typeof v === 'string' ? redactPersonalData(v) : v,
                  ])
                )
              : {},
          pendingCriteria: Array.isArray(data.pendingCriteria)
            ? data.pendingCriteria
            : [],
          criteriaAttempts:
            typeof data.criteriaAttempts === 'number' ? data.criteriaAttempts : 0,
        })

        toast({
          title: 'Práctica cargada',
          description: 'Puedes continuar editándola donde la dejaste.',
        })
      } catch (err) {
        toast({
          title: 'No se pudo cargar el archivo',
          description: 'Asegúrate de subir un archivo de práctica de EDUCAbot válido (.json).',
          variant: 'destructive',
        })
        console.error('Error importing session:', err)
      }
    }

    reader.onerror = () => {
      toast({
        title: 'No se pudo leer el archivo',
        description: 'Inténtalo de nuevo con un archivo de práctica válido.',
        variant: 'destructive',
      })
    }

    reader.readAsText(file)
  }

  /**
   * Navegación flexible para comodidad de los maestros participantes.
   * 
   * USABILIDAD EN INVESTIGACIÓN:
   * Permite a los maestros navegar libremente por el flujo, reduciendo
   * la fricción en la participación y mejorando la experiencia de usuario
   * en el contexto de investigación académica.
   */
  const handleBack = () => {
    setState(prev => ({ ...prev, step: 'choice' }))
  }

  /**
   * Retorno desde consentimiento GDPR a pantalla de bienvenida.
   * 
   * FLEXIBILIDAD ÉTICA:
   * Permite al maestro reconsiderar su participación sin presión.
   */
  const handleBackFromGDPR = () => {
    setState(prev => ({ ...prev, step: 'welcome' }))
  }

  /**
   * Retorno desde selección de modalidad a consentimiento GDPR.
   * 
   * NAVEGACIÓN COHERENTE:
   * Mantiene el flujo lógico de la investigación permitiendo revisión
   * de decisiones previas.
   */
  const handleBackFromChoice = () => {
    setState(prev => ({ ...prev, step: 'gdpr' }))
  }

  /**
   * Navegación inteligente desde chat basada en modalidad de participación.
   * 
   * CONTEXTO PRESERVADO:
   * - APRENDER: Retorna a lista de experiencias para continuar exploración
   * - COMPARTIR: Retorna a selección de área para cambiar contexto pedagógico
   */
  const handleBackFromChat = () => {
    // Determina paso anterior basado en la modalidad de participación
    const previousStep = state.choice === 'learn' ? 'experiences' : 'area'
    setState(prev => ({ ...prev, step: previousStep }))
  }

  /**
   * Transformación de conversación educativa en experiencia almacenable.
   * 
   * CONTRIBUCIÓN AL REPOSITORIO COLECTIVO:
   * Esta función representa el momento clave donde el conocimiento pedagógico
   * de un maestro se transforma en recurso disponible para la comunidad educativa.
   * Es el punto culminante del proceso de contribución en la investigación.
   * 
   * PROCESO DE TRANSFORMACIÓN:
   * 1. Valida que existe contenido suficiente para crear experiencia
   * 2. Extrae solo mensajes del maestro (excluye respuestas de IA)
   * 3. Construye metadatos pedagógicos (área, grado, materia)
   * 4. Genera título descriptivo automáticamente
   * 5. Almacena en repositorio para acceso de otros maestros
   * 
   * CALIDAD DE DATOS:
   * Asegura que solo experiencias con contenido sustancial se almacenen,
   * manteniendo la calidad del repositorio colectivo de conocimiento.
   */
  const handleFinishExperience = () => {
    // Previene envíos múltiples durante el proceso de guardado
    if (saveExperienceMutation.isPending) return;
    
    // Validación de contenido mínimo para crear experiencia válida
    if (!state.areaData || !state.messages.length) {
      toast({
        title: 'No hay contenido suficiente',
        description: 'Necesitas tener una conversación antes de guardar la experiencia.',
        variant: 'destructive',
      })
      return
    }

    // Extrae solo mensajes del maestro (no respuestas de IA) para la experiencia
    // Esto asegura que el contenido almacenado sea conocimiento pedagógico auténtico
    const userMessages = state.messages
      .filter(message => !message.isBot)
      .map(message => message.content)
      .join('\n\n')

    // Validación adicional de contenido de usuario
    if (!userMessages.trim()) {
      toast({
        title: 'No hay contenido del usuario',
        description: 'No se encontró contenido de usuario para guardar.',
        variant: 'destructive',
      })
      return
    }

    // Mapeo de áreas pedagógicas para título descriptivo
    const areaNames = {
      diversidad: 'Atención a la Diversidad',
      metodologia: 'Metodología', 
      convivencia: 'Convivencia',
      evaluacion: 'Evaluación'
    }

    // Generación automática de título basado en área y contenido
    const areaName = areaNames[state.areaData.area as keyof typeof areaNames] || state.areaData.area
    const firstWords = userMessages.split(' ').slice(0, 8).join(' ')
    const title = firstWords.length > 30 
      ? `Experiencia en ${areaName}: ${firstWords}...`
      : `Experiencia en ${areaName}: ${firstWords}`

    // Usa campos estructurados si los hay, si no construye desde mensajes libres
    const cf = state.collectedFields || {}
    const structuredTitle = cf.title || title

    // Construye metodología combinando desarrollo + recursos
    const methodologyParts = [
      cf.desarrollo,
      cf.recursos ? `Recursos: ${cf.recursos}` : null,
    ].filter(Boolean)

    // Construye resultados combinando línea base + resultados + sostenibilidad
    const resultsParts = [
      cf.lineaBase ? `Situación de partida: ${cf.lineaBase}` : null,
      cf.resultados,
      cf.sostenibilidad ? `Sostenibilidad: ${cf.sostenibilidad}` : null,
    ].filter(Boolean)

    // Construcción de datos de experiencia con metadatos pedagógicos
    const experienceData: InsertExperience = {
      title: structuredTitle.slice(0, 200),
      content: userMessages,
      area: state.areaData.area,
      grade: state.areaData.grade || null,
      subject: state.areaData.subject || null,
      authorId: null,
      description: cf.necesidad || null,
      objectives: cf.objetivos || null,
      methodology: methodologyParts.join('\n') || null,
      results: resultsParts.join('\n\n') || null,
    }

    // Envía experiencia al repositorio colectivo
    saveExperienceMutation.mutate(experienceData)
  }

  /**
   * Render condicional basado en el flujo de investigación doctoral.
   * 
   * METODOLOGÍA DE INVESTIGACIÓN IMPLEMENTADA:
   * Cada paso del flujo contribuye específicamente a la metodología de investigación
   * sobre intercambio pedagógico horizontal:
   * 
   * 1. WELCOME: Captación inicial de maestros participantes
   * 2. GDPR: Cumplimiento ético obligatorio para investigación académica
   * 3. CHOICE: Diferenciación metodológica clave (contribuir vs consumir conocimiento)
   * 4. AREA: Segmentación por dominio pedagógico para análisis dirigido
   * 5. EXPERIENCES: Exploración del repositorio colectivo (solo modalidad APRENDER)
   * 6. CHAT: Intercambio pedagógico horizontal mediado por IA
   * 
   * La navegación secuencial asegura que se capture toda la información necesaria
   * para el análisis posterior de patrones de intercambio educativo.
   */
  return (
    <div className="min-h-screen bg-background">
      {/* Toggle de tema - Siempre visible para accesibilidad */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      {/* Contenido principal basado en paso actual del flujo de investigación */}
      
      {/* PASO 1: Pantalla de bienvenida - Captación de maestros participantes */}
      {state.step === 'welcome' && (
        <WelcomeScreen onStart={handleStart} onImportSession={handleImportSession} />
      )}

      {/* PASO 2: Consentimiento GDPR - Cumplimiento ético para investigación académica */}
      {state.step === 'gdpr' && (
        <GDPRConsent onAccept={handleGDPRAccept} onDecline={handleGDPRDecline} onBack={handleBackFromGDPR} />
      )}

      {/* PASO 3: Selección de modalidad - Diferenciación metodológica clave */}
      {state.step === 'choice' && (
        <ChoiceSelector onChoice={handleChoice} onBack={handleBackFromChoice} />
      )}

      {/* PASO 4: Selección de área - Segmentación por dominio pedagógico */}
      {state.step === 'area' && state.choice && (
        <AreaSelector 
          mode={state.choice} 
          onSubmit={handleAreaSelection} 
          onBack={handleBack}
        />
      )}

      {/* PASO 5: Lista de experiencias - Exploración del repositorio colectivo (solo APRENDER) */}
      {state.step === 'experiences' && state.choice && state.areaData && (
        <ExperienceList
          areaData={state.areaData}
          mode={state.choice}
          onBack={handleBackToArea}
          onStartChat={handleStartGeneralChat}
          onSelectExperience={handleSelectExperience}
        />
      )}

      {/* PASO 6: Interfaz de chat - Intercambio pedagógico horizontal mediado por IA */}
      {state.step === 'chat' && (
        <div className="h-screen flex flex-col">
          <ChatInterface
            messages={state.messages}
            onSendMessage={handleSendMessage}
            onRestart={handleRestart}
            onBack={handleBackFromChat}
            onFinishExperience={state.choice === 'share' ? handleFinishExperience : undefined}
            onExportSession={handleExportSession}
            isTyping={state.isTyping}
            disabled={saveExperienceMutation.isPending}
            isSaving={saveExperienceMutation.isPending}
            area={state.areaData?.area}
            mode={state.choice}
            conversationPhase={state.conversationPhase}
          />
        </div>
      )}
    </div>
  )
}