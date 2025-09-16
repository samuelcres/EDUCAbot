import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { BookOpen, Users, Heart, ClipboardCheck, Calendar, User, ArrowLeft, MessageSquare, Star } from 'lucide-react'
import { StarRating } from '@/components/StarRating'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'
import { type AreaSelectionData } from './AreaSelector'
import { type Experience, type InsertRating } from '@shared/schema'

interface ExperienceListProps {
  areaData: AreaSelectionData
  mode: 'share' | 'learn'
  onBack: () => void
  onStartChat: () => void
  onSelectExperience: (experience: Experience) => void
}

const areaIcons = {
  diversidad: Users,
  metodologia: BookOpen,
  convivencia: Heart,
  evaluacion: ClipboardCheck
}

const areaNames = {
  diversidad: 'Atención a la Diversidad',
  metodologia: 'Metodología', 
  convivencia: 'Convivencia',
  evaluacion: 'Evaluación'
}

export function ExperienceList({ areaData, mode, onBack, onStartChat, onSelectExperience }: ExperienceListProps) {
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null)
  const [userRating, setUserRating] = useState<number>(0)
  const [hasRated, setHasRated] = useState<boolean>(false)
  
  const { toast } = useToast()

  // Build query URL with parameters
  const buildQueryUrl = () => {
    const params = new URLSearchParams()
    params.append('area', areaData.area)
    // In 'learn' mode, only filter by area to show all experiences
    // In other modes, include grade and subject filters
    if (mode !== 'learn') {
      if (areaData.grade) params.append('grade', areaData.grade)
      if (areaData.subject) params.append('subject', areaData.subject)
    }
    return `/api/experiences?${params.toString()}`
  }

  const { data: experiences = [], isLoading } = useQuery<Experience[]>({
    queryKey: [buildQueryUrl()],
    enabled: mode === 'learn'
  })

  // Query for average ratings of all experiences
  const experienceIds = experiences.map(exp => exp.id)
  const { data: averageRatings = {} } = useQuery<Record<string, number>>({
    queryKey: ['average-ratings', experienceIds],
    queryFn: async () => {
      if (experienceIds.length === 0) return {}
      const response = await fetch(`/api/ratings/average?experienceIds=${experienceIds.join(',')}`)
      if (!response.ok) {
        throw new Error('Failed to fetch average ratings')
      }
      return response.json()
    },
    enabled: mode === 'learn' && experiences.length > 0
  })

  // Mutation for submitting rating
  const ratingMutation = useMutation({
    mutationFn: async (ratingData: InsertRating) => {
      return apiRequest('POST', '/api/ratings', ratingData)
    },
    onSuccess: () => {
      toast({
        title: "¡Calificación enviada!",
        description: "Gracias por calificar esta experiencia.",
      })
      setHasRated(true)
      // Invalidate ratings cache to refresh average ratings
      queryClient.invalidateQueries({ queryKey: ['average-ratings'] })
    },
    onError: (error) => {
      toast({
        title: "Error al enviar calificación",
        description: "No se pudo enviar tu calificación. Inténtalo de nuevo.",
        variant: "destructive"
      })
    }
  })

  const AreaIcon = areaIcons[areaData.area as keyof typeof areaIcons] || BookOpen
  const areaName = areaNames[areaData.area as keyof typeof areaNames] || areaData.area

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleExperienceClick = (experience: Experience) => {
    setSelectedExperience(experience)
    // Reset rating state when selecting a new experience
    setUserRating(0)
    setHasRated(false)
  }

  const handleStartWithExperience = () => {
    if (selectedExperience) {
      onSelectExperience(selectedExperience)
    }
  }

  const handleRatingSubmit = () => {
    if (selectedExperience && userRating > 0) {
      ratingMutation.mutate({
        experienceId: selectedExperience.id,
        rating: userRating
        // userId omitted for anonymous ratings
      })
    }
  }

  if (isLoading) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando experiencias...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <AreaIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Experiencias en {areaName}</CardTitle>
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
          <p className="text-muted-foreground">
            {experiences.length === 0 
              ? 'No hay experiencias registradas para esta área con los filtros seleccionados.'
              : `${experiences.length} experiencia${experiences.length === 1 ? '' : 's'} encontrada${experiences.length === 1 ? '' : 's'}`
            }
          </p>
        </CardHeader>
      </Card>

      {experiences.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">¡Sé el primero en compartir!</h3>
            <p className="text-muted-foreground mb-4">
              No hay experiencias registradas para esta área todavía. ¿Te gustaría compartir la tuya?
            </p>
            <Button onClick={onStartChat} data-testid="button-start-empty-chat">
              Empezar conversación
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Experience List */}
          <div className="grid gap-4">
            {experiences.map((experience: Experience) => (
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
                        {experience.content}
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
                      {/* Average Rating Display */}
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
                    {selectedExperience?.id === experience.id && (
                      <div className="flex-shrink-0">
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-primary-foreground rounded-full"></div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedExperience && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-primary" />
                  <span className="font-medium text-sm">Experiencia seleccionada</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Discutirás sobre: <strong>{selectedExperience.title}</strong>
                </p>

                {/* Interactive Rating Section */}
                {!hasRated && (
                  <div className="border-t pt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-primary" />
                      <span className="font-medium text-sm">Califica esta experiencia (opcional)</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      Tu calificación ayuda a otros docentes a encontrar experiencias valiosas
                    </p>
                    <div className="flex items-center gap-3">
                      <StarRating
                        value={userRating}
                        onChange={setUserRating}
                        readonly={false}
                        size="md"
                        data-testid="interactive-rating"
                      />
                      {userRating > 0 && (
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
                            'Enviar calificación'
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                )}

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

                <Button onClick={handleStartWithExperience} className="w-full" data-testid="button-start-with-experience">
                  Iniciar conversación sobre esta experiencia
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button 
          variant="outline" 
          onClick={onBack}
          className="flex-1"
          data-testid="button-back-to-area"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Button 
          onClick={onStartChat}
          className="flex-1"
          data-testid="button-start-general-chat"
        >
          Conversación general
        </Button>
      </div>
    </div>
  )
}