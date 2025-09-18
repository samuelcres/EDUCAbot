/**
 * @fileoverview ChatMessage - Componente de intercambio discursivo pedagógico
 * 
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL:
 * Este componente materializa la unidad básica del intercambio comunicativo en la investigación
 * "Intercambio de conocimiento pedagógico en educación primaria mediante retroalimentación horizontal".
 * 
 * FUNDAMENTACIÓN TEÓRICA:
 * Basado en los principios de:
 * - Teoría del Discurso Educativo de Basil Bernstein
 * - Análisis Conversacional de Harvey Sacks (etnometodología)
 * - Teoría de la Comunicación Pedagógica de Paulo Freire
 * - Modelo de Interacción Dialogal de Lev Vygotsky (Zona de Desarrollo Próximo)
 * 
 * FUNCIÓN METODOLÓGICA CRÍTICA:
 * 
 * 1. UNIDAD DE ANÁLISIS CUALITATIVO:
 *    Cada mensaje representa una unidad semántica analizable que contiene:
 *    - Conocimiento pedagógico explícito (técnicas, estrategias)
 *    - Conocimiento implícito (creencias, valores educativos)
 *    - Experiencia contextualizada (situaciones específicas de aula)
 *    - Reflexión metacognitiva (autoanálisis de práctica docente)
 * 
 * 2. DIFERENCIACIÓN DE ROLES COMUNICATIVOS:
 *    - MAESTRO (User): Portador de experiencia pedagógica auténtica
 *    - IA (Bot): Mediador tecnológico y facilitador de retroalimentación
 * 
 * 3. TRAZABILIDAD TEMPORAL:
 *    El timestamp permite análisis de:
 *    - Duración de intercambios pedagógicos
 *    - Secuenciación de ideas en el diálogo
 *    - Patrones temporales de participación
 * 
 * CONTRIBUCIÓN A LA RETROALIMENTACIÓN HORIZONTAL:
 * 
 * • SIMETRÍA VISUAL: El diseño equilibrado evita jerarquización visual entre participantes
 * • IDENTIFICACIÓN CLARA: Los iconos distinguen fuentes sin crear subordinación
 * • LEGIBILIDAD ÓPTIMA: El formato facilita lectura reflexiva del intercambio
 * • CONTEXTO TEMPORAL: Los timestamps documentan el proceso investigativo
 * 
 * RELACIÓN CON LAS 4 ÁREAS PEDAGÓGICAS:
 * 
 * - DIVERSIDAD: Mensajes sobre adaptaciones y estrategias inclusivas
 * - METODOLOGÍA: Intercambio de técnicas didácticas y enfoques innovadores
 * - CONVIVENCIA: Diálogos sobre gestión de clima y resolución de conflictos
 * - EVALUACIÓN: Conversaciones sobre instrumentos y estrategias evaluativas
 * 
 * IMPORTANCIA PARA EL ANÁLISIS DE DATOS:
 * 
 * 1. CODIFICACIÓN CUALITATIVA: Cada mensaje es codificable según categorías temáticas
 * 2. ANÁLISIS DEL DISCURSO: Permite identificar patrones lingüísticos educativos
 * 3. SECUENCIACIÓN DIALÓGICA: Facilita mapeo de construcciones colaborativas
 * 4. VALIDACIÓN CRUZADA: Permite contrastar experiencias entre participantes
 * 
 * DISEÑO CENTRADO EN EL DOCENTE:
 * La interfaz prioriza la comodidad y familiaridad del maestro participante,
 * reconociendo que la calidad del intercambio pedagógico depende de la
 * confianza y naturalidad en la comunicación.
 * 
 * @author Investigación Doctoral - Cátedra Eduemer
 * @version 1.0.0 - Plataforma de Intercambio Pedagógico
 * @methodological-significance Unidad básica de análisis discursivo pedagógico
 */

import { Bot, User } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/**
 * Props del componente ChatMessage
 * 
 * @interface ChatMessageProps
 * @property {string} message - Contenido semántico del intercambio pedagógico
 * @property {boolean} isBot - Identificador de emisor (maestro vs IA mediadora)
 * @property {string} [timestamp] - Marca temporal para trazabilidad investigativa
 */
interface ChatMessageProps {
  message: string
  isBot: boolean
  timestamp?: string
}

/**
 * Componente ChatMessage - Unidad visual de intercambio pedagógico
 * 
 * Representa cada intervención en el diálogo educativo, constituyendo la unidad
 * mínima de análisis en la investigación de retroalimentación horizontal.
 * 
 * FUNCIONES INVESTIGATIVAS:
 * 1. Visualización clara de cada aporte al conocimiento colectivo
 * 2. Diferenciación visual entre fuentes de conocimiento (maestro/IA)
 * 3. Preservación de la integridad semántica del mensaje pedagógico
 * 4. Facilitación de la lectura reflexiva y análisis posterior
 * 
 * DISEÑO METODOLÓGICO:
 * - Layout no jerárquico que valida igualmente ambas fuentes
 * - Identificación visual clara sin estigmatización de origen
 * - Trazabilidad temporal para análisis secuencial
 * - Formato adaptativo para diferentes longitudes de contenido
 * 
 * @param {ChatMessageProps} props - Propiedades del mensaje pedagógico
 * @returns {JSX.Element} Representación visual del intercambio educativo
 */
export function ChatMessage({ message, isBot, timestamp }: ChatMessageProps) {
  return (
    <div className={cn(
      "flex gap-3 mb-4",
      !isBot && "flex-row-reverse"  // Maestro en posición prominente
    )}>
      {/* 
        AVATAR IDENTIFICATORIO: Diferenciación visual de roles comunicativos
        - Bot: Color primario (herramienta tecnológica activa)
        - Maestro: Color neutro (naturaleza humanística)
      */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
        isBot 
          ? "bg-primary text-primary-foreground"   // IA: Identificación tecnológica
          : "bg-muted text-muted-foreground"        // Maestro: Identificación humanística
      )}>
        {/* Icono diferenciador de fuente de conocimiento */}
        {isBot ? (
          // Icono de IA: Representa mediación tecnológica en el intercambio
          <Bot className="w-4 h-4" />
        ) : (
          // Icono humano: Representa la experiencia pedagógica auténtica del maestro
          <User className="w-4 h-4" />
        )}
      </div>
      
      {/* 
        CONTENEDOR DE MENSAJE: Estructura del contenido pedagógico
        - Limitación de ancho para legibilidad óptima
        - Alineación adaptativa según emisor
      */}
      <div className={cn(
        "flex flex-col gap-1 max-w-[80%]",
        !isBot && "items-end"  // Alineación derecha para mensajes del maestro
      )}>
        {/* 
          BURBUJA DE MENSAJE: Contenedor del conocimiento pedagógico
          - Diferenciación cromática por tipo de emisor
          - Formato que prioriza legibilidad del contenido educativo
        */}
        <Card className={cn(
          "p-3 rounded-lg",
          isBot 
            ? "bg-card border-card-border"           // IA: Estilo neutro de sistema
            : "bg-primary text-primary-foreground border-primary"  // Maestro: Estilo destacado
        )} data-testid={`message-${isBot ? 'bot' : 'user'}`}>
          {/* 
            CONTENIDO TEXTUAL: El conocimiento pedagógico propiamente dicho
            - Formato que preserva saltos de línea (experiencias estructuradas)
            - Tipografía optimizada para lectura reflexiva
            - Espacio interlineal que facilita procesamiento cognitivo
          */}
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message}
          </p>
        </Card>
        
        {/* 
          MARCA TEMPORAL: Trazabilidad cronológica del intercambio
          - Registro temporal para análisis secuencial del diálogo
          - Metadato investigativo para estudios de duración de intercambio
          - Contextualización temporal de la experiencia pedagógica
        */}
        {timestamp && (
          <span className="text-xs text-muted-foreground px-2">
            {timestamp}
          </span>
        )}
      </div>
    </div>
  )
}