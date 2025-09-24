import { ChatMessage } from '../ChatMessage'

export default function ChatMessageExample() {
  return (
    <div className="w-full max-w-2xl mx-auto p-4 space-y-4">
      <ChatMessage 
        message="¡Hola! Soy EDUCAbot, tu asistente para la formación docente. Estoy aquí para ayudarte a compartir y aprender experiencias educativas en las áreas de Atención a la Diversidad, Metodología, Convivencia y Evaluación."
        isBot={true}
        timestamp="14:30"
      />
      <ChatMessage 
        message="¡Perfecto! Me gustaría compartir una experiencia que tuve con metodología activa en matemáticas para 2º de primaria."
        isBot={false}
        timestamp="14:32"
      />
      <ChatMessage 
        message="¡Excelente! Me encanta que quieras compartir tu experiencia. Cuéntame más detalles sobre esa metodología activa que utilizaste en matemáticas. ¿Qué estrategias específicas implementaste?"
        isBot={true}
        timestamp="14:32"
      />
    </div>
  )
}