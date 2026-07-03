import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ChatMessage } from './ChatMessage'
import { TypingIndicator } from './TypingIndicator'
import { Send, RotateCcw, ArrowLeft, Save, Download, Lightbulb, Zap } from 'lucide-react'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'

interface Message {
  id: string
  content: string
  isBot: boolean
  timestamp: string
}

type ConversationPhase = 'title' | 'description' | 'objectives' | 'methodology' | 'results' | 'done'

interface ChatInterfaceProps {
  messages: Message[]
  onSendMessage: (message: string) => void
  onRestart: () => void
  onBack: () => void
  onFinishExperience?: () => void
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

const phaseOrder: ConversationPhase[] = ['title', 'description', 'objectives', 'methodology', 'results', 'done']
const phaseLabels: Record<ConversationPhase, string> = {
  title: 'Título',
  description: 'Descripción',
  objectives: 'Objetivos',
  methodology: 'Metodología',
  results: 'Resultados',
  done: 'Completado',
}

export function ChatInterface({
  messages,
  onSendMessage,
  onRestart,
  onBack,
  onFinishExperience,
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

  // Progress for structured share flow (5 phases: title→description→objectives→methodology→results)
  const totalPhases = 5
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
            {/* Botón exportar conversación */}
            {messages.length >= 2 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportChat}
                data-testid="button-export-chat"
                className="hover-elevate active-elevate-2"
                title="Descargar conversación"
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
