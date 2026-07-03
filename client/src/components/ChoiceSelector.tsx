/**
 * @fileoverview ChoiceSelector - Componente central de la metodología de investigación doctoral
 * 
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL:
 * Este componente implementa el núcleo metodológico de la tesis doctoral sobre 
 * "Intercambio de conocimiento pedagógico en educación primaria mediante retroalimentación horizontal"
 * 
 * FUNDAMENTACIÓN TEÓRICA:
 * Basado en la teoría del aprendizaje social de Vygotsky y el concepto de "comunidades de práctica" 
 * de Wenger, este componente facilita la decisión crítica del maestro participante entre dos roles 
 * complementarios en el ecosistema de intercambio pedagógico:
 * 
 * 1. COMPARTIR (Rol de mentor/experto): Contribuir con experiencias pedagógicas propias
 * 2. APRENDER (Rol de aprendiz/investigador): Buscar y absorber conocimiento de pares
 * 
 * RELACIÓN CON LAS 4 ÁREAS PEDAGÓGICAS DE LA TESIS:
 * - Diversidad: Estrategias inclusivas y adaptaciones curriculares
 * - Metodología: Técnicas didácticas y enfoques pedagógicos innovadores  
 * - Convivencia: Gestión del aula y resolución de conflictos
 * - Evaluación: Instrumentos y estrategias de evaluación formativa/sumativa
 * 
 * IMPORTANCIA PARA LA RETROALIMENTACIÓN HORIZONTAL:
 * Este componente determina la dirección del flujo de conocimiento en cada sesión,
 * facilitando un intercambio bidireccional equitativo entre maestros de igual nivel jerárquico.
 * 
 * @author Investigación Doctoral - Cátedra Eduemer
 * @version 1.0.0 - Plataforma de Intercambio Pedagógico
 */

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, Users, Share2, Search, ArrowLeft } from 'lucide-react'
import teachersCollaboration from '@assets/imagenapp_1757876290156.png'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'

/**
 * Props del componente ChoiceSelector
 * 
 * @interface ChoiceSelectorProps
 * @property {function} onChoice - Callback que determina el flujo metodológico de la sesión investigativa
 * @property {function} onBack - Función de navegación hacia el estado anterior del proceso
 */
interface ChoiceSelectorProps {
  onChoice: (choice: 'share' | 'learn') => void
  onBack: () => void
}

/**
 * Componente ChoiceSelector - Punto de decisión metodológica fundamental
 * 
 * Este componente representa el momento crítico donde el maestro participante decide
 * su rol en la sesión de intercambio pedagógico, estableciendo la base para la 
 * recolección de datos cualitativos y cuantitativos de la investigación doctoral.
 * 
 * @param {ChoiceSelectorProps} props - Propiedades del componente
 * @returns {JSX.Element} Interfaz de selección de modalidad de participación
 */
export function ChoiceSelector({ onChoice, onBack }: ChoiceSelectorProps) {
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
      <div className="relative z-30 min-h-screen w-full flex flex-col sm:items-center sm:justify-center sm:p-4">
        <Card className="w-full sm:max-w-2xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-xl rounded-none sm:rounded-xl sm:mx-auto">
      <CardHeader className="text-center pb-2 sm:pb-4">
        <div className="mb-2 sm:mb-3">
          <img 
            src={teachersCollaboration} 
            alt="Ciclo de retroalimentación educativa" 
            className="w-16 h-12 sm:w-20 sm:h-14 object-cover rounded mx-auto mb-2"
            data-testid="img-small-collaboration"
          />
        </div>
        {/* Pregunta central que define la modalidad de participación en el estudio */}
        <CardTitle className="text-lg sm:text-xl font-semibold">¿Qué te gustaría hacer hoy?</CardTitle>
        {/* Descripción que orienta al participante hacia la retroalimentación horizontal */}
        <p className="text-sm sm:text-base text-muted-foreground">
          Comparte tu experiencia o aprende de otros
        </p>
      </CardHeader>
      
      <CardContent className="space-y-1 sm:space-y-2">
        <div className="grid gap-2 sm:gap-3">
          {/* 
            OPCIÓN 1: COMPARTIR EXPERIENCIA
            Modalidad que convierte al maestro en contribuyente activo al repositorio
            de conocimiento pedagógico de la comunidad investigativa.
            Genera datos primarios para el análisis cualitativo de la tesis.
          */}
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
                {/* Título que invita a la contribución activa al conocimiento colectivo */}
                <h3 className="font-semibold text-sm sm:text-base">Compartir mi experiencia</h3>
                {/* Descripción que contextualiza el aporte dentro de la metodología investigativa */}
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Aporta tu conocimiento pedagógico
                </p>
              </div>
            </div>
          </Button>

          {/* 
            OPCIÓN 2: APRENDER DE OTROS
            Modalidad que posiciona al maestro como receptor y analizador crítico
            del conocimiento compartido por la comunidad.
            Permite medir la efectividad de la transferencia horizontal de conocimiento.
          */}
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
                {/* Título que fomenta el aprendizaje colaborativo horizontal */}
                <h3 className="font-semibold text-sm sm:text-base">Aprender de otros</h3>
                {/* Descripción que enfatiza la naturaleza peer-to-peer del intercambio */}
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Descubre experiencias de compañeros
                </p>
              </div>
            </div>
          </Button>
        </div>

        {/* 
          SECCIÓN INFORMATIVA: LAS 4 ÁREAS PEDAGÓGICAS DE LA INVESTIGACIÓN
          Esta sección presenta de forma visual las dimensiones teóricas que estructuran
          toda la investigación doctoral, proporcionando contexto académico al participante.
        */}
        <div className="bg-muted/50 p-2 sm:p-3 rounded-lg mt-2 sm:mt-3">
          <div className="flex items-center gap-1.5 mb-1">
            <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
            {/* Etiqueta que introduce las dimensiones de análisis de la tesis */}
            <span className="font-medium text-xs sm:text-sm">Áreas disponibles:</span>
          </div>
          {/* 
            Listado de las 4 áreas pedagógicas que constituyen el marco teórico:
            Cada área representa una dimensión específica del conocimiento docente
            que será objeto de intercambio y análisis en la investigación.
          */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 sm:gap-1 text-xs text-muted-foreground">
            {/* ÁREA 1: Estrategias de inclusión y personalización del aprendizaje */}
            <span>• Atención a la Diversidad</span>
            {/* ÁREA 2: Enfoques didácticos y metodologías innovadoras */}
            <span>• Metodología</span>
            {/* ÁREA 3: Gestión del clima y la convivencia en el aula */}
            <span>• Convivencia</span>
            {/* ÁREA 4: Sistemas y estrategias de evaluación educativa */}
            <span>• Evaluación</span>
          </div>
        </div>

        {/* Navegación: Permitir retroceso en el flujo de participación investigativa */}
        <div className="flex justify-center pt-2 sm:pt-3">
          <Button 
            variant="outline" 
            onClick={onBack}
            className="flex-1"
            data-testid="button-back-from-choice"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {/* Opción de navegación que respeta la autonomía del participante */}
            Volver
          </Button>
        </div>
      </CardContent>
    </Card>
    
    {/* Footer */}
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">EDUCAbot</p>
      </div>
    </footer>
      </div>
    </div>
  )
}