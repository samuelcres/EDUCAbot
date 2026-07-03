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
type ConversationPhase = 'title' | 'description' | 'objectives' | 'methodology' | 'results' | 'criteria_followup' | 'done'

interface CollectedFields {
  title?: string
  description?: string
  objectives?: string
  methodology?: string
  results?: string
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
  pendingCriteria?: string[]       // criteria keys still to address
  criteriaAttempts?: Record<string, number>  // attempts per criterion key
}

// ─── Detección de criterios de Buena Práctica Docente ────────────────────────

const INNOVADORA_KW = [
  'nuevo','nueva','creativ','innovad','original','diseñé','diseñamos','desarrollé',
  'desarrollamos','primera vez','diferente','novedos','alternativa','propuesta',
  'creé','creamos','inventé','vanguardia','inédito','nunca antes','distinta',
  'nuevo enfoque','estrategia nueva','idea nueva','propio','propia','adaptado','adaptada',
]
const EFECTIVA_KW = [
  'resultado','resultados','mejoró','mejora','impacto','efectivo','efectiva',
  'logré','logramos','demostró','datos','porcentaje','%','indicador',
  'medición','aumentó','redujo','evidencia','calificacion','rendimiento',
  'notas','comprobé','verificamos','evaluamos','cuantificar','cuantificable',
  'se puede ver','se notó','apreciable','tangible','logro','notoria',
]
const SOSTENIBLE_KW = [
  'sigue','continúa','continúan','mantiene','mantenemos','rutina','habitual',
  'normal','permanente','incorporad','integrad','hoy en día','actualmente',
  'ya forma parte','cada','todos los días','siempre','trimestre','año','largo plazo',
  'duradera','duradero','repetimos','seguimos','incorporamos','no abandonamos',
]
const REPLICABLE_KW = [
  'otros','compañeros','compañeras','replicable','transferible','modelo',
  'compartir','documentad','pasos','protocolo','guía','adaptar','adaptable',
  'aplicar','cualquier','otros centros','otros docentes','generalizar',
  'fácilmente','sencillo','sencilla','instrucciones','recursos disponibles',
]

const CRITERIA_CONFIG: Record<string, {
  keywords: string[]
  firstAsk: string
  reAsk: string
}> = {
  innovadora: {
    keywords: INNOVADORA_KW,
    firstAsk: 'Para que tu práctica pueda considerarse una Buena Práctica Docente, es importante que tenga un carácter **innovador**: que aporte algo nuevo, diferente o creativo respecto a lo que ya se hacía.\n\n¿Puedes contarme qué tiene de nuevo o diferente tu práctica? ¿Qué la distingue de otras aproximaciones que ya existían?',
    reAsk: 'Entiendo, pero necesitaría que me describieras más concretamente qué elemento innovador o creativo aporta tu práctica. Por ejemplo: ¿usaste alguna metodología nueva, combinaste recursos de forma original o planteaste la actividad de una manera diferente a lo habitual?',
  },
  efectiva: {
    keywords: EFECTIVA_KW,
    firstAsk: 'Para que quede acreditado que la práctica fue **efectiva**, necesito que me cuentes los resultados de forma más concreta.\n\n¿Puedes indicarme si mejoró algo medible? Por ejemplo: ¿mejoraron las calificaciones, la participación o la motivación? ¿Tienes algún dato o evidencia del impacto real que tuvo?',
    reAsk: 'Es importante que la efectividad quede clara con datos o evidencias. ¿Hay algún indicador, porcentaje o cambio observable que demuestre que la práctica funcionó? (Por ejemplo: "El 80% del alumnado mejoró sus notas", "Observé que la participación aumentó notablemente", etc.)',
  },
  sostenible: {
    keywords: SOSTENIBLE_KW,
    firstAsk: 'Uno de los requisitos clave es que la práctica sea **sostenible**: que no haya sido algo puntual, sino que se haya incorporado al funcionamiento normal del aula o del centro.\n\n¿Puedes contarme si esta práctica sigue vigente? ¿Se repite de forma habitual o ya forma parte de tu rutina docente?',
    reAsk: '¿Puedes indicarme si esta práctica se ha institucionalizado, es decir, si forma parte del funcionamiento ordinario del aula o del centro, o si se ha repetido en cursos o trimestres posteriores?',
  },
  replicable: {
    keywords: REPLICABLE_KW,
    firstAsk: 'Para ser considerada Buena Práctica, tu experiencia debe ser **replicable**: útil para que otros docentes o centros puedan aplicarla en sus contextos.\n\n¿Crees que esta práctica podría aplicarse en otros lugares? ¿Está suficientemente documentada o explicada como para que otro/a docente pudiera llevarla a cabo?',
    reAsk: '¿Podrías describir si has compartido esta práctica con compañeros/as, si existen materiales o una guía que la documenten, o si hay algún paso a paso que facilite su transferencia a otros docentes o centros?',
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
    innovadora: 'Innovadora',
    efectiva: 'Efectiva',
    sostenible: 'Sostenible',
    replicable: 'Replicable',
  }
  return labels[key] ?? key
}

function criterionHint(key: string): string {
  const hints: Record<string, string> = {
    innovadora: 'Te recomiendo añadir más adelante algún detalle sobre qué hace diferente o novedosa tu práctica.',
    efectiva: 'Te recomiendo incluir, cuando puedas, datos o evidencias del impacto conseguido.',
    sostenible: 'Te recomiendo indicar en la descripción si la práctica se ha consolidado como parte habitual del aula.',
    replicable: 'Te recomiendo documentar los pasos o materiales para que otros docentes puedan replicarla.',
  }
  return hints[key] ?? ''
}

function buildSummaryMessage(fields: CollectedFields, results: string): string {
  return (
    `¡Fantástico! Tu práctica cumple todos los requisitos de Buena Práctica Docente.\n\n` +
    `Aquí tienes el resumen:\n\n` +
    `Título: ${fields.title}\n\n` +
    `Descripción: ${fields.description}\n\n` +
    `Objetivos: ${fields.objectives}\n\n` +
    `Metodología: ${fields.methodology}\n\n` +
    `Resultados: ${results}\n\n` +
    `Pulsa el botón "Guardar como experiencia" para añadirla al repositorio y compartirla con tus compañeros/as.`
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
      conversationPhase: isShare ? 'title' : undefined,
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
      welcomeMessage += '\n\nVamos a registrar tu práctica de forma estructurada para que sea más útil a tus compañeros/as. Te haré cinco preguntas breves.\n\n¿Cuál sería el título o nombre de la práctica que quieres compartir?'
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
    addMessage(message, false)

    if (state.choice === 'share') {
      const phase = state.conversationPhase

      if (phase === 'title') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'description',
          collectedFields: { ...prev.collectedFields, title: message },
        }))
        simulateBotResponse('Perfecto. Ahora, ¿puedes describir brevemente la práctica y explicar por qué decidiste llevarla a cabo? (Descripción y justificación)')

      } else if (phase === 'description') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'objectives',
          collectedFields: { ...prev.collectedFields, description: message },
        }))
        simulateBotResponse('Muy bien. ¿Cuáles eran los objetivos que pretendías conseguir con esta práctica?')

      } else if (phase === 'objectives') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'methodology',
          collectedFields: { ...prev.collectedFields, objectives: message },
        }))
        simulateBotResponse('Entendido. ¿Qué metodología o estrategias empleaste para llevarla a cabo?')

      } else if (phase === 'methodology') {
        setState(prev => ({
          ...prev,
          conversationPhase: 'results',
          collectedFields: { ...prev.collectedFields, methodology: message },
        }))
        simulateBotResponse('Excelente. Por último, ¿qué resultados obtuviste? ¿Qué aprendizajes se generaron o qué impacto tuvo en tu alumnado?')

      } else if (phase === 'results') {
        const updatedFields = { ...state.collectedFields, results: message }

        // Evaluate all 4 criteria with the full collected text
        const allText = [
          updatedFields.title, updatedFields.description,
          updatedFields.objectives, updatedFields.methodology, message,
        ].filter(Boolean).join(' ').toLowerCase()

        const unmet = getUnmetCriteria(allText)

        if (unmet.length === 0) {
          // All criteria met — go straight to done with summary
          setState(prev => ({
            ...prev,
            conversationPhase: 'done',
            collectedFields: updatedFields,
          }))
          simulateBotResponse(buildSummaryMessage(updatedFields, message))
        } else {
          // Enter criteria follow-up loop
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
            `¡Gracias! Ya tengo la información principal. Sin embargo, para que tu práctica pueda ser registrada como Buena Práctica Docente, necesito que queden claros algunos requisitos.\n\n${cfg.firstAsk}`
          )
        }

      } else if (phase === 'criteria_followup') {
        const pending = state.pendingCriteria ?? []
        const attempts = state.criteriaAttempts ?? {}
        const currentKey = pending[0]

        if (!currentKey) {
          // No more pending — done
          setState(prev => ({ ...prev, conversationPhase: 'done' }))
          simulateBotResponse('¡Perfecto! Ya tienes todo listo. Pulsa el botón "Guardar como experiencia" para añadirla al repositorio.')
          return
        }

        const cfg = CRITERIA_CONFIG[currentKey]

        // Append this response to the relevant existing field for re-evaluation
        const updatedFields = { ...state.collectedFields }
        const appendField = (currentKey === 'innovadora' || currentKey === 'sostenible')
          ? 'description'
          : currentKey === 'efectiva' ? 'results' : 'methodology'
        updatedFields[appendField as keyof CollectedFields] =
          ((updatedFields[appendField as keyof CollectedFields] ?? '') + ' ' + message).trim()

        const allText = Object.values(updatedFields).filter(Boolean).join(' ').toLowerCase()
        const nowMet = isCriterionMet(allText, cfg.keywords)
        const currentAttempts = (attempts[currentKey] ?? 0) + 1
        const maxAttempts = 2

        if (nowMet || currentAttempts >= maxAttempts) {
          // Move to next pending criterion
          const remainingPending = pending.slice(1)

          if (remainingPending.length === 0) {
            // All done
            setState(prev => ({
              ...prev,
              conversationPhase: 'done',
              collectedFields: updatedFields,
              pendingCriteria: [],
            }))
            simulateBotResponse(
              nowMet
                ? `¡Muy bien! Con esa información queda cubierto el requisito de ${criterionLabel(currentKey)}.\n\n¡Tu práctica ya cumple todos los requisitos de Buena Práctica Docente! Pulsa el botón "Guardar como experiencia" para añadirla al repositorio y compartirla con tus compañeros/as.`
                : `Anotado. ${criterionHint(currentKey)}\n\nVamos a continuar. Pulsa el botón "Guardar como experiencia" cuando estés listo/a.`
            )
          } else {
            // Move to next criterion
            const nextKey = remainingPending[0]
            const nextCfg = CRITERIA_CONFIG[nextKey]
            setState(prev => ({
              ...prev,
              collectedFields: updatedFields,
              pendingCriteria: remainingPending,
              criteriaAttempts: { ...attempts, [currentKey]: currentAttempts },
            }))
            const transitionMsg = nowMet
              ? `¡Perfecto! El criterio de ${criterionLabel(currentKey)} queda cubierto.\n\nPasemos al siguiente: ${nextCfg.firstAsk}`
              : `Entendido. ${criterionHint(currentKey)}\n\nPasemos al siguiente requisito: ${nextCfg.firstAsk}`
            simulateBotResponse(transitionMsg)
          }
        } else {
          // Same criterion, more detail needed
          setState(prev => ({
            ...prev,
            collectedFields: updatedFields,
            criteriaAttempts: { ...attempts, [currentKey]: currentAttempts },
          }))
          simulateBotResponse(cfg.reAsk)
        }

      } else {
        // Fase 'done' — conversación libre tras recoger todos los campos
        const freeResponses = [
          '¿Hay algún aspecto adicional que quieras añadir antes de guardar la experiencia?',
          '¿Te gustaría ajustar alguna de las respuestas antes de guardar?',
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

    // Construcción de datos de experiencia con metadatos pedagógicos
    const experienceData: InsertExperience = {
      title: structuredTitle.slice(0, 200),
      content: userMessages,
      area: state.areaData.area,
      grade: state.areaData.grade || null,
      subject: state.areaData.subject || null,
      authorId: null,
      description: cf.description || null,
      objectives: cf.objectives || null,
      methodology: cf.methodology || null,
      results: cf.results || null,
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
        <WelcomeScreen onStart={handleStart} />
      )}

      {/* PASO 2: Consentimiento GDPR - Cumplimiento ético para investigación académica */}
      {state.step === 'gdpr' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <GDPRConsent onAccept={handleGDPRAccept} onDecline={handleGDPRDecline} onBack={handleBackFromGDPR} />
        </div>
      )}

      {/* PASO 3: Selección de modalidad - Diferenciación metodológica clave */}
      {state.step === 'choice' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <ChoiceSelector onChoice={handleChoice} onBack={handleBackFromChoice} />
        </div>
      )}

      {/* PASO 4: Selección de área - Segmentación por dominio pedagógico */}
      {state.step === 'area' && state.choice && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <AreaSelector 
            mode={state.choice} 
            onSubmit={handleAreaSelection} 
            onBack={handleBack}
          />
        </div>
      )}

      {/* PASO 5: Lista de experiencias - Exploración del repositorio colectivo (solo APRENDER) */}
      {state.step === 'experiences' && state.choice && state.areaData && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <ExperienceList
            areaData={state.areaData}
            mode={state.choice}
            onBack={handleBackToArea}
            onStartChat={handleStartGeneralChat}
            onSelectExperience={handleSelectExperience}
          />
        </div>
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