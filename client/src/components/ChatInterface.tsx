import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ChatMessage } from './ChatMessage'
import { TypingIndicator } from './TypingIndicator'
import { Send, RotateCcw, ArrowLeft, Save, Download, Lightbulb, Zap, Sparkles, TrendingUp, Repeat2, Leaf, CheckCircle2, Circle, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'

// ─── Detección de criterios de Buena Práctica Docente ────────────────────────

type CriterionStatus = 'no' | 'parcial' | 'si'

const INNOVADORA_KW = [
  'nuevo','nueva','creativ','innovad','original','diferente','novedos','distinto','distinta',
  'cambia','cambio','alternativa','nunca antes','primera vez',
  'diseñé','diseñamos','desarrollé','desarrollamos','creé','creamos',
  'implementé','implementamos','introduje','propuse','elaboré','elaboramos',
  'principio','evidencia','investigación','fundament','base teórica',
  'a diferencia','respecto a lo que','mejor que','más que antes','mejora respecto',
  'antes se hacía','antes hacíamos','antes hacía',
]
const EFECTIVA_KW = [
  'resultado','resultados','datos','porcentaje','%','indicador','medición','cifra',
  'antes era','ha pasado de','comparando','respecto al año anterior','antes de aplicar',
  'situación de partida','línea base','diagnóstico inicial','ha mejorado','mejor que antes',
  'medimos','medí','se midió','comprobé','verificamos','evaluamos','se evaluó',
  'motivación','participación','convivencia','actitud','proceso','competencia',
  'clima','relación','mejoró','mejora','impacto','logré','logramos','aumentó','redujo',
]
const SOSTENIBLE_KW = [
  'sigue','continúa','continúan','mantiene','mantenemos','trimestre','año',
  'largo plazo','continuidad','rutina','habitual','cada curso','todos los años',
  'plan de centro','proyecto educativo','programación','etcp','claustro',
  'equipo docente','incorporad','integrad','recogida en','integrada en','documento del centro',
  'no depende','equipo','compartida','independient','siguiente curso','relevo',
  'si no estuviera','más allá de mí','recursos habituales',
]
const REPLICABLE_KW = [
  'documentad','ficha','guía','instrucciones','protocolo','paso a paso',
  'descrit','explicad','manual','plantilla','registrad',
  'transferible','otros centros','otros docentes','compañeros','replicable',
  'adaptable','exportable','generalizar','cualquier centro','otra aula',
  'núcleo','esencial','adaptar','contexto','condiciones','ajustar','modificar',
  'lo que depende','lo que es común',
]

function countMatches(text: string, keywords: string[]): number {
  return keywords.filter(kw => text.includes(kw)).length
}

function evaluateCriterion(text: string, keywords: string[]): CriterionStatus {
  const n = countMatches(text, keywords)
  if (n === 0) return 'no'
  if (n <= 2) return 'parcial'
  return 'si'
}

interface Criterion {
  key: string
  label: string
  shortDesc: string
  keywords: string[]
  icon: typeof Sparkles
  hints: { no: string; parcial: string; si: string }
}

const CRITERIA: Criterion[] = [
  {
    key: 'innovadora',
    label: 'Innovadora',
    shortDesc: 'Soluciones nuevas o creativas',
    keywords: INNOVADORA_KW,
    icon: Sparkles,
    hints: {
      no: 'Explica qué tiene de nuevo o creativo tu práctica',
      parcial: 'Añade más detalles sobre el enfoque innovador',
      si: 'La práctica muestra carácter innovador',
    },
  },
  {
    key: 'efectiva',
    label: 'Efectiva',
    shortDesc: 'Impacto positivo y tangible',
    keywords: EFECTIVA_KW,
    icon: TrendingUp,
    hints: {
      no: 'Incluye datos o evidencias de los resultados obtenidos',
      parcial: 'Añade indicadores concretos del impacto conseguido',
      si: 'Se evidencia impacto positivo con resultados',
    },
  },
  {
    key: 'sostenible',
    label: 'Sostenible',
    shortDesc: 'Se mantiene en el tiempo',
    keywords: SOSTENIBLE_KW,
    icon: Leaf,
    hints: {
      no: 'Indica si la práctica se ha incorporado de forma estable al aula',
      parcial: 'Explica cómo se sostiene a lo largo del tiempo',
      si: 'La práctica parece haberse institucionalizado',
    },
  },
  {
    key: 'replicable',
    label: 'Replicable',
    shortDesc: 'Transferible a otros contextos',
    keywords: REPLICABLE_KW,
    icon: Repeat2,
    hints: {
      no: 'Describe si podría aplicarse en otros centros o por otros docentes',
      parcial: 'Añade más detalle sobre su transferibilidad',
      si: 'La práctica puede servir de modelo para otros',
    },
  },
]

function CriteriaChecker({ userText }: { userText: string }) {
  const [expanded, setExpanded] = useState(true)

  const statuses = CRITERIA.map(c => evaluateCriterion(userText, c.keywords))
  const metCount = statuses.filter(s => s === 'si').length

  const statusConfig = {
    no: {
      bg: 'bg-slate-100 dark:bg-slate-800',
      border: 'border-slate-200 dark:border-slate-700',
      dot: 'bg-slate-300 dark:bg-slate-600',
      text: 'text-slate-500 dark:text-slate-400',
      icon: HelpCircle,
      iconColor: 'text-slate-400',
    },
    parcial: {
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      border: 'border-amber-200 dark:border-amber-800',
      dot: 'bg-amber-400',
      text: 'text-amber-700 dark:text-amber-400',
      icon: Circle,
      iconColor: 'text-amber-400',
    },
    si: {
      bg: 'bg-green-50 dark:bg-green-950/30',
      border: 'border-green-200 dark:border-green-800',
      dot: 'bg-green-500',
      text: 'text-green-700 dark:text-green-400',
      icon: CheckCircle2,
      iconColor: 'text-green-500',
    },
  }

  return (
    <div className="border-b border-border bg-card">
      {/* Cabecera colapsable */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <span className="flex items-center gap-2">
          <Lightbulb className="w-3.5 h-3.5" />
          Requisitos de Buena Práctica Docente
          <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${
            metCount === 4 ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'
            : metCount > 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
          }`}>
            {metCount}/4
          </span>
        </span>
        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {/* Panel expandido */}
      {expanded && (
        <div className="px-4 pb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CRITERIA.map((criterion, i) => {
            const status = statuses[i]
            const cfg = statusConfig[status]
            const Icon = criterion.icon
            const StatusIcon = cfg.icon
            return (
              <div
                key={criterion.key}
                className={`rounded-md border p-2 flex flex-col gap-1 transition-colors ${cfg.bg} ${cfg.border}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Icon className={`w-3 h-3 ${cfg.iconColor}`} />
                    <span className={`text-xs font-semibold ${cfg.text}`}>{criterion.label}</span>
                  </div>
                  <StatusIcon className={`w-3.5 h-3.5 flex-shrink-0 ${cfg.iconColor}`} />
                </div>
                <p className="text-xs text-muted-foreground leading-tight">
                  {criterion.hints[status]}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface Message {
  id: string
  content: string
  isBot: boolean
  timestamp: string
}

type ConversationPhase =
  | 'titulo' | 'necesidad' | 'objetivos' | 'desarrollo'
  | 'recursos' | 'linea_base' | 'resultados' | 'sostenibilidad'
  | 'criteria_followup' | 'done'

interface ChatInterfaceProps {
  messages: Message[]
  onSendMessage: (message: string) => void
  onRestart: () => void
  onBack: () => void
  onFinishExperience?: () => void
  onExportSession?: () => void
  isTyping?: boolean
  disabled?: boolean
  isSaving?: boolean
  area?: string
  mode?: 'share' | 'learn'
  conversationPhase?: ConversationPhase
}

const quickRepliesByArea: Record<string, { share: string[]; learn: string[] }> = {
  evaluacion: {
    share: ['Quiero compartir sobre evaluación formativa', 'Tengo experiencia con rúbricas', 'He probado la autoevaluación', 'Experiencia con coevaluación'],
    learn: ['¿Qué es la evaluación por competencias?', 'Ideas para crear rúbricas', 'Diferencia entre evaluación formativa y sumativa', 'Cómo hacer coevaluación'],
  },
  diversidad: {
    share: ['Quiero compartir adaptaciones curriculares', 'Tengo experiencia con TDAH', 'He trabajado aprendizaje cooperativo', 'Experiencia con altas capacidades'],
    learn: ['Estrategias para la inclusión', 'Cómo apoyar alumnos con TDAH', 'Aprendizaje cooperativo en el aula', 'Atención a altas capacidades'],
  },
  metodologia: {
    share: ['Quiero compartir sobre ABP', 'He aplicado flipped classroom', 'Tengo experiencia con gamificación', 'Experiencia con trabajo cooperativo'],
    learn: ['¿Cómo aplicar el ABP?', 'Qué es el flipped classroom', 'Gamificación en primaria', 'Metodologías activas'],
  },
  convivencia: {
    share: ['Quiero compartir sobre resolución de conflictos', 'Tengo experiencia con mediación', 'He trabajado el clima de aula', 'Experiencia con normas de convivencia'],
    learn: ['Cómo resolver conflictos en el aula', 'Técnicas de mediación escolar', 'Mejorar el clima del aula', 'Establecer normas de convivencia'],
  },
}

const phaseOrder: ConversationPhase[] = [
  'titulo', 'necesidad', 'objetivos', 'desarrollo',
  'recursos', 'linea_base', 'resultados', 'sostenibilidad',
  'criteria_followup', 'done',
]
const phaseLabels: Record<ConversationPhase, string> = {
  titulo: 'Título',
  necesidad: 'Necesidad detectada',
  objetivos: 'Objetivos',
  desarrollo: 'Desarrollo',
  recursos: 'Recursos',
  linea_base: 'Situación inicial',
  resultados: 'Resultados',
  sostenibilidad: 'Sostenibilidad',
  criteria_followup: 'Verificando requisitos BPD',
  done: 'Completado',
}

export function ChatInterface({
  messages,
  onSendMessage,
  onRestart,
  onBack,
  onFinishExperience,
  onExportSession,
  isTyping = false,
  disabled = false,
  isSaving = false,
  area,
  mode,
  conversationPhase,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('')
  const [showSummary, setShowSummary] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleQuickReply = (reply: string) => {
    if (!disabled && !isTyping) {
      onSendMessage(reply)
    }
  }

  const handleExportChat = () => {
    if (messages.length === 0) return
    const lines = messages.map(
      (m) => `[${m.timestamp}] ${m.isBot ? 'EDUCAbot' : 'Tú'}: ${m.content}`
    )
    const header = [
      'Conversación EDUCAbot',
      `Fecha: ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}`,
      '='.repeat(50),
      '',
    ]
    const text = [...header, ...lines].join('\n\n')
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `educabot-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const userMessageCount = messages.filter((m) => !m.isBot).length
  const showQuickReplies = userMessageCount === 0 && area && mode
  const quickReplies = area && mode ? (quickRepliesByArea[area]?.[mode] ?? []) : []

  // Progress for structured share flow (8 phases from the BPD guide model card)
  const totalPhases = 8
  const completedPhases = conversationPhase
    ? Math.min(phaseOrder.indexOf(conversationPhase), totalPhases)
    : 0
  const progressPct = Math.min((completedPhases / totalPhases) * 100, 100)
  const showProgress = mode === 'share' && messages.length > 0 && conversationPhase !== 'done'
  const currentPhaseLabel = conversationPhase ? phaseLabels[conversationPhase] : ''

  // Show save button only when all structured fields have been collected
  const canSave = conversationPhase === 'done' || (!conversationPhase && messages.length >= 4)

  const botMessagesForSummary = messages.filter((m) => m.isBot).slice(1)

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Imagen de fondo fija */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${teachersMeetingBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      <div className="fixed inset-0 z-10 bg-white/85 dark:bg-slate-900/85" />
      <div className="fixed inset-0 z-20 bg-gradient-to-br from-slate-50/50 via-transparent to-slate-100/50 dark:from-slate-900/50 dark:via-transparent dark:to-slate-800/50" />

      <div className="relative z-30 flex flex-col h-full">
        {/* Header */}
        <div className="border-b border-border p-3 sm:p-4 flex items-center justify-between bg-card">
          <div className="flex items-center gap-2 sm:gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              data-testid="button-back-from-chat"
              className="hover-elevate active-elevate-2"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <div>
              <h2 className="font-semibold">EDUCAbot - Asistente Educativo</h2>
              <p className="text-sm text-muted-foreground">Chatbot para formación docente</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Botón descargar práctica (fichero reanudable) */}
            {messages.length >= 2 && (
              <Button
                variant="outline"
                size="sm"
                onClick={onExportSession ?? handleExportChat}
                data-testid="button-export-chat"
                className="hover-elevate active-elevate-2"
                title="Descargar la práctica para seguir editándola más tarde"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline ml-2">Descargar</span>
              </Button>
            )}

            {/* Botón plan de mejora */}
            {messages.length >= 6 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSummary(true)}
                data-testid="button-show-summary"
                className="hover-elevate active-elevate-2"
              >
                <Lightbulb className="w-4 h-4" />
                <span className="hidden sm:inline ml-2">Plan de mejora</span>
              </Button>
            )}

            {/* Guardar como experiencia */}
            {canSave && onFinishExperience && (
              <Button
                variant="default"
                size="sm"
                onClick={onFinishExperience}
                disabled={isSaving}
                data-testid="button-finish-experience"
                className="hover-elevate active-elevate-2"
              >
                <Save className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">{isSaving ? 'Guardando...' : 'Guardar como experiencia'}</span>
                <span className="sm:hidden">{isSaving ? 'Guardando...' : 'Guardar'}</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={onRestart}
              data-testid="button-restart-chat"
              className="hover-elevate active-elevate-2"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Reiniciar</span>
              <span className="sm:hidden">Reset</span>
            </Button>
          </div>
        </div>

        {/* Indicador de progreso por fases (solo modo compartir) */}
        {showProgress && (
          <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-800">
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-amber-200 dark:bg-amber-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-xs text-amber-700 dark:text-amber-300 whitespace-nowrap font-medium">
                {completedPhases}/{totalPhases} — {currentPhaseLabel}
              </span>
            </div>
          </div>
        )}

        {/* Indicador de criterios de Buena Práctica Docente */}
        {mode === 'share' && userMessageCount > 0 && (
          <CriteriaChecker
            userText={messages.filter(m => !m.isBot).map(m => m.content.toLowerCase()).join(' ')}
          />
        )}

        {/* Área de mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>¡Hola! Soy EDUCAbot, tu asistente para la formación docente.</p>
              <p className="mt-2">Escribe un mensaje para comenzar nuestra conversación.</p>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message.content}
                  isBot={message.isBot}
                  timestamp={message.timestamp}
                />
              ))}
              {isTyping && <TypingIndicator />}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Sugerencias rápidas (antes del primer mensaje del usuario) */}
        {showQuickReplies && quickReplies.length > 0 && (
          <div className="px-4 pb-2 bg-card border-t border-border">
            <div className="flex items-center gap-1 mb-2 pt-2">
              <Zap className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Sugerencias rápidas:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((reply, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickReply(reply)}
                  disabled={disabled || isTyping}
                  className="text-xs px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-border p-3 sm:p-4 bg-card">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu mensaje aquí..."
              disabled={disabled || isTyping}
              data-testid="input-chat-message"
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={!input.trim() || disabled || isTyping}
              data-testid="button-send-message"
              className="hover-elevate active-elevate-2"
            >
              <Send className="w-4 h-4" />
              <span className="sr-only">Enviar mensaje</span>
            </Button>
          </form>
        </div>

        <footer className="mt-auto border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">EDUCAbot</p>
          </div>
        </footer>
      </div>

      {/* Modal Plan de mejora */}
      <Dialog open={showSummary} onOpenChange={setShowSummary}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              Plan de mejora docente
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <p className="text-sm text-muted-foreground">
              Basado en nuestra conversación, aquí tienes los puntos clave y recomendaciones para tu práctica docente:
            </p>
            {botMessagesForSummary.length > 0 ? (
              <div className="space-y-3">
                {botMessagesForSummary.map((msg, i) => (
                  <Card key={i} className="p-3">
                    <div className="flex gap-2">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                        {i + 1}
                      </span>
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay suficiente contenido para generar un plan todavía.</p>
            )}
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                Recuerda guardar esta conversación como experiencia si deseas compartirla con otros docentes.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
