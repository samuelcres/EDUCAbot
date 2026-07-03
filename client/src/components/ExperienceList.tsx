/**
 * @fileoverview ExperienceList - Componente central para la metodología de investigación doctoral
 * 
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL:
 * =================================
 * Este componente es CRUCIAL para la metodología de la tesis doctoral sobre intercambio 
 * de conocimiento pedagógico entre maestros. Facilita el proceso de ACCEDER, VALORAR y 
 * SELECCIONAR experiencias pedagógicas de pares en las 4 áreas específicas de investigación:
 * - Atención a la Diversidad
 * - Metodología 
 * - Convivencia
 * - Evaluación
 * 
 * IMPORTANCIA METODOLÓGICA:
 * - Permite la evaluación horizontal entre maestros (peer assessment)
 * - Facilita el acceso democrático al repositorio pedagógico compartido
 * - Genera datos cuantitativos para análisis de efectividad pedagógica
 * - Fomenta la reflexión pedagógica colaborativa
 * - Sostiene la construcción social del conocimiento educativo
 * 
 * @author Sistema de Investigación Doctoral
 * @version 1.0.0
 * @since 2024
 */

import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BookOpen, Users, Heart, ClipboardCheck, Calendar, ArrowLeft, MessageSquare, Star, ArrowUpDown, SortAsc, SortDesc, Eye, Search, X } from 'lucide-react'
import { StarRating } from '@/components/StarRating'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'
import { type AreaSelectionData } from './AreaSelector'
import { type Experience, type InsertRating } from '@shared/schema'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'

/**
 * @interface ExperienceListProps
 * @description Props para el componente ExperienceList en el contexto de investigación doctoral
 * 
 * RELEVANCIA INVESTIGATIVA:
 * Estas props definen el contexto específico de cada sesión de investigación,
 * permitiendo el análisis diferenciado según área pedagógica y modalidad de uso.
 */
interface ExperienceListProps {
  /** 
   * @prop areaData - Datos del área pedagógica seleccionada 
   * CONTEXTO DOCTORAL: Define el dominio específico de conocimiento pedagógico
   * bajo análisis (diversidad, metodología, convivencia, evaluación)
   */
  areaData: AreaSelectionData
  
  /** 
   * @prop mode - Modalidad de uso fundamental para la metodología de investigación
   * DIFERENCIACIÓN CRÍTICA:
   * - 'share': Modo de contribución al repositorio pedagógico
   * - 'learn': Modo de acceso y valoración del conocimiento compartido
   */
  mode: 'share' | 'learn'
  
  /** @prop onBack - Handler para navegación hacia selección de área */
  onBack: () => void
  
  /** @prop onStartChat - Handler para iniciar conversación pedagógica general */
  onStartChat: () => void
  
  /** @prop onSelectExperience - Handler para seleccionar experiencia específica para análisis */
  onSelectExperience: (experience: Experience) => void
}

/**
 * @constant areaIcons
 * @description Mapeo visual de las 4 áreas específicas de investigación doctoral
 * 
 * JUSTIFICACIÓN METODOLÓGICA:
 * La iconografía facilita la identificación rápida y mejora la experiencia de usuario
 * en el proceso investigativo, reduciendo la carga cognitiva del maestro participante.
 */
const areaIcons = {
  diversidad: Users,      // Representa la inclusión y atención personalizada
  metodologia: BookOpen,  // Simboliza las estrategias didácticas y pedagógicas
  convivencia: Heart,     // Refleja las relaciones interpersonales en el aula
  evaluacion: ClipboardCheck // Indica los procesos de valoración del aprendizaje
}

/**
 * @constant areaNames
 * @description Nombres completos de las áreas de investigación para mostrar al usuario
 * 
 * RELEVANCIA ACADÉMICA:
 * Estas denominaciones corresponden a las dimensiones centrales identificadas
 * en la revisión de literatura sobre competencias docentes en educación primaria.
 */
const areaNames = {
  diversidad: 'Atención a la Diversidad',
  metodologia: 'Metodología', 
  convivencia: 'Convivencia',
  evaluacion: 'Evaluación'
}

/**
 * @component ExperienceList
 * @description Componente central para gestión de experiencias pedagógicas en investigación doctoral
 * 
 * FUNCIONALIDAD INVESTIGATIVA PRINCIPAL:
 * - Acceso democrático al repositorio pedagógico compartido
 * - Sistema de valoración horizontal entre pares (1-5 estrellas)
 * - Filtrado inteligente por área, grado y materia
 * - Interfaz para análisis profundo de experiencias seleccionadas
 * - Captura de datos para análisis cuantitativo de efectividad
 * 
 * CONTRIBUCIÓN A LA METODOLOGÍA:
 * Este componente materializa el proceso de intercambio de conocimiento
 * pedagógico, facilitando tanto la consulta como la evaluación de experiencias,
 * elementos fundamentales para validar la hipótesis doctoral sobre aprendizaje colaborativo.
 */
export function ExperienceList({ areaData, mode, onBack, onStartChat, onSelectExperience }: ExperienceListProps) {
  
  // ===================================
  // ESTADO DEL COMPONENTE - INVESTIGACIÓN DOCTORAL
  // ===================================
  
  /**
   * @state selectedExperience
   * @description Experiencia pedagógica seleccionada para análisis detallado
   * 
   * IMPORTANCIA METODOLÓGICA:
   * Permite el enfoque específico en una experiencia, facilitando la reflexión
   * profunda y la evaluación contextualizada por parte del maestro investigador.
   */
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null)

  /**
   * @state sortBy
   * @description Criterio de ordenación para experiencias
   */
  const [sortBy, setSortBy] = useState<'date' | 'rating'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [userRating, setUserRating] = useState<number>(0)
  const [hasRated, setHasRated] = useState<boolean>(false)
  const [searchText, setSearchText] = useState<string>('')
  const [previewExperience, setPreviewExperience] = useState<Experience | null>(null)
  const [userComment, setUserComment] = useState<string>('')
  
  /**
   * @hook toast
   * @description Sistema de retroalimentación para mejorar UX investigativa
   * 
   * EXPERIENCIA DEL PARTICIPANTE:
   * Proporciona confirmación inmediata de acciones, reduciendo incertidumbre
   * y mejorando la satisfacción del maestro participante en el proceso investigativo.
   */
  const { toast } = useToast()

  // ===================================
  // LÓGICA DE CONSULTAS - ACCESO AL REPOSITORIO PEDAGÓGICO
  // ===================================

  /**
   * @function buildQueryUrl
   * @description Construcción inteligente de filtros por área, grado y materia
   * 
   * DIFERENCIACIÓN METODOLÓGICA CRÍTICA:
   * - Modo 'learn': Solo filtra por área para maximizar exposición a experiencias diversas
   * - Otros modos: Aplica filtros específicos (grado, materia) para contexto preciso
   * 
   * JUSTIFICACIÓN INVESTIGATIVA:
   * Esta diferenciación permite balancear la especificidad contextual con la 
   * diversidad de experiencias, optimizando el aprendizaje horizontal entre maestros.
   * 
   * @returns {string} URL con parámetros de consulta para filtrado específico
   */
  const buildQueryUrl = () => {
    const params = new URLSearchParams()
    
    // Filtro base: área pedagógica siempre presente para mantener coherencia temática
    params.append('area', areaData.area)
    
    // Filtros contextuales: aplicados solo en modos específicos
    // METODOLOGÍA: En modo 'learn' se prioriza la diversidad sobre especificidad
    if (mode !== 'learn') {
      if (areaData.grade) params.append('grade', areaData.grade)
      if (areaData.subject) params.append('subject', areaData.subject)
    }
    
    return `/api/experiences?${params.toString()}`
  }

  /**
   * @query experiencias
   * @description Acceso al repositorio pedagógico compartido
   * 
   * BACKBONE INVESTIGATIVO:
   * Esta consulta proporciona acceso democrático al conocimiento pedagógico
   * acumulado, permitiendo a cada maestro beneficiarse de la experiencia colectiva.
   * 
   * CONFIGURACIÓN METODOLÓGICA:
   * - Habilitado solo en modo 'learn' para optimizar recursos
   * - Cache inteligente para mejorar experiencia de usuario
   * - Manejo de estados de carga para robustez investigativa
   */
  const { data: experiences = [], isLoading } = useQuery<Experience[]>({
    queryKey: [buildQueryUrl()],
    enabled: mode === 'learn' // Optimización: solo consulta cuando es necesario para la investigación
  })

  /**
   * @query valoraciones_promedio
   * @description Obtención de valoraciones promedio para análisis cuantitativo
   * 
   * MÉTRICAS DE EFECTIVIDAD PEDAGÓGICA:
   * Proporciona datos agregados sobre la percepción colectiva de efectividad,
   * facilitando la identificación de experiencias más valoradas por los pares.
   * 
   * DEPENDENCIA INTELIGENTE:
   * Solo se ejecuta cuando hay experiencias disponibles y en modo 'learn',
   * optimizando el uso de recursos durante la investigación.
   */
  const experienceIds = experiences.map(exp => exp.id)
  const { data: averageRatings = {} } = useQuery<Record<string, number>>({
    queryKey: ['average-ratings', experienceIds],
    queryFn: async () => {
      // Validación: evita consultas innecesarias si no hay experiencias
      if (experienceIds.length === 0) return {}
      
      // Consulta a endpoint específico para métricas agregadas
      const response = await fetch(`/api/ratings/average?experienceIds=${experienceIds.join(',')}`)
      if (!response.ok) {
        throw new Error('Error al obtener valoraciones promedio para análisis')
      }
      return response.json()
    },
    enabled: mode === 'learn' && experiences.length > 0 // Optimización inteligente
  })

  // ===================================
  // MUTACIÓN DE CALIFICACIONES - RETROALIMENTACIÓN HORIZONTAL
  // ===================================

  /**
   * @mutation ratingMutation
   * @description Proceso de retroalimentación horizontal entre maestros
   * 
   * NÚCLEO DE LA EVALUACIÓN ENTRE PARES:
   * Esta mutación materializa el intercambio evaluativo entre docentes,
   * capturando percepciones de efectividad pedagógica para análisis posterior.
   * 
   * MANEJO INVESTIGATIVO DE ESTADOS:
   * - Éxito: Confirmación y actualización de datos agregados
   * - Error: Preservación de la experiencia del participante con mensaje claro
   */
  const ratingMutation = useMutation({
    mutationFn: async (ratingData: InsertRating) => {
      return apiRequest('POST', '/api/ratings', ratingData)
    },
    
    /**
     * @callback onSuccess
     * @description Manejo de éxito en el contexto de investigación académica
     * 
     * ACCIONES POST-CALIFICACIÓN:
     * 1. Confirmación positiva al participante (mejora UX investigativa)
     * 2. Actualización de estado local para evitar re-calificaciones
     * 3. Invalidación de cache para datos actualizados en tiempo real
     */
    onSuccess: () => {
      toast({
        title: "¡Calificación enviada!",
        description: "Gracias por calificar esta experiencia.",
      })
      setHasRated(true) // Control de integridad investigativa
      
      // ACTUALIZACIÓN DE MÉTRICAS: Garantiza datos actualizados para otros usuarios
      queryClient.invalidateQueries({ queryKey: ['average-ratings'] })
    },
    
    /**
     * @callback onError
     * @description Manejo de errores preservando la experiencia investigativa
     * 
     * CONTINUIDAD METODOLÓGICA:
     * Los errores se manejan de forma que no interrumpan el flujo investigativo,
     * proporcionando información clara para que el maestro pueda reintentar.
     */
    onError: (error) => {
      toast({
        title: "Error al enviar calificación",
        description: "No se pudo enviar tu calificación. Inténtalo de nuevo.",
        variant: "destructive"
      })
    }
  })

  // ===================================
  // UTILIDADES DE PRESENTACIÓN
  // ===================================

  /**
   * @function AreaIcon, areaName
   * @description Resolución dinámica de iconos y nombres para las áreas de investigación
   * 
   * CONSISTENCIA VISUAL:
   * Garantiza representación coherente de las 4 áreas específicas de investigación
   * doctoral, con fallback seguro para casos no contemplados.
   */
  const AreaIcon = areaIcons[areaData.area as keyof typeof areaIcons] || BookOpen
  const areaName = areaNames[areaData.area as keyof typeof areaNames] || areaData.area

  /**
   * @function formatDate
   * @description Formateo de fechas en español para contexto cultural apropiado
   * 
   * LOCALIZACIÓN INVESTIGATIVA:
   * Presenta las fechas en formato comprensible para maestros hispanohablantes,
   * mejorando la accesibilidad y comprensión temporal de las experiencias.
   */
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // ===================================
  // INTERACCIONES DEL USUARIO - INVESTIGACIÓN DOCTORAL
  // ===================================

  /**
   * @function handleExperienceClick
   * @description Selección de experiencia para análisis profundo
   * 
   * ENFOQUE INVESTIGATIVO:
   * Permite al maestro concentrarse en una experiencia específica,
   * facilitando la reflexión pedagógica profunda y la evaluación contextualizada.
   * 
   * RESET DE ESTADO:
   * Reinicia estados de valoración para garantizar evaluación independiente
   * de cada experiencia seleccionada.
   * 
   * @param {Experience} experience - Experiencia pedagógica seleccionada
   */
  const handleExperienceClick = (experience: Experience) => {
    setSelectedExperience(experience)
    setUserRating(0)
    setHasRated(false)
    setUserComment('')
  }

  /**
   * @function handleStartWithExperience
   * @description Inicialización de conversación basada en experiencia específica
   * 
   * METODOLOGÍA DE ANÁLISIS PROFUNDO:
   * Facilita la transición hacia el análisis conversacional detallado,
   * manteniendo el contexto de la experiencia seleccionada para continuidad investigativa.
   */
  const handleStartWithExperience = () => {
    if (selectedExperience) {
      onSelectExperience(selectedExperience)
    }
  }

  /**
   * @function handleRatingSubmit
   * @description Captura de valoración de efectividad pedagógica
   * 
   * PROCESO DE EVALUACIÓN ENTRE PARES:
   * Ejecuta la mutación de calificación solo con datos válidos,
   * contribuyendo al sistema de métricas agregadas para análisis posterior.
   * 
   * VALIDACIÓN INVESTIGATIVA:
   * Asegura que solo se envíen valoraciones válidas (rating > 0) con experiencia seleccionada.
   */
  const handleRatingSubmit = () => {
    if (selectedExperience && userRating > 0) {
      ratingMutation.mutate({
        experienceId: selectedExperience.id,
        rating: userRating,
        comment: userComment.trim() || undefined,
      })
    }
  }

  // ===================================
  // LÓGICA DE RENDERIZADO - EXPERIENCIA INVESTIGATIVA
  // ===================================

  /**
   * ESTADO DE CARGA - ROBUSTEZ INVESTIGATIVA:
   * Manejo elegante del estado de carga para mantener la confianza
   * del participante durante la consulta al repositorio pedagógico.
   */
  const searchFiltered = searchText.trim()
    ? experiences.filter((e) => {
        const q = searchText.toLowerCase()
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          (e.description ?? '').toLowerCase().includes(q) ||
          (e.objectives ?? '').toLowerCase().includes(q) ||
          (e.methodology ?? '').toLowerCase().includes(q) ||
          (e.results ?? '').toLowerCase().includes(q)
        )
      })
    : experiences

  const sortedExperiences = [...searchFiltered].sort((a, b) => {
    if (sortBy === 'date') {
      const dateA = new Date(a.createdAt || '').getTime()
      const dateB = new Date(b.createdAt || '').getTime()
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB
    } else if (sortBy === 'rating') {
      const ratingA = averageRatings[a.id] || 0
      const ratingB = averageRatings[b.id] || 0
      return sortOrder === 'desc' ? ratingB - ratingA : ratingA - ratingB
    }
    return 0
  })

  if (isLoading) {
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
        <div className="relative z-30 min-h-screen flex items-center justify-center p-4">
          <Card className="max-w-2xl mx-auto bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Cargando experiencias...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <>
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
      <div className="relative z-30 w-full sm:max-w-2xl sm:mx-auto space-y-4 sm:space-y-6 px-0 sm:px-4 pt-4 pb-4 min-h-screen flex flex-col">
      
      {/* ===================================
          ENCABEZADO - CONTEXTO DEL ÁREA DE INVESTIGACIÓN
          =================================== */}
      <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            {/* Icono representativo del área pedagógica */}
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <AreaIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Experiencias en {areaName}</CardTitle>
              {/* Filtros aplicados: información contextual para el investigador */}
              <div className="flex gap-2 mt-1">
                {areaData.grade && (
                  <Badge variant="outline">{areaData.grade}º Primaria</Badge>
                )}
                {areaData.subject && (
                  <Badge variant="outline">{areaData.subject}</Badge>
                )}
              </div>
            </div>
          </div>
          
          {/* Información cuantitativa para contexto investigativo */}
          <p className="text-muted-foreground">
            {experiences.length === 0 
              ? 'No hay experiencias registradas para esta área con los filtros seleccionados.'
              : `${experiences.length} experiencia${experiences.length === 1 ? '' : 's'} encontrada${experiences.length === 1 ? '' : 's'}`
            }
          </p>
          
          {/* Búsqueda de texto */}
          {experiences.length > 0 && (
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Buscar por título o contenido..."
                className="pl-9 pr-8"
                data-testid="input-search-experiences"
              />
              {searchText && (
                <button
                  onClick={() => setSearchText('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Controles de ordenación */}
          {experiences.length > 0 && (
            <div className="flex flex-wrap gap-4 items-center pt-2 border-t">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4" />
                <span className="text-sm font-medium">Ordenar por:</span>
              </div>
              <Select value={sortBy} onValueChange={(value: 'date' | 'rating') => setSortBy(value)}>
                <SelectTrigger className="w-40" data-testid="select-sort-by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Fecha de creación</SelectItem>
                  <SelectItem value="rating">Valoración</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortOrder} onValueChange={(value: 'asc' | 'desc') => setSortOrder(value)}>
                <SelectTrigger className="w-36" data-testid="select-sort-order">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">
                    {sortBy === 'date' ? 'Más reciente' : 'Mejor valorada'}
                    <SortDesc className="w-4 h-4 ml-1" />
                  </SelectItem>
                  <SelectItem value="asc">
                    {sortBy === 'date' ? 'Más antigua' : 'Peor valorada'}
                    <SortAsc className="w-4 h-4 ml-1" />
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardHeader>
      </Card>

      {/* ===================================
          CONTENIDO PRINCIPAL - REPOSITORIO PEDAGÓGICO
          =================================== */}
      
      {/* ESTADO VACÍO - MOTIVACIÓN PARA CONTRIBUCIÓN */}
      {experiences.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">¡Sé el primero en compartir!</h3>
            <p className="text-muted-foreground mb-4">
              No hay experiencias registradas para esta área todavía. ¿Te gustaría compartir la tuya?
            </p>
            {/* Call-to-action para iniciar contribución al repositorio */}
            <Button onClick={onStartChat} data-testid="button-start-empty-chat">
              Empezar conversación
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* ===================================
              LISTA DE EXPERIENCIAS - REPOSITORIO PEDAGÓGICO COMPARTIDO
              =================================== */}
          <div className="grid gap-4">
            {sortedExperiences.map((experience: Experience) => (
              <Card 
                key={experience.id} 
                className={`cursor-pointer transition-all hover-elevate ${
                  selectedExperience?.id === experience.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => handleExperienceClick(experience)}
                data-testid={`experience-card-${experience.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                        {experience.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-3 line-clamp-3">
                        {experience.description || experience.content}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(experience.createdAt)}
                        </div>
                        {experience.grade && (
                          <div>{experience.grade}º Primaria</div>
                        )}
                        {experience.subject && (
                          <div className="truncate">{experience.subject}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <StarRating 
                          value={averageRatings[experience.id] || 0}
                          readonly={true}
                          size="sm"
                          data-testid={`experience-rating-${experience.id}`}
                        />
                        <span className="text-xs text-muted-foreground">
                          {averageRatings[experience.id] 
                            ? `${averageRatings[experience.id].toFixed(1)}/5`
                            : 'Sin calificaciones'
                          }
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      {/* Botón previsualización completa */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          setPreviewExperience(experience)
                        }}
                        data-testid={`button-preview-${experience.id}`}
                        className="gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        Ver más
                      </Button>

                      {selectedExperience?.id === experience.id && (
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-primary-foreground rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* ===================================
              PANEL DE EXPERIENCIA SELECCIONADA - ANÁLISIS PROFUNDO
              =================================== */}
          {selectedExperience && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-primary" />
                  <span className="font-medium text-sm">Experiencia seleccionada</span>
                </div>
                
                <p className="text-sm font-medium">{selectedExperience.title}</p>

                {/* Campos estructurados de la experiencia */}
                {(selectedExperience.description || selectedExperience.objectives || selectedExperience.methodology || selectedExperience.results) ? (
                  <div className="space-y-3 text-sm">
                    {selectedExperience.description && (
                      <div>
                        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">Descripción y justificación</span>
                        <p className="mt-1 text-muted-foreground line-clamp-3">{selectedExperience.description}</p>
                      </div>
                    )}
                    {selectedExperience.objectives && (
                      <div>
                        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">Objetivos</span>
                        <p className="mt-1 text-muted-foreground line-clamp-2">{selectedExperience.objectives}</p>
                      </div>
                    )}
                    {selectedExperience.methodology && (
                      <div>
                        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">Metodología</span>
                        <p className="mt-1 text-muted-foreground line-clamp-2">{selectedExperience.methodology}</p>
                      </div>
                    )}
                    {selectedExperience.results && (
                      <div>
                        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">Resultados</span>
                        <p className="mt-1 text-muted-foreground line-clamp-2">{selectedExperience.results}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {selectedExperience.content}
                  </p>
                )}

                {/* ===================================
                    SECCIÓN DE CALIFICACIÓN INTERACTIVA - EVALUACIÓN ENTRE PARES
                    =================================== */}
                {!hasRated && (
                  <div className="border-t pt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-primary" />
                      <span className="font-medium text-sm">Califica esta experiencia (opcional)</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Tu calificación ayuda a otros docentes a encontrar experiencias valiosas
                    </p>
                    <StarRating
                      value={userRating}
                      onChange={setUserRating}
                      readonly={false}
                      size="md"
                      data-testid="interactive-rating"
                    />

                    {/* Campo de comentario cualitativo */}
                    {userRating > 0 && (
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground">
                          Añade un comentario (opcional):
                        </label>
                        <Textarea
                          value={userComment}
                          onChange={(e) => setUserComment(e.target.value)}
                          placeholder="¿Qué te ha parecido útil de esta experiencia? ¿En qué contexto la aplicarías?"
                          className="text-sm resize-none"
                          rows={3}
                          data-testid="textarea-rating-comment"
                        />
                        <Button
                          onClick={handleRatingSubmit}
                          disabled={ratingMutation.isPending}
                          size="sm"
                          data-testid="button-submit-rating"
                        >
                          {ratingMutation.isPending ? (
                            <>
                              <div className="animate-spin w-3 h-3 border border-current border-t-transparent rounded-full mr-2"></div>
                              Enviando...
                            </>
                          ) : (
                            'Enviar valoración'
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Confirmación post-calificación para continuidad investigativa */}
                {hasRated && (
                  <div className="border-t pt-4">
                    <div className="flex items-center gap-2 text-green-600">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm font-medium">¡Calificación enviada!</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Gracias por calificar esta experiencia
                    </p>
                  </div>
                )}

                {/* Call-to-action principal para análisis conversacional */}
                <Button onClick={handleStartWithExperience} className="w-full" data-testid="button-start-with-experience">
                  Iniciar conversación sobre esta experiencia
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* ===================================
          ACCIONES DE NAVEGACIÓN - CONTINUIDAD INVESTIGATIVA
          =================================== */}
      <div className="flex gap-3 pt-4">
        {/* Navegación hacia atrás manteniendo contexto */}
        <Button 
          variant="outline" 
          onClick={onBack}
          className="flex-1"
          data-testid="button-back-to-area"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        
        {/* Opción de conversación general sin experiencia específica */}
        <Button 
          onClick={onStartChat}
          className="flex-1"
          data-testid="button-start-general-chat"
        >
          Conversación general
        </Button>
      </div>
      
      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4">
        <div className="text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">EDUCAbot</p>
        </div>
      </footer>
      </div>
    </div>

    {/* Modal de previsualización ampliada */}
    <Dialog open={!!previewExperience} onOpenChange={(open) => !open && setPreviewExperience(null)}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-6">{previewExperience?.title}</DialogTitle>
          <DialogDescription className="flex flex-wrap gap-2 pt-1">
            {previewExperience?.grade && (
              <Badge variant="outline">{previewExperience.grade}º Primaria</Badge>
            )}
            {previewExperience?.subject && (
              <Badge variant="outline">{previewExperience.subject}</Badge>
            )}
            {previewExperience?.createdAt && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(previewExperience.createdAt)}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2 space-y-4">
          {/* Campos estructurados en el modal de previsualización */}
          {(previewExperience?.description || previewExperience?.objectives || previewExperience?.methodology || previewExperience?.results) ? (
            <div className="space-y-4">
              {previewExperience.description && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Descripción y justificación</p>
                  <p className="text-sm leading-relaxed">{previewExperience.description}</p>
                </div>
              )}
              {previewExperience.objectives && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Objetivos pretendidos</p>
                  <p className="text-sm leading-relaxed">{previewExperience.objectives}</p>
                </div>
              )}
              {previewExperience.methodology && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Metodología empleada</p>
                  <p className="text-sm leading-relaxed">{previewExperience.methodology}</p>
                </div>
              )}
              {previewExperience.results && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Resultados obtenidos</p>
                  <p className="text-sm leading-relaxed">{previewExperience.results}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {previewExperience?.content}
            </p>
          )}
          {previewExperience && averageRatings[previewExperience.id] && (
            <div className="flex items-center gap-2 pt-2 border-t">
              <StarRating value={averageRatings[previewExperience.id]} readonly size="sm" />
              <span className="text-xs text-muted-foreground">
                {averageRatings[previewExperience.id].toFixed(1)}/5
              </span>
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setPreviewExperience(null)}
            >
              Cerrar
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                if (previewExperience) {
                  handleExperienceClick(previewExperience)
                  setPreviewExperience(null)
                }
              }}
            >
              Seleccionar experiencia
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  )
}