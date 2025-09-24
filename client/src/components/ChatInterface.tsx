/**
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL
 * 
 * Este archivo implementa la interfaz principal de conversación para la investigación doctoral
 * sobre retroalimentación horizontal en educación primaria. La interfaz facilita el diálogo
 * educativo estructurado entre maestros participantes y un asistente de IA (EDUCAbot),
 * capturando conocimiento pedagógico valioso para el análisis académico.
 * 
 * METODOLOGÍA DE CAPTURA:
 * - Conversaciones pedagógicas maestro-IA como fuente de datos primarios
 * - Interacciones naturales que revelan prácticas docentes auténticas
 * - Transformación de diálogos en experiencias educativas almacenables
 * - Seguimiento de patrones conversacionales para análisis cualitativo
 * 
 * @fileoverview Interfaz de chat para investigación en formación docente
 * @author Investigación Doctoral - Retroalimentación Horizontal Educativa
 * @version 1.0.0
 */

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ChatMessage } from './ChatMessage'
import { TypingIndicator } from './TypingIndicator'
import { Send, RotateCcw, ArrowLeft, Save } from 'lucide-react'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'

/**
 * ESTRUCTURA DE MENSAJE PEDAGÓGICO
 * 
 * Define la estructura de cada intercambio en la conversación educativa.
 * Cada mensaje representa una unidad de conocimiento pedagógico capturada
 * durante la interacción maestro-IA para posterior análisis académico.
 */
interface Message {
  /** Identificador único del mensaje para trazabilidad en la investigación */
  id: string
  /** Contenido textual del intercambio pedagógico */
  content: string
  /** Indica si el mensaje proviene del asistente IA (true) o del maestro participante (false) */
  isBot: boolean
  /** Marca temporal para análisis secuencial de la conversación educativa */
  timestamp: string
}

/**
 * PROPIEDADES DE LA INTERFAZ PEDAGÓGICA
 * 
 * Define los parámetros de configuración para la captura de conocimiento
 * educativo a través de la conversación estructurada maestro-IA.
 * Cada prop está diseñada para optimizar la experiencia del participante
 * mientras mantiene la robustez metodológica de la investigación.
 */
interface ChatInterfaceProps {
  /** 
   * Array de mensajes de la conversación pedagógica activa.
   * Representa el corpus de intercambio educativo entre maestro y IA,
   * constituyendo la fuente primaria de datos para el análisis doctoral.
   */
  messages: Message[]
  
  /** 
   * Función de captura de input pedagógico del maestro participante.
   * Procesa cada contribución textual del docente, enviándola al sistema
   * de IA para generar retroalimentación educativa contextualizada.
   */
  onSendMessage: (message: string) => void
  
  /** 
   * Función de reinicio de sesión para nueva exploración educativa.
   * Permite al maestro participante iniciar una conversación fresca,
   * facilitando múltiples iteraciones de captura de conocimiento.
   */
  onRestart: () => void
  
  /** 
   * Función de navegación flexible para comodidad del investigado.
   * Garantiza que el participante pueda retroceder sin perder contexto,
   * mejorando la experiencia de usuario en el estudio doctoral.
   */
  onBack: () => void
  
  /** 
   * Función de transformación de conversación en experiencia almacenable.
   * Convierte el diálogo pedagógico en un artefacto educativo persistente,
   * facilitando la reutilización y análisis posterior del conocimiento.
   */
  onFinishExperience?: () => void
  
  /** 
   * Indicador de simulación de pensamiento AI para interacción natural.
   * Proporciona feedback visual que simula el proceso reflexivo del asistente,
   * manteniendo el engagement del maestro durante la espera de respuesta.
   */
  isTyping?: boolean
  
  /** 
   * Estado de deshabilitación para control de flujo conversacional.
   * Previene inputs simultáneos que podrían comprometer la calidad
   * de los datos capturados en la investigación.
   */
  disabled?: boolean
  
  /** 
   * Indicador de proceso de guardado para robustez de la investigación.
   * Proporciona feedback al participante sobre el estado de persistencia
   * de su experiencia educativa, garantizando la integridad de los datos.
   */
  isSaving?: boolean
}

/**
 * COMPONENTE PRINCIPAL DE INTERFAZ PEDAGÓGICA
 * 
 * Implementa la interfaz de conversación educativa que facilita el intercambio
 * estructurado entre maestros participantes y el asistente de IA educativo.
 * 
 * FUNCIONALIDADES CLAVE PARA LA INVESTIGACIÓN:
 * - Captura fluida de conocimiento pedagógico auténtico
 * - Transformación de diálogos en experiencias educativas reutilizables
 * - Navegación intuitiva que respeta el flujo natural del maestro
 * - Retroalimentación visual que mantiene el engagement participativo
 * 
 * @param props - Configuración de la interfaz pedagógica
 * @returns Componente React para conversación educativa estructurada
 */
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
  // GESTIÓN DE ESTADO PARA INPUT DEL MAESTRO PARTICIPANTE
  // Captura el texto en tiempo real del docente para procesamiento pedagógico
  const [input, setInput] = useState('')
  
  // REFERENCIA PARA SCROLL AUTOMÁTICO DURANTE CONVERSACIÓN EDUCATIVA
  // Mantiene la visibilidad del flujo conversacional más reciente,
  // crucial para el seguimiento natural del diálogo pedagógico
  const messagesEndRef = useRef<HTMLDivElement>(null)

  /**
   * FUNCIÓN DE SCROLL AUTOMÁTICO PARA UX PEDAGÓGICA ÓPTIMA
   * 
   * Mantiene la visibilidad automática de los nuevos intercambios educativos,
   * asegurando que el maestro participante siempre vea la respuesta más reciente
   * del asistente IA sin interrumpir su flujo de pensamiento pedagógico.
   * 
   * IMPORTANCIA EN LA INVESTIGACIÓN:
   * - Reduce fricciones en la captura de conocimiento
   * - Mantiene la fluidez del diálogo educativo natural
   * - Previene pérdida de contexto conversacional
   */
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  /**
   * EFECTO PARA MANTENER VISIBILIDAD DE NUEVOS MENSAJES PEDAGÓGICOS
   * 
   * Se ejecuta automáticamente cuando:
   * - Llega una nueva respuesta del asistente educativo
   * - El IA muestra indicador de "escribiendo" (isTyping)
   * 
   * Garantiza que cada intercambio pedagógico sea inmediatamente visible,
   * optimizando la experiencia de conversación educativa para la investigación.
   */
  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  /**
   * FUNCIÓN DE CAPTURA Y PROCESAMIENTO DE INPUT PEDAGÓGICO
   * 
   * Procesa cada contribución textual del maestro participante,
   * aplicando validaciones que garantizan la calidad de los datos
   * capturados para el análisis doctoral posterior.
   * 
   * VALIDACIONES IMPLEMENTADAS:
   * - Input no vacío: previene mensajes sin contenido pedagógico
   * - Estado habilitado: evita envíos durante procesamiento IA
   * - Limpieza automática: elimina espacios para datos consistentes
   * 
   * @param e - Evento de formulario del navegador
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validación de calidad para datos de investigación:
    // Solo procesa inputs con contenido pedagógico válido
    if (input.trim() && !disabled) {
      // Envío del conocimiento pedagógico capturado al sistema IA
      onSendMessage(input.trim())
      
      // Limpieza del campo para próxima contribución del maestro
      setInput('')
    }
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Imagen de fondo fija */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${teachersMeetingBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      
      {/* Overlay de color para legibilidad */}
      <div className="fixed inset-0 z-10 bg-white/85 dark:bg-slate-900/85" />
      
      {/* Overlay de gradiente para estética */}
      <div className="fixed inset-0 z-20 bg-gradient-to-br from-slate-50/50 via-transparent to-slate-100/50 dark:from-slate-900/50 dark:via-transparent dark:to-slate-800/50" />
      
      {/* Contenido principal */}
      <div className="relative z-30 flex flex-col h-full">
      {/* 
        HEADER DE CHAT PARA INVESTIGACIÓN PEDAGÓGICA
        
        Proporciona contexto claro y controles de navegación esenciales
        para la experiencia del maestro participante en la investigación doctoral.
        Incluye identificación del asistente educativo y funciones de gestión
        de la sesión conversacional.
      */}
      <div className="border-b border-border p-3 sm:p-4 flex items-center justify-between bg-card">
        {/* 
          SECCIÓN DE IDENTIFICACIÓN Y NAVEGACIÓN
          Proporciona contexto claro del entorno de investigación
        */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* 
            BOTÓN DE RETROCESO PARA FLEXIBILIDAD INVESTIGATIVA
            Permite al maestro participante navegar libremente sin perder
            el contexto de su sesión educativa, mejorando la comodidad
            durante la captura de conocimiento pedagógico
          */}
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
          
          {/* 
            IDENTIFICACIÓN CLARA DEL ASISTENTE EDUCATIVO
            Establece el contexto académico de la conversación y refuerza
            la finalidad pedagógica de la interacción para la investigación
          */}
          <div>
            <h2 className="font-semibold">EDUCAbot - Asistente Educativo</h2>
            <p className="text-sm text-muted-foreground">
              Chatbot para formación docente
            </p>
          </div>
        </div>
        
        {/* 
          CONTROLES DE GESTIÓN DE SESIÓN CONVERSACIONAL
          Proporciona herramientas para transformar y reiniciar
          las conversaciones pedagógicas según las necesidades del maestro
        */}
        <div className="flex items-center gap-2">
          {/* 
            BOTÓN "GUARDAR COMO EXPERIENCIA" - LÓGICA CONDICIONAL PEDAGÓGICA
            
            Aparece solo después de 4+ mensajes para garantizar que la conversación
            tenga suficiente contenido pedagógico para constituir una experiencia
            educativa valiosa. Esta lógica:
            
            - Previene experiencias con contenido insuficiente
            - Asegura calidad mínima de los artefactos educativos
            - Respeta el flujo natural de desarrollo conversacional
            - Facilita la creación de recursos reutilizables para otros maestros
          */}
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
              {/* Texto responsivo para diferentes tamaños de pantalla */}
              <span className="hidden sm:inline">{isSaving ? 'Guardando...' : 'Guardar como experiencia'}</span>
              <span className="sm:hidden">{isSaving ? 'Guardando...' : 'Guardar'}</span>
            </Button>
          )}
          
          {/* 
            BOTÓN DE REINICIO PARA NUEVA EXPLORACIÓN EDUCATIVA
            Permite al maestro participante iniciar conversaciones frescas,
            facilitando múltiples iteraciones de captura de conocimiento
            sin afectar las experiencias previamente generadas
          */}
          <Button
            variant="outline"
            size="sm"
            onClick={onRestart}
            data-testid="button-restart-chat"
            className="hover-elevate active-elevate-2"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            {/* Texto responsivo para diferentes dispositivos de investigación */}
            <span className="hidden sm:inline">Reiniciar</span>
            <span className="sm:hidden">Reset</span>
          </Button>
        </div>
      </div>

      {/* 
        ÁREA DE MENSAJES PARA CONVERSACIÓN PEDAGÓGICA
        
        Espacio principal donde se desarrolla el intercambio educativo
        entre el maestro participante y el asistente IA. Utiliza scroll
        automático para mantener la fluidez conversacional necesaria
        en la captura de conocimiento pedagógico auténtico.
      */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* 
          ESTADO INICIAL DE CONVERSACIÓN EDUCATIVA
          Proporciona orientación clara al maestro participante sobre
          el propósito pedagógico de la interfaz y cómo iniciar
          la captura de conocimiento educativo
        */}
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <p>¡Hola! Soy EDUCAbot, tu asistente para la formación docente.</p>
            <p className="mt-2">Escribe un mensaje para comenzar nuestra conversación.</p>
          </div>
        ) : (
          <>
            {/* 
              RENDERIZADO DE COMPONENTES ChatMessage PARA CADA INTERCAMBIO
              
              Cada mensaje representa una unidad de conocimiento pedagógico
              capturada durante la investigación. El renderizado secuencial
              preserva el flujo conversacional natural necesario para
              el análisis cualitativo posterior del corpus educativo.
            */}
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message.content}
                isBot={message.isBot}
                timestamp={message.timestamp}
              />
            ))}
            
            {/* 
              INDICADOR DE ESCRITURA PARA SIMULACIÓN DE REFLEXIÓN IA NATURAL
              
              Proporciona feedback visual que simula el proceso de pensamiento
              del asistente educativo, manteniendo el engagement del maestro
              participante durante la generación de retroalimentación pedagógica.
              Esta simulación es crucial para:
              
              - Mantener la naturalidad de la conversación educativa
              - Prevenir ansiedad por tiempos de respuesta
              - Simular la reflexión humana en el proceso pedagógico
              - Mejorar la calidad de la experiencia investigativa
            */}
            {isTyping && <TypingIndicator />}
          </>
        )}
        
        {/* 
          REFERENCIA PARA AUTO-SCROLL Y SEGUIMIENTO VISUAL
          
          Elemento invisible que sirve como ancla para el scroll automático.
          Garantiza que cada nuevo mensaje pedagógico sea inmediatamente visible,
          manteniendo el flujo conversacional natural requerido para la captura
          efectiva de conocimiento educativo en la investigación doctoral.
        */}
        <div ref={messagesEndRef} />
      </div>

      {/* 
        FORMULARIO DE INPUT PEDAGÓGICO PARA CAPTURA DE CONOCIMIENTO
        
        Interfaz de entrada donde el maestro participante contribuye
        con su conocimiento pedagógico para la investigación doctoral.
        Incluye validaciones que aseguran la calidad de los datos
        capturados y la robustez metodológica del estudio.
      */}
      <div className="border-t border-border p-3 sm:p-4 bg-card">
        {/* 
          FORMULARIO CON MANEJO DE EVENTOS PARA CAPTURA PEDAGÓGICA
          Procesa cada contribución del maestro aplicando validaciones
          que garantizan la integridad de los datos investigativos
        */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          {/* 
            CAMPO DE INPUT PARA EXPERIENCIAS PEDAGÓGICAS COMPLEJAS
            
            Aunque utiliza un componente Input estándar, está diseñado
            para capturar narrativas educativas ricas que pueden incluir:
            
            - Descripciones de situaciones de aula
            - Reflexiones sobre prácticas docentes
            - Consultas sobre metodologías pedagógicas
            - Casos específicos de desafíos educativos
            
            El campo se deshabilita durante el procesamiento IA para
            prevenir interferencias en la generación de respuestas.
          */}
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu mensaje aquí..."
            disabled={disabled || isTyping}
            data-testid="input-chat-message"
            className="flex-1"
          />
          
          {/* 
            BOTÓN DE ENVÍO CON ICONOGRAFÍA CLARA PARA USABILIDAD
            
            Implementa validaciones múltiples para asegurar la calidad
            de los datos capturados en la investigación:
            
            - Contenido no vacío: previene mensajes sin valor pedagógico
            - Estado habilitado: evita envíos durante procesamiento IA
            - No during typing: respeta el flujo de respuesta del asistente
            
            La iconografía Send proporciona claridad universal sobre
            la acción, importante para maestros de diferentes contextos.
          */}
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
      
      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4">
        <div className="text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">EDUCAbot</p>
        </div>
      </footer>
      </div>
    </div>
  )
}