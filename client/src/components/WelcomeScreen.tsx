import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bot, Users, BookOpen, Heart, ClipboardCheck, ArrowRight } from 'lucide-react'
import catedraLogo from '@assets/catedra_1757866931217.jpeg'
import ualLogo from '@assets/UAL_1757867083952.png'
import teachersCollaboration from '@assets/imagenapp_1757876290156.png'

interface WelcomeScreenProps {
  onStart: () => void
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex flex-col">
      {/* Hero Image Section */}
      <div className="text-center pt-4 pb-3 sm:pt-8 sm:pb-6">
        <div className="mx-auto max-w-xs mb-6">
          <img 
            src={teachersCollaboration} 
            alt="Ciclo de retroalimentación educativa entre maestros" 
            className="w-full aspect-square object-contain drop-shadow-2xl"
            data-testid="img-hero-collaboration"
          />
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex items-start justify-center px-4 pb-4 sm:pb-8">
        <div className="max-w-4xl w-full space-y-4 sm:space-y-8">
          {/* Title Section */}
          <div className="text-center space-y-3 sm:space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl shadow-lg mb-4">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              EduBot
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Tu asistente de formación docente basada en retroalimentación horizontal significativa entre maestros de educación primaria
            </p>
          </div>
          
          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* What you can do */}
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold">¿Qué puedes hacer?</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-slate-600 dark:text-slate-300">Compartir experiencias pedagógicas</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-slate-600 dark:text-slate-300">Aprender de compañeros</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-slate-600 dark:text-slate-300">Retroalimentación con IA</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Areas */}
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold">Áreas de formación</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-purple-500 to-purple-600 text-white hover-elevate" data-testid="badge-area-diversidad">
                    <Users className="w-3 h-3 mr-2" />
                    Diversidad
                  </Badge>
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white hover-elevate" data-testid="badge-area-metodologia">
                    <BookOpen className="w-3 h-3 mr-2" />
                    Metodología
                  </Badge>
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white hover-elevate" data-testid="badge-area-convivencia">
                    <Heart className="w-3 h-3 mr-2" />
                    Convivencia
                  </Badge>
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-amber-500 to-amber-600 text-white hover-elevate" data-testid="badge-area-evaluacion">
                    <ClipboardCheck className="w-3 h-3 mr-2" />
                    Evaluación
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* AI Feature */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-primary mb-2">Inteligencia Artificial integrada</h3>
                  <p className="text-slate-600 dark:text-slate-300">
                    EduBot proporciona retroalimentación personalizada usando fuentes externas de conocimiento educativo cuando no hay experiencias previas registradas.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* CTA Button */}
          <div className="text-center">
            <Button 
              onClick={onStart}
              size="lg"
              className="text-lg rounded-2xl bg-gradient-to-r from-primary to-primary/90 shadow-xl hover-elevate"
              data-testid="button-start-chat"
            >
              Comenzar conversación
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </div>

      {/* Modern Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-6">
              <img 
                src={ualLogo} 
                alt="Universidad de Almería" 
                className="h-10 object-contain opacity-80 hover:opacity-100 transition-opacity"
                data-testid="img-ual-logo"
              />
              <img 
                src={catedraLogo} 
                alt="Cátedra Eduemer" 
                className="h-10 object-contain opacity-80 hover:opacity-100 transition-opacity"
                data-testid="img-catedra-logo"
              />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
              Programa de doctorado financiado por la Cátedra Eduemer
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}