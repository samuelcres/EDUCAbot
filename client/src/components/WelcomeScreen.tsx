import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bot, Users, BookOpen, Heart, ClipboardCheck, ArrowRight } from 'lucide-react'
import catedraLogo from '@assets/catedra_1757866931217.jpeg'
import ualLogo from '@assets/UAL_1757867083952.png'
import teachersCollaboration from '@assets/imagen_1757873882629.png'

interface WelcomeScreenProps {
  onStart: () => void
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {

  return (
    <div className="h-screen bg-gradient-to-br from-background to-muted/30 flex flex-col overflow-hidden">
      {/* Main content */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-2">
        <Card className="max-w-5xl w-full">
          <CardHeader className="text-center pb-3">
            {/* Compact hero section with image and text side by side on larger screens */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:gap-4 mb-3">
              <div className="lg:flex-1">
                <img 
                  src={teachersCollaboration} 
                  alt="Joven maestro y maestra colaborando y compartiendo conocimiento educativo" 
                  className="w-full max-w-sm mx-auto max-h-32 md:max-h-40 object-cover rounded-lg shadow-lg"
                  data-testid="img-hero-collaboration"
                />
              </div>
              <div className="lg:flex-1 lg:text-left text-center mt-4 lg:mt-0">
                <div className="mx-auto lg:mx-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-lg font-bold mb-2">
                  Bienvenido a EduBot
                </CardTitle>
                <p className="text-muted-foreground text-sm">
                  Asistente para formación docente en primaria
                </p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-3 p-4">
            {/* Two-column layout for better space usage */}
            <div className="grid lg:grid-cols-2 gap-3">
              <div className="bg-muted/50 p-3 rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-primary" />
                  ¿Qué puedes hacer?
                </h3>
                <div className="grid gap-1 text-xs">
                  <div className="flex items-start gap-2">
                    <div className="w-1 h-1 bg-primary rounded-full mt-1.5 flex-shrink-0"></div>
                    <span>Compartir experiencias</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1 h-1 bg-primary rounded-full mt-1.5 flex-shrink-0"></div>
                    <span>Aprender de compañeros</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1 h-1 bg-primary rounded-full mt-1.5 flex-shrink-0"></div>
                    <span>Retroalimentación con IA</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                  <BookOpen className="w-4 h-4 text-primary" />
                  Áreas disponibles
                </h3>
                <div className="grid grid-cols-2 gap-1">
                  <Badge variant="secondary" className="justify-center p-1 text-xs">
                    <Users className="w-2 h-2 mr-1" />
                    Diversidad
                  </Badge>
                  <Badge variant="secondary" className="justify-center p-1 text-xs">
                    <BookOpen className="w-2 h-2 mr-1" />
                    Metodología
                  </Badge>
                  <Badge variant="secondary" className="justify-center p-1 text-xs">
                    <Heart className="w-2 h-2 mr-1" />
                    Convivencia
                  </Badge>
                  <Badge variant="secondary" className="justify-center p-1 text-xs">
                    <ClipboardCheck className="w-2 h-2 mr-1" />
                    Evaluación
                  </Badge>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 border border-primary/20 p-2 rounded-lg hidden md:block">
              <div className="flex items-start gap-2">
                <div className="w-4 h-4 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-2 h-2 text-primary" />
                </div>
                <div className="text-xs">
                  <p className="font-medium text-primary mb-1">IA integrada</p>
                  <p className="text-muted-foreground">
                    Retroalimentación con fuentes externas cuando no hay experiencias previas.
                  </p>
                </div>
              </div>
            </div>

            <Button 
              onClick={onStart}
              size="lg"
              className="w-full"
              data-testid="button-start-chat"
            >
              Comenzar conversación
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Ultra-compact Footer */}
      <footer className="bg-muted/30 border-t p-2">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-3">
            <img 
              src={ualLogo} 
              alt="Universidad de Almería" 
              className="h-6 object-contain"
              data-testid="img-ual-logo"
            />
            <img 
              src={catedraLogo} 
              alt="Cátedra Eduemer" 
              className="h-6 object-contain"
              data-testid="img-catedra-logo"
            />
            <p className="text-xs text-muted-foreground hidden sm:block">
              Cátedra Eduemer
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}