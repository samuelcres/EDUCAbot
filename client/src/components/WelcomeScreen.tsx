import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Bot, Users, BookOpen, Heart, ClipboardCheck, ArrowRight } from 'lucide-react'
import catedraLogo from '@assets/catedra_1757866931217.jpeg'
import ualLogo from '@assets/UAL_1757867083952.png'

interface WelcomeScreenProps {
  onStart: () => void
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [dataProtectionAccepted, setDataProtectionAccepted] = useState(false)

  const handleStart = () => {
    if (dataProtectionAccepted) {
      onStart()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 flex flex-col">
      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">
              Bienvenido a EduBot
            </CardTitle>
            <p className="text-muted-foreground text-lg">
              Tu asistente inteligente para la formación docente en educación primaria
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-muted/50 p-6 rounded-lg">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                ¿Qué puedes hacer aquí?
              </h3>
              <div className="grid gap-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <span>Compartir tus experiencias pedagógicas con otros maestros</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <span>Aprender de las experiencias de tus compañeros</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <span>Obtener retroalimentación personalizada usando IA</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <span>Explorar metodologías innovadoras para el aula</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Áreas de formación disponibles
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <Badge variant="secondary" className="justify-center p-2">
                  <Users className="w-3 h-3 mr-1" />
                  Atención a la Diversidad
                </Badge>
                <Badge variant="secondary" className="justify-center p-2">
                  <BookOpen className="w-3 h-3 mr-1" />
                  Metodología
                </Badge>
                <Badge variant="secondary" className="justify-center p-2">
                  <Heart className="w-3 h-3 mr-1" />
                  Convivencia
                </Badge>
                <Badge variant="secondary" className="justify-center p-2">
                  <ClipboardCheck className="w-3 h-3 mr-1" />
                  Evaluación
                </Badge>
              </div>
            </div>

            <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-3 h-3 text-primary" />
                </div>
                <div className="text-sm">
                  <p className="font-medium text-primary mb-1">Inteligencia Artificial integrada</p>
                  <p className="text-muted-foreground">
                    Cuando no hay experiencias previas registradas, EduBot puede proporcionarte 
                    retroalimentación usando fuentes externas de conocimiento educativo.
                  </p>
                </div>
              </div>
            </div>

            {/* Data Protection Checkbox */}
            <div className="bg-muted/30 border border-muted-foreground/20 p-4 rounded-lg space-y-3">
              <div className="flex items-start gap-3">
                <Checkbox 
                  id="data-protection" 
                  checked={dataProtectionAccepted}
                  onCheckedChange={(checked) => setDataProtectionAccepted(checked === true)}
                  data-testid="checkbox-data-protection"
                />
                <div className="text-sm text-muted-foreground leading-relaxed">
                  <p className="font-medium mb-2">Protección de datos</p>
                  <label htmlFor="data-protection" className="cursor-pointer">
                    Acepto que mi aportación sea almacenada en esta plataforma con fines exclusivamente docentes y de intercambio profesional entre maestros/as. Declaro que no incluiré datos personales de alumnos ni de terceros. El tratamiento se realiza conforme al RGPD y la LOPDGDD, registrándose únicamente mis datos identificativos básicos (usuario corporativo y correo electrónico) para la autoría de la aportación. Este texto cumple con:
                  </label>
                  <ul className="mt-2 ml-4 list-disc space-y-1 text-xs">
                    <li>Transparencia: informa de qué se guarda, solo la necesaria.</li>
                    <li>Limitación de la finalidad: uso docente y profesional.</li>
                    <li>Minimización de datos: se excluyen expresamente los datos de alumnado.</li>
                    <li>Derechos: mención a la rectificación y supresión (art. 15-22 RGPD).</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleStart}
              disabled={!dataProtectionAccepted}
              size="lg"
              className="w-full text-base disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="button-start-chat"
            >
              Comenzar conversación
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <footer className="bg-muted/30 border-t p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-6">
              <img 
                src={ualLogo} 
                alt="Universidad de Almería" 
                className="h-12 object-contain"
                data-testid="img-ual-logo"
              />
              <img 
                src={catedraLogo} 
                alt="Cátedra Eduemer" 
                className="h-12 object-contain"
                data-testid="img-catedra-logo"
              />
            </div>
            <p className="text-sm text-muted-foreground text-center max-w-2xl">
              Esta aplicación es fruto de un programa de doctorado financiado por la Cátedra Eduemer
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}