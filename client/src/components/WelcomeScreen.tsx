/**
 * @fileoverview WelcomeScreen - Pantalla de onboarding e introducción investigativa
 * 
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL:
 * Este componente constituye el punto de entrada y presentación de la investigación doctoral
 * "Intercambio de conocimiento pedagógico en educación primaria mediante retroalimentación horizontal".
 * 
 * FUNCIÓN METODOLÓGICA:
 * Actua como instrumento de reclutamiento y consentimiento informado, presentando de manera
 * accesible y atractiva los objetivos, beneficios y modalidades de participación en el estudio.
 * 
 * FUNDAMENTACIÓN TEÓRICA:
 * - Teoría de la Motivación: Diseñado para generar interés y compromiso con la investigación
 * - Psicología Cognitiva: Utiliza principios de procesamiento visual y jerarquía informativa
 * - Ética de la Investigación: Transparencia en objetivos y metodología del estudio
 * 
 * ELEMENTOS CLAVE DE COMUNICACIÓN:
 * 1. Contextualización académica: Vinculación con la Cátedra Eduemer
 * 2. Propuesta de valor: Beneficios del intercambio pedagógico horizontal
 * 3. Transparencia metodológica: Presentación clara de las 4 áreas de investigación
 * 4. Accesibilidad tecnológica: Interfaz intuitiva para maestros de diferentes niveles digitales
 * 
 * RELACIÓN CON LAS 4 ÁREAS PEDAGÓGICAS:
 * El componente presenta visualmente las dimensiones de análisis de la tesis:
 * - Atención a la Diversidad: Estrategias inclusivas y personalización
 * - Metodología: Enfoques didácticos innovadores
 * - Convivencia: Gestión del clima escolar y resolución de conflictos
 * - Evaluación: Instrumentos y enfoques evaluativos
 * 
 * CONTRIBUCIÓN A LA RETROALIMENTACIÓN HORIZONTAL:
 * Establece expectativas claras sobre el modelo colaborativo peer-to-peer,
 * posicionando al maestro como tanto contribuyente como beneficiario del intercambio.
 * 
 * @author Investigación Doctoral - Cátedra Eduemer  
 * @version 1.0.0 - Plataforma de Intercambio Pedagógico
 */

import { useState, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bot, Users, BookOpen, Heart, ClipboardCheck, ArrowRight, HelpCircle, Library, Upload } from 'lucide-react'
import type { Experience } from '@shared/schema'
import catedraLogo from '@assets/catedra_1757866931217.jpeg'
import teachersCollaboration from '@assets/imagenapp_1757876290156.png'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'
import { UserGuide } from './UserGuide'

/**
 * Props del componente WelcomeScreen
 * 
 * @interface WelcomeScreenProps
 * @property {function} onStart - Callback que inicia la participación en el estudio investigativo
 */
interface WelcomeScreenProps {
  onStart: () => void
  onImportSession?: (file: File) => void
}

/**
 * Componente WelcomeScreen - Portal de entrada a la investigación doctoral
 * 
 * Este componente implementa la primera fase de contacto con los participantes,
 * cumpliendo funciones de:
 * 1. Presentación institucional y académica del proyecto
 * 2. Explicación de beneficios y modalidades de participación
 * 3. Generación de confianza y motivación para la colaboración investigativa
 * 4. Introducción a las dimensiones temáticas del estudio
 * 
 * @param {WelcomeScreenProps} props - Propiedades del componente
 * @returns {JSX.Element} Pantalla de bienvenida y presentación de la investigación
 */
export function WelcomeScreen({ onStart, onImportSession }: WelcomeScreenProps) {
  const [showGuide, setShowGuide] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && onImportSession) {
      onImportSession(file)
    }
    // Permite volver a subir el mismo archivo si es necesario
    e.target.value = ''
  }

  const { data: allExperiences = [] } = useQuery<Experience[]>({
    queryKey: ['/api/experiences'],
  })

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
      <div className="relative z-30 min-h-screen flex flex-col">
      {/* 
        SECCIÓN HERO: Representación visual de la metodología investigativa
        La imagen central simboliza el ciclo de retroalimentación horizontal
        que constituye el objeto de estudio de la tesis doctoral.
      */}
      <div className="text-center pt-4 pb-3 sm:pt-8 sm:pb-6">
        <div className="mx-auto max-w-xs mb-6">
          {/* 
            Imagen representativa del modelo teórico de intercambio pedagógico:
            Visualiza el concepto central de retroalimentación horizontal entre pares
          */}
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
          {/* 
            SECCIÓN DE TÍTULO Y PROPOSICIÓN DE VALOR:
            Presenta la identidad de la herramienta investigativa y su fundamentación teórica
          */}
          <div className="text-center space-y-3 sm:space-y-4">
            {/* Icono identificativo de la plataforma tecnológica de investigación */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl shadow-lg mb-4">
              <Bot className="w-8 h-8 text-white" />
            </div>
            {/* Denominación de la herramienta de investigación doctoral */}
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              EDUCAbot
            </h1>
            {/* 
              Descripción que encapsula la esencia metodológica del proyecto doctoral:
              - Enfoque en maestros de educación primaria (población objetivo)
              - Énfasis en retroalimentación horizontal (metodología clave)
              - Orientación hacia la formación docente (objetivo aplicado)
            */}
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Tu asistente de formación docente basada en retroalimentación horizontal significativa entre docentes de educación primaria
            </p>

            {/* Contador de experiencias del repositorio */}
            {allExperiences.length > 0 && (
              <div className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
                <Library className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  {allExperiences.length} experiencia{allExperiences.length === 1 ? '' : 's'} pedagógica{allExperiences.length === 1 ? '' : 's'} en el repositorio
                </span>
              </div>
            )}
            
            {/* Botón de ayuda para mostrar la guía de usuario */}
            <div className="mt-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowGuide(true)}
                className="gap-2 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-primary/20 hover:border-primary/40"
                data-testid="button-show-guide"
              >
                <HelpCircle className="w-4 h-4" />
                ¿Cómo usar EDUCAbot?
              </Button>
            </div>
          </div>
          
          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* 
              CARD 1: MODALIDADES DE PARTICIPACIÓN EN LA INVESTIGACIÓN
              Explica las tres formas de engagement que constituyen los pilares
              metodológicos del estudio doctoral.
            */}
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  {/* Título orientado a clarificar las opciones de participación investigativa */}
                  <h3 className="text-lg font-semibold">¿Qué puedes hacer?</h3>
                </div>
                <div className="space-y-3">
                  {/* 
                    MODALIDAD 1: CONTRIBUCIÓN DE CONOCIMIENTO
                    El maestro actua como fuente primaria de datos cualitativos
                  */}
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-slate-600 dark:text-slate-300">Compartir experiencias pedagógicas</span>
                  </div>
                  {/* 
                    MODALIDAD 2: ABSORCIÓN DE CONOCIMIENTO
                    El maestro actua como receptor y evaluador de prácticas de pares
                  */}
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-slate-600 dark:text-slate-300">Aprender de compañeros/as</span>
                  </div>
                  {/* 
                    MODALIDAD 3: MEDIACIÓN TECNOLÓGICA
                    La IA complementa y enriquece cuando no hay experiencias previas disponibles
                  */}
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-slate-600 dark:text-slate-300">Retroalimentación con IA</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* 
              CARD 2: LAS 4 DIMENSIONES TEÓRICAS DE LA INVESTIGACIÓN DOCTORAL
              Presenta de manera visual y accesible las áreas temáticas que estructuran
              toda la investigación, proporcionando transparencia metodológica al participante.
            */}
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  {/* Título que contextualiza las dimensiones de desarrollo profesional docente */}
                  <h3 className="text-lg font-semibold">Áreas de formación</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {/* 
                    ÁREA 1: ATENCIÓN A LA DIVERSIDAD
                    Dimensión enfocada en estrategias inclusivas, adaptaciones curriculares,
                    y personalización del aprendizaje para diferentes necesidades estudiantiles.
                  */}
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-purple-500 to-purple-600 text-white hover-elevate" data-testid="badge-area-diversidad">
                    <Users className="w-3 h-3 mr-2" />
                    Diversidad
                  </Badge>
                  {/* 
                    ÁREA 2: METODOLOGÍA
                    Dimensión centrada en enfoques didácticos, técnicas de enseñanza,
                    y metodologías pedagógicas innovadoras y efectivas.
                  */}
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white hover-elevate" data-testid="badge-area-metodologia">
                    <BookOpen className="w-3 h-3 mr-2" />
                    Metodología
                  </Badge>
                  {/* 
                    ÁREA 3: CONVIVENCIA
                    Dimensión orientada a la gestión del clima escolar, resolución de conflictos,
                    y construcción de ambientes de aprendizaje positivos y colaborativos.
                  */}
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white hover-elevate" data-testid="badge-area-convivencia">
                    <Heart className="w-3 h-3 mr-2" />
                    Convivencia
                  </Badge>
                  {/* 
                    ÁREA 4: EVALUACIÓN
                    Dimensión dedicada a instrumentos evaluativos, estrategias de retroalimentación,
                    y enfoques de evaluación formativa y sumativa innovadores.
                  */}
                  <Badge variant="secondary" className="justify-center p-3 rounded-xl border-0 bg-gradient-to-br from-amber-500 to-amber-600 text-white hover-elevate" data-testid="badge-area-evaluacion">
                    <ClipboardCheck className="w-3 h-3 mr-2" />
                    Evaluación
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* 
            CARD 3: COMPONENTE TECNOLÓGICO DE LA INVESTIGACIÓN
            Explica el rol de la IA como mediador tecnológico en el proceso de
            intercambio pedagógico, complementando la retroalimentación horizontal.
          */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                {/* Icono representativo de la mediación tecnológica inteligente */}
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  {/* Título que enfatiza la integración tecnológica en la metodología */}
                  <h3 className="text-lg font-semibold text-primary mb-2">Inteligencia Artificial integrada</h3>
                  {/* 
                    Explicación del rol complementario de la IA en la investigación:
                    - Actua como respaldo cuando no existe conocimiento previo registrado
                    - Utiliza fuentes externas validadas académicamente
                    - Mantiene la personalización en las recomendaciones
                    - Preserva el enfoque en retroalimentación horizontal como objetivo principal
                  */}
                  <p className="text-slate-600 dark:text-slate-300">
                    EDUCAbot proporciona retroalimentación personalizada usando fuentes externas de conocimiento educativo cuando no hay experiencias previas registradas.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* 
            CALL-TO-ACTION: INICIACIÓN DE LA PARTICIPACIÓN INVESTIGATIVA
            Botón que convierte al visitante en participante activo del estudio doctoral.
            Marca el inicio formal de la recolección de datos y la experiencia de intercambio.
          */}
          <div className="text-center space-y-4">
            <Button 
              onClick={onStart}
              size="lg"
              className="text-lg rounded-2xl bg-gradient-to-r from-primary to-primary/90 shadow-xl hover-elevate"
              data-testid="button-start-chat"
            >
              {/* Texto de acción que inicia el proceso de participación investigativa */}
              Comenzar conversación
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            {/* 
              REANUDAR PRÁCTICA GUARDADA:
              Permite retomar una práctica descargada previamente subiendo el
              fichero, para seguir editándola y acabar de compartirla.
            */}
            {onImportSession && (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                  data-testid="input-import-session"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-2 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-primary/20 hover:border-primary/40"
                  data-testid="button-import-session"
                >
                  <Upload className="w-4 h-4" />
                  Continuar una práctica guardada
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 
        PIE DE PÁGINA: CONTEXTUALIZACIÓN INSTITUCIONAL Y ACADÉMICA
        Proporciona legitimidad institucional y transparencia sobre el respaldo
        académico de la investigación doctoral, generando confianza en los participantes.
      */}
      <footer className="border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center justify-center">
              {/* 
                Logo institucional que proporciona credibilidad académica:
                La Cátedra Eduemer representa el respaldo institucional formal
                del programa doctoral y la investigación presentada.
              */}
              <img 
                src={catedraLogo} 
                alt="Cátedra Eduemer" 
                className="h-10 object-contain opacity-80 hover:opacity-100 transition-opacity"
                data-testid="img-catedra-logo"
              />
            </div>
            {/* 
              Texto de contextualización que:
              - Transparenta el financiamiento de la investigación
              - Establece el marco académico formal (programa doctoral)
              - Genera confianza institucional en los participantes
            */}
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
              Entidad colaboradora: Cátedra Eduemer
            </p>
          </div>
        </div>
      </footer>
      </div>
      
      {/* Componente de guía de usuario */}
      <UserGuide open={showGuide} onOpenChange={setShowGuide} />
    </div>
  )
}