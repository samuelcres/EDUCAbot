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
      <CardHeader className="text-center pb-2 sm:pb-4">
        <div className="mb-2 sm:mb-3">
          <img 
            src={teachersCollaboration} 
            alt="Ciclo de retroalimentación educativa" 
            className="w-16 h-12 sm:w-20 sm:h-14 object-cover rounded mx-auto mb-2"
            data-testid="img-small-collaboration"
          />
        </div>
        <CardTitle className="text-lg sm:text-xl font-semibold">¿Qué te gustaría hacer hoy?</CardTitle>
        <p className="text-sm sm:text-base text-muted-foreground">
          Comparte tu experiencia o aprende de otros
        </p>
      </CardHeader>
      
      <CardContent className="space-y-1 sm:space-y-2">
        <div className="grid gap-2 sm:gap-3">
          <Button
            variant="outline"
            className="h-auto p-2 sm:p-4 hover-elevate active-elevate-2"
            onClick={() => onChoice('share')}
            data-testid="button-choice-share"
          >
            <div className="flex items-center gap-2 sm:gap-3 w-full">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Share2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-semibold text-sm sm:text-base">Compartir mi experiencia</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Aporta tu conocimiento pedagógico
                </p>
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto p-2 sm:p-4 hover-elevate active-elevate-2"
            onClick={() => onChoice('learn')}
            data-testid="button-choice-learn"
          >
            <div className="flex items-center gap-2 sm:gap-3 w-full">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-accent-foreground" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-semibold text-sm sm:text-base">Aprender de otros</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Descubre experiencias de compañeros
                </p>
              </div>
            </div>
          </Button>
        </div>

        <div className="bg-muted/50 p-2 sm:p-3 rounded-lg mt-2 sm:mt-3">
          <div className="flex items-center gap-1.5 mb-1">
            <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
            <span className="font-medium text-xs sm:text-sm">Áreas disponibles:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 sm:gap-1 text-xs text-muted-foreground">
            <span>• Atención a la Diversidad</span>
            <span>• Metodología</span>
            <span>• Convivencia</span>
            <span>• Evaluación</span>
          </div>
        </div>

        <div className="flex justify-center pt-2 sm:pt-3">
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