import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ChatMessage } from './ChatMessage'
import { TypingIndicator } from './TypingIndicator'
import { Send, RotateCcw, ArrowLeft, Save } from 'lucide-react'

interface Message {
  id: string
  content: string
  isBot: boolean
  timestamp: string
}

interface ChatInterfaceProps {
  messages: Message[]
  onSendMessage: (message: string) => void
  onRestart: () => void
  onBack: () => void
  onFinishExperience?: () => void
  isTyping?: boolean
  disabled?: boolean
  isSaving?: boolean
}

export function ChatInterface({ 
  messages, 
  onSendMessage, 
  onRestart, 
  onBack,
  onFinishExperience,
  isTyping = false,
  disabled = false,
  isSaving = false
}: ChatInterfaceProps) {
  const [input, setInput] = useState('')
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

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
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
            <h2 className="font-semibold">EduBot - Asistente Educativo</h2>
            <p className="text-sm text-muted-foreground">
              Chatbot para formación docente
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {messages.length >= 4 && onFinishExperience && (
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

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <p>¡Hola! Soy EduBot, tu asistente para la formación docente.</p>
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

      {/* Input Area */}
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
    </div>
  )
}