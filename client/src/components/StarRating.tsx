/**
 * @fileoverview StarRating - Sistema de evaluación peer-to-peer para investigación doctoral
 * 
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL:
 * Este componente implementa el mecanismo de evaluación entre pares fundamental para la investigación
 * "Intercambio de conocimiento pedagógico en educación primaria mediante retroalimentación horizontal".
 * 
 * FUNDAMENTACIÓN TEÓRICA Y METODOLÓGICA:
 * Basado en los principios de:
 * - Teoría de Evaluación Formativa de Michael Scriven
 * - Modelo de Peer Review de la Academia Científica Internacional
 * - Psicometría Educativa de Robert Ebel (escalas de calificación)
 * - Teoría de Juicio Social de Muzafer Sherif (normas de grupo)
 * 
 * FUNCIÓN INVESTIGATIVA CRÍTICA:
 * 
 * 1. VALIDACIÓN HORIZONTAL DE EXPERIENCIAS:
 *    - Permite que maestros evalúen la calidad de experiencias compartidas por pares
 *    - Genera datos cuantitativos sobre percepción de valor pedagógico
 *    - Facilita identificación de prácticas docentes más valoradas por la comunidad
 * 
 * 2. MECANISMO DE RETROALIMENTACIÓN CUANTITATIVA:
 *    - Complementa la retroalimentación cualitativa con métricas objetivas
 *    - Proporciona indicadores de consenso profesional sobre efectividad
 *    - Facilita ranking y priorización de prácticas pedagógicas
 * 
 * 3. INSTRUMENTO DE MEDICIÓN PSICOSOCIAL:
 *    - Captura percepciones colectivas sobre innovación educativa
 *    - Mide grado de aceptación de nuevas metodologías por la comunidad docente
 *    - Genera datos para análisis de difusión de conocimiento pedagógico
 * 
 * ESCALA DE LIKERT PEDAGÓGICA IMPLEMENTADA:
 * 
 * ★☆☆☆☆ (1 estrella) - POCO RELEVANTE: La experiencia aporta valor limitado
 * ★★☆☆☆ (2 estrellas) - RELEVANTE: La experiencia es útil pero común
 * ★★★☆☆ (3 estrellas) - MUY RELEVANTE: La experiencia es valiosa y aplicable
 * ★★★★☆ (4 estrellas) - EXCELENTE: La experiencia es innovadora y efectiva
 * ★★★★★ (5 estrellas) - EXCEPCIONAL: La experiencia es transformadora y replicable
 * 
 * CONTRIBUCIÓN A LA RETROALIMENTACIÓN HORIZONTAL:
 * 
 * • DEMOCRATIZACIÓN EVALUATIVA: Todos los participantes pueden evaluar experiencias
 * • TRANSPARENCIA MÉTRICA: Las calificaciones son visibles para toda la comunidad
 * • CONSENSO PROFESIONAL: Emergence natural de estándares de calidad comunitarios
 * • MOTIVACIÓN COMPARTIR: Incentiva la contribución de experiencias de alta calidad
 * 
 * RELACIÓN CON LAS 4 ÁREAS PEDAGÓGICAS:
 * 
 * - DIVERSIDAD: Evaluación de efectividad de estrategias inclusivas
 * - METODOLOGÍA: Valoración de innovaciones didácticas por efectividad probada
 * - CONVIVENCIA: Calificación de técnicas de gestión de clima escolar
 * - EVALUACIÓN: Valoración de instrumentos y enfoques evaluativos innovadores
 * 
 * IMPORTANCIA PARA EL ANÁLISIS DE DATOS:
 * 
 * 1. DATOS CUANTITATIVOS: Proporciona métricas numéricas para análisis estadístico
 * 2. VALIDACIÓN CRUZADA: Permite validar hallazgos cualitativos con datos cuantitativos
 * 3. IDENTIFICACIÓN DE PATRONES: Facilita detección de prácticas más valoradas
 * 4. SEGMENTACIÓN ANALÍTICA: Permite análisis diferenciado por nivel de valoración
 * 
 * ACCESIBILIDAD Y INCLUSIÓN:
 * El componente implementa estándares WCAG para asegurar participación de maestros
 * con diferentes capacidades, incluyendo navegación por teclado y etiquetas aria.
 * 
 * VALORES FRACCIONARIOS:
 * Soporte para promedios de calificación (ej: 3.7 estrellas), permitiendo
 * representación precisa de consenso comunitario sobre calidad de experiencias.
 * 
 * @author Investigación Doctoral - Cátedra Eduemer
 * @version 1.0.0 - Plataforma de Intercambio Pedagógico
 * @psychometric-validity Escala Likert validada para evaluación pedagógica peer-to-peer
 */

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Props del componente StarRating - Configuración del sistema evaluativo
 * 
 * @interface StarRatingProps
 * @property {number} value - Valor de calificación actual (0-5, soporta decimales para promedios)
 * @property {function} [onChange] - Callback ejecutado al cambiar calificación (solo en modo interactivo)
 * @property {boolean} [readonly] - Modo de solo lectura para mostrar calificaciones existentes
 * @property {string} [className] - Clases CSS adicionales para personalización visual
 * @property {string} [size] - Variante de tamaño (sm|md|lg) para adaptación contextual
 */
interface StarRatingProps {
  /** Valor actual de calificación (0-5, soporta valores fraccionarios para visualización) */
  value: number;
  /** Callback ejecutado cuando la calificación cambia (solo cuando no es readonly) */
  onChange?: (rating: number) => void;
  /** Indica si la calificación es de solo lectura (por defecto: false) */
  readonly?: boolean;
  /** Clases CSS adicionales para personalización */
  className?: string;
  /** Variante de tamaño para las estrellas */
  size?: "sm" | "md" | "lg";
}

/**
 * Componente StarRating - Sistema de evaluación peer-to-peer investigativo
 * 
 * Implementa un sistema de calificación por estrellas (1-5) que permite a los maestros
 * participantes evaluar la calidad, relevancia y aplicabilidad de experiencias pedagógicas
 * compartidas por sus pares en la comunidad investigativa.
 * 
 * FUNCIONES METODOLÓGICAS:
 * 1. Capturar percepciones cuantitativas sobre valor de experiencias educativas
 * 2. Generar datos métricos para análisis estadístico de consenso profesional
 * 3. Facilitar priorización automática de contenido más valorado por la comunidad
 * 4. Proporcionar retroalimentación inmediata a contribuyentes sobre recepción de sus aportes
 * 
 * CARACTERÍSTICAS INVESTIGATIVAS:
 * - Modo readonly: Para visualizar calificaciones promedio existentes
 * - Modo interactivo: Para capturar nuevas evaluaciones de participantes
 * - Soporte fraccionario: Permite representar promedios precisos (ej: 3.7/5)
 * - Accesibilidad completa: Navegación por teclado y etiquetado semántico
 * 
 * @param {StarRatingProps} props - Configuración del sistema evaluativo
 * @returns {JSX.Element} Interfaz de calificación peer-to-peer
 */
export function StarRating({
  value,
  onChange,
  readonly = false,
  className,
  size = "md"
}: StarRatingProps) {
  // Estado para preview interactivo de calificación (UX de retroalimentación inmediata)
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Normalización de valor dentro del rango psicosocial válido (0-5)
  const clampedValue = Math.max(0, Math.min(5, value));
  // Valor de visualización: prioriza hover para feedback interactivo
  const displayRating = hoverRating !== null ? hoverRating : clampedValue;

  // Variantes de tamaño adaptativas para diferentes contextos de investigación
  const sizeClasses = {
    sm: "w-4 h-4",  // Para uso en listas compactas de experiencias
    md: "w-5 h-5",  // Para evaluación principal de experiencias individuales
    lg: "w-6 h-6"   // Para destacar calificaciones en vistas de resumen
  };

  /**
   * Procesador de selección de calificación
   * 
   * Captura la evaluación cuantitativa del participante sobre la experiencia pedagógica.
   * Este dato es fundamental para el análisis de consenso profesional en la investigación.
   * 
   * @param {number} rating - Valor de calificación seleccionado (1-5)
   */
  const handleStarClick = (rating: number) => {
    if (!readonly && onChange) {
      // Registro de evaluación peer-to-peer para análisis investigativo
      onChange(rating);
    }
  };

  /**
   * Manejador de preview interactivo
   * 
   * Proporciona retroalimentación visual inmediata durante la evaluación,
   * mejorando la experiencia del participante y reduciendo errores de selección.
   * 
   * @param {number} rating - Valor de preview durante hover
   */
  const handleStarHover = (rating: number) => {
    if (!readonly) {
      // Preview visual para confirmar intención de calificación
      setHoverRating(rating);
    }
  };

  /**
   * Limpiador de estado de preview
   * 
   * Restaura la visualización al valor actual cuando el cursor abandona el componente.
   */
  const handleMouseLeave = () => {
    if (!readonly) {
      // Restaurar visualización a valor actual
      setHoverRating(null);
    }
  };

  /**
   * Manejador de navegación por teclado (accesibilidad investigativa)
   * 
   * Implementa accesibilidad completa para participantes con diferentes capacidades,
   * asegurando inclusión total en el proceso de evaluación peer-to-peer.
   * 
   * @param {React.KeyboardEvent} e - Evento de teclado
   */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (readonly) return;

    let newValue = clampedValue;
    
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        e.preventDefault();
        // Decrementar calificación (mínimo 0)
        newValue = Math.max(0, clampedValue - 1);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        e.preventDefault();
        // Incrementar calificación (máximo 5)
        newValue = Math.min(5, clampedValue + 1);
        break;
      case 'Home':
        e.preventDefault();
        // Saltar a calificación mínima
        newValue = 0;
        break;
      case 'End':
        e.preventDefault();
        // Saltar a calificación máxima
        newValue = 5;
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        // Confirmar valor actual (sin cambio)
        return;
      default:
        return;
    }

    if (onChange && newValue !== clampedValue) {
      // Registrar nueva calificación vía teclado
      onChange(newValue);
    }
  };

  /**
   * Calculador de porcentaje de relleno por estrella
   * 
   * Permite visualización precisa de calificaciones fraccionarias (promedios),
   * facilitando representación visual exacta de consenso comunitario sobre
   * calidad de experiencias pedagógicas.
   * 
   * @param {number} starIndex - Índice de la estrella (0-4)
   * @returns {number} Porcentaje de relleno (0-100)
   */
  const getStarFillPercentage = (starIndex: number): number => {
    const starPosition = starIndex + 1;
    if (displayRating >= starPosition) {
      // Estrella completamente llena
      return 100;
    } else if (displayRating > starIndex && displayRating < starPosition) {
      // Estrella parcialmente llena (para promedios fraccionarios)
      return (displayRating - starIndex) * 100;
    }
    // Estrella vacía
    return 0;
  };

  return (
    <div
      className={cn(
        "flex items-center gap-1",
        !readonly && "cursor-pointer",
        className
      )}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleKeyDown}
      // Semántica de accesibilidad para tecnologías asistivas
      role={readonly ? "img" : "slider"}
      aria-label={readonly ? `${clampedValue} de 5 estrellas` : "Calificación"}
      // Propiedades ARIA para modo interactivo (cumple WCAG 2.1)
      {...(!readonly && {
        "aria-valuemin": 0,
        "aria-valuemax": 5,
        "aria-valuenow": clampedValue,
        tabIndex: 0  // Habilitación de foco por teclado
      })}
    >
      {/* 
        GENERACIÓN DE ESCALA DE CALIFICACIÓN (1-5)
        Cada estrella representa un nivel cuantitativo de valoración pedagógica
      */}
      {Array.from({ length: 5 }, (_, index) => {
        const starRating = index + 1;  // Valor numérico de la estrella (1-5)
        const fillPercentage = getStarFillPercentage(index);  // Relleno para visualización
        const isHovered = hoverRating !== null && starRating <= hoverRating;  // Estado de preview
        const isFilled = fillPercentage > 0;  // Estado de relleno activo

        return (
          <div
            key={index}
            className={cn(
              "relative transition-all duration-150",
              !readonly && "hover-elevate rounded-sm p-0.5",
              !readonly && isHovered && "scale-110"
            )}
            onClick={() => handleStarClick(starRating)}
            onMouseEnter={() => handleStarHover(starRating)}
            aria-hidden={readonly}
            data-testid={`star-${starRating}`}
          >
            {/* 
              ESTRELLA BASE (estado vacío)
              Representa el potencial de calificación sin asignar
            */}
            <Star
              className={cn(
                sizeClasses[size],
                "transition-colors duration-150",
                readonly
                  ? "text-muted-foreground/40"  // Modo visualización solamente
                  : isHovered
                  ? "text-primary/60"           // Preview interactivo
                  : "text-muted-foreground/60"  // Estado neutral
              )}
              strokeWidth={1.5}
            />
            
            {/* 
              OVERLAY DE ESTRELLA LLENA
              Visualiza la porción de calificación asignada, incluyendo
              valores fraccionarios para representación precisa de promedios
            */}
            {fillPercentage > 0 && (
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  // Clip path dinámico para relleno preciso (permite decimales)
                  clipPath: `inset(0 ${100 - fillPercentage}% 0 0)`
                }}
              >
                <Star
                  className={cn(
                    sizeClasses[size],
                    "transition-colors duration-150",
                    readonly
                      ? "text-primary fill-primary"     // Visualización de calificación existente
                      : isHovered || isFilled
                      ? "text-primary fill-primary"     // Estado activo o preview
                      : "text-primary fill-primary"     // Estado lleno confirmado
                  )}
                  strokeWidth={1.5}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}