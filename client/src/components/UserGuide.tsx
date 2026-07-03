/**
 * @fileoverview UserGuide - Componente de guía de usuario para EDUCAbot
 * 
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL:
 * Proporciona orientación clara a los docentes participantes sobre cómo utilizar
 * la plataforma de intercambio pedagógico horizontal de manera efectiva.
 * 
 * FUNCIÓN METODOLÓGICA:
 * - Facilita la adopción de la herramienta investigativa
 * - Reduce barreras tecnológicas para la participación
 * - Asegura uso correcto de las modalidades de investigación
 * - Maximiza la calidad de los datos recolectados
 * 
 * @author Investigación Doctoral - Cátedra Eduemer
 * @version 1.0.0 - Plataforma de Intercambio Pedagógico
 */

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, BookOpen, Heart, ClipboardCheck, Share2, GraduationCap, Shield, ArrowRight, Sparkles, TrendingUp, Leaf, Repeat2 } from 'lucide-react'

/**
 * Props del componente UserGuide
 * 
 * @interface UserGuideProps
 * @property {boolean} open - Estado de apertura del modal de guía
 * @property {function} onOpenChange - Callback para cambiar estado de apertura
 */
interface UserGuideProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Componente UserGuide - Guía interactiva de uso de la plataforma investigativa
 * 
 * Proporciona instrucciones claras y estructuradas sobre cómo participar
 * efectivamente en la investigación doctoral sobre intercambio pedagógico horizontal.
 * 
 * @param {UserGuideProps} props - Propiedades del componente
 * @returns {JSX.Element} Modal con guía de usuario completa
 */
export function UserGuide({ open, onOpenChange }: UserGuideProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <GraduationCap className="w-6 h-6 text-primary" />
            Guía de Uso de EDUCAbot
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          {/* Introducción */}
          <Card className="border-primary/20">
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                ¿Qué es EDUCAbot?
              </h3>
              <p className="text-muted-foreground">
                EDUCAbot es una plataforma de intercambio pedagógico que permite a los docentes de educación primaria 
                <strong> compartir experiencias</strong> y <strong>aprender de sus compañeros/as</strong> en cuatro áreas clave: 
                Atención a la Diversidad, Metodología, Convivencia y Evaluación.
              </p>
            </CardContent>
          </Card>

          {/* Modalidades de uso */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-green-200 dark:border-green-800">
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-green-600" />
                  Modalidad: Compartir
                </h3>
                <div className="space-y-2 text-sm">
                  <p><strong>¿Qué harás?</strong> Describir una experiencia pedagógica exitosa que hayas implementado.</p>
                  <p><strong>¿Cómo funciona?</strong> Conversarás con la IA sobre tu experiencia, detallando metodología, resultados y aprendizajes.</p>
                  <p><strong>Resultado:</strong> Tu experiencia quedará disponible para que otros docentes puedan aprender de ella.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200 dark:border-blue-800">
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  Modalidad: Aprender
                </h3>
                <div className="space-y-2 text-sm">
                  <p><strong>¿Qué harás?</strong> Explorar experiencias compartidas por otros docentes.</p>
                  <p><strong>¿Cómo funciona?</strong> Buscarás experiencias por área y podrás profundizar en las que te interesen.</p>
                  <p><strong>Resultado:</strong> Obtienes ideas, estrategias y recursos para mejorar tu práctica docente.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Requisitos de Buena Práctica Docente */}
          <Card className="border-amber-200 dark:border-amber-800">
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-1 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                Requisitos de Buena Práctica Docente
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Para que una experiencia sea reconocida como <strong>Buena Práctica Docente</strong> debe cumplir estos cuatro requisitos (Inspección General de Educación, Andalucía, 2015-2016). EDUCAbot te orientará durante la conversación para que tu práctica los satisfaga.
              </p>
              <div className="grid md:grid-cols-2 gap-3">

                <div className="rounded-md border border-amber-100 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/30 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-amber-100 dark:bg-amber-900 flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <span className="font-semibold text-sm">1. Innovadora</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    Desarrolla soluciones nuevas o creativas a partir de principios de intervención, objetivos de trabajo y procedimientos apropiados con la investigación educativa y coherentes con la norma.
                  </p>
                </div>

                <div className="rounded-md border border-green-100 dark:border-green-900 bg-green-50/60 dark:bg-green-950/30 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-green-100 dark:bg-green-900 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="font-semibold text-sm">2. Efectiva</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    Demuestra un impacto positivo y tangible sobre la mejora. Los resultados avalan su efectividad mediante la medición de indicadores válidos y fiables.
                  </p>
                </div>

                <div className="rounded-md border border-teal-100 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/30 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-teal-100 dark:bg-teal-900 flex items-center justify-center flex-shrink-0">
                      <Leaf className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    </div>
                    <span className="font-semibold text-sm">3. Sostenible</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    Puede mantenerse en el tiempo y producir efectos duraderos. La innovación deja de ser algo puntual y se incorpora al funcionamiento normal de la organización escolar.
                  </p>
                </div>

                <div className="rounded-md border border-blue-100 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/30 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                      <Repeat2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="font-semibold text-sm">4. Replicable</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    Sirve como modelo para desarrollar políticas e iniciativas en otros lugares. Es útil y transferible para otros centros, está bien documentada y permite su transferibilidad a otros ámbitos.
                  </p>
                </div>

              </div>
            </CardContent>
          </Card>

          {/* Áreas pedagógicas */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-4">Áreas Pedagógicas Disponibles</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span className="font-medium text-sm leading-tight">Atención a la Diversidad</span>
                  </div>
                  <span className="text-xs text-muted-foreground leading-snug">Estrategias inclusivas, adaptaciones curriculares</span>
                </div>

                <div className="rounded-md border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="font-medium text-sm leading-tight">Metodología</span>
                  </div>
                  <span className="text-xs text-muted-foreground leading-snug">Técnicas de enseñanza, metodologías activas</span>
                </div>

                <div className="rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span className="font-medium text-sm leading-tight">Convivencia</span>
                  </div>
                  <span className="text-xs text-muted-foreground leading-snug">Gestión del clima escolar, resolución de conflictos</span>
                </div>

                <div className="rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span className="font-medium text-sm leading-tight">Evaluación</span>
                  </div>
                  <span className="text-xs text-muted-foreground leading-snug">Instrumentos evaluativos, retroalimentación</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Flujo paso a paso */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-4">Pasos para usar EDUCAbot</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">1</div>
                  <div>
                    <p className="font-medium">Acepta los términos de privacidad</p>
                    <p className="text-sm text-muted-foreground">Tu participación es voluntaria y tus datos están protegidos</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">2</div>
                  <div>
                    <p className="font-medium">Elige cómo quieres participar</p>
                    <p className="text-sm text-muted-foreground">Compartir una experiencia o aprender de otros docentes</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">3</div>
                  <div>
                    <p className="font-medium">Selecciona el área pedagógica</p>
                    <p className="text-sm text-muted-foreground">Diversidad, Metodología, Convivencia o Evaluación</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">4</div>
                  <div>
                    <p className="font-medium">Conversa con EDUCAbot</p>
                    <p className="text-sm text-muted-foreground">Describe tu experiencia o explora las de otros docentes</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">5</div>
                  <div>
                    <p className="font-medium">Finaliza tu participación</p>
                    <p className="text-sm text-muted-foreground">Si compartiste, tu experiencia estará disponible para otros</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Información adicional */}
          <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/50">
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                Privacidad y Seguridad
              </h3>
              <div className="space-y-2 text-sm">
                <p>• Tus datos personales están protegidos según el GDPR</p>
                <p>• Las experiencias compartidas son anónimas</p>
                <p>• Puedes retirar tu consentimiento en cualquier momento</p>
                <p>• La participación es completamente voluntaria</p>
              </div>
            </CardContent>
          </Card>

          {/* Botón de cerrar */}
          <div className="flex justify-end pt-4">
            <Button 
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-2"
              data-testid="button-close-guide"
            >
              Entendido
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}