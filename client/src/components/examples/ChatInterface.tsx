import { useState } from 'react'
import { ChatInterface } from '../ChatInterface'

export default function ChatInterfaceExample() {
  const [messages, setMessages] = useState([
    {
      id: '1',
      content: '¡Hola! Soy EDUCAbot, tu asistente para la formación docente. ¿En qué puedo ayudarte hoy?',
      isBot: true,
      timestamp: '14:30'
    },
    {
      id: '2', 
      content: 'Hola, me gustaría compartir una experiencia sobre metodología activa.',
      isBot: false,
      timestamp: '14:32'
    },
    {
      id: '3',
      content: '¡Perfecto! Me encanta que quieras compartir tu experiencia. Cuéntame más detalles sobre esa metodología activa que utilizaste.',
      isBot: true,
      timestamp: '14:32'
    }
  ])
  
  const [isTyping, setIsTyping] = useState(false)

  const handleSendMessage = (message: string) => {
    const newMessage = {
      id: Date.now().toString(),
      content: message,
      isBot: false,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    }
    
    setMessages(prev => [...prev, newMessage])
    
    // Simulate bot typing
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      const botResponse = {
        id: (Date.now() + 1).toString(),
        content: 'Gracias por compartir esa información. ¿Podrías detallarme más sobre los resultados que obtuviste?',
        isBot: true,
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      }
      setMessages(prev => [...prev, botResponse])
    }, 2000)
  }

  const handleRestart = () => {
    setMessages([])
    setIsTyping(false)
    console.log('Chat restarted')
  }

  return (
    <div className="w-full h-[600px] max-w-4xl mx-auto border rounded-lg overflow-hidden">
      <ChatInterface
        messages={messages}
        onSendMessage={handleSendMessage}
        onRestart={handleRestart}
        isTyping={isTyping}
      />
    </div>
  )
}