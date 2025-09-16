import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, Users, Share2, Search, ArrowLeft } from 'lucide-react'
import teachersCollaboration from '@assets/imagenapp_1757876290156.png'

interface ChoiceSelectorProps {
  onChoice: (choice: 'share' | 'learn') => void
  onBack: () => void
}

export function ChoiceSelector({ onChoice, onBack }: ChoiceSelectorProps) {
  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mb-4">
          <img 
            src={teachersCollaboration} 
            alt="Ciclo de retroalimentación educativa" 
            className="w-24 h-16 object-cover rounded mx-auto mb-4"
            data-testid="img-small-collaboration"
          />
        </div>
        <CardTitle className="text-xl font-semibold">¿Qué te gustaría hacer hoy?</CardTitle>
        <p className="text-muted-foreground">
          Elige si quieres compartir tu experiencia o aprender de otros compañeros
        </p>
      </CardHeader>
      
      <CardContent className="space-y-3 sm:space-y-4">
        <div className="grid gap-4">
          <Button
            variant="outline"
            className="h-auto p-4 sm:p-6 hover-elevate active-elevate-2"
            onClick={() => onChoice('share')}
            data-testid="button-choice-share"
          >
            <div className="flex items-center gap-4 w-full">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Share2 className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-semibold text-base">Compartir mi experiencia</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Aporta tu conocimiento y experiencias pedagógicas para ayudar a otros maestros
                </p>
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto p-4 sm:p-6 hover-elevate active-elevate-2"
            onClick={() => onChoice('learn')}
            data-testid="button-choice-learn"
          >
            <div className="flex items-center gap-4 w-full">
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Search className="w-6 h-6 text-accent-foreground" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-semibold text-base">Aprender de otros</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Descubre experiencias y metodologías compartidas por compañeros maestros
                </p>
              </div>
            </div>
          </Button>
        </div>

        <div className="bg-muted/50 p-3 sm:p-4 rounded-lg mt-4 sm:mt-6">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-primary" />
            <span className="font-medium text-sm">Áreas disponibles:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2 text-xs text-muted-foreground">
            <span>• Atención a la Diversidad</span>
            <span>• Metodología</span>
            <span>• Convivencia</span>
            <span>• Evaluación</span>
          </div>
        </div>

        <div className="flex justify-center pt-3 sm:pt-4">
          <Button 
            variant="outline" 
            onClick={onBack}
            className="flex-1"
            data-testid="button-back-from-choice"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}