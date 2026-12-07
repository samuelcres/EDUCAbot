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
import { Users, BookOpen, Heart, ClipboardCheck, ArrowRight, HelpCircle, Library, Upload, ShieldCheck } from 'lucide-react'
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
      
      {/* 
        Contenido principal: diseño compacto de una sola pantalla.
        Usamos h-screen + flex para distribuir el contenido y evitar el scroll.
        La zona central puede desplazarse internamente solo como red de seguridad
        en pantallas muy bajas, pero en tamaños normales todo cabe sin scroll.
      */}
      <div className="relative z-30 h-screen flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center px-4 py-4">
          <div className="max-w-4xl w-full space-y-4 sm:space-y-5">
            {/* 
              CABECERA COMPACTA: logo de marca + título + proposición de valor.
              El logo del ciclo de retroalimentación es el único elemento visual
              de marca, en tamaño reducido para ahorrar altura.
            */}
            <div className="text-center space-y-2 sm:space-y-3">
              <img
                src={teachersCollaboration}
                alt="Ciclo de retroalimentación educativa entre maestros"
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain mx-auto drop-shadow-xl"
                data-testid="img-hero-collaboration"
              />
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                EDUCAbot
                <sup className="ml-0.5 text-base sm:text-lg font-semibold text-slate-500 dark:text-slate-400 align-super" aria-label="marca">™</sup>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                Tu asistente de formación docente basada en retroalimentación horizontal significativa entre docentes de educación primaria
              </p>

              {/* Contador de experiencias del repositorio */}
              {allExperiences.length > 0 && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
                  <Library className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">
                    {allExperiences.length} experiencia{allExperiences.length === 1 ? '' : 's'} pedagógica{allExperiences.length === 1 ? '' : 's'} en el repositorio
                  </span>
                </div>
              )}
            </div>

            {/* 
              REJILLA DE CARACTERÍSTICAS: dos tarjetas compactas lado a lado
              en escritorio y apiladas en móvil.
            */}
            <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
              {/* CARD 1: MODALIDADES DE PARTICIPACIÓN */}
              <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-base font-semibold">¿Qué puedes hacer?</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-sm text-slate-600 dark:text-slate-300">Compartir experiencias pedagógicas</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-sm text-slate-600 dark:text-slate-300">Aprender de compañeros/as</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-sm text-slate-600 dark:text-slate-300">Retroalimentación con IA cuando no hay experiencias previas</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* CARD 2: LAS 4 ÁREAS DE FORMACIÓN */}
              <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-base font-semibold">Áreas de formación</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Badge variant="secondary" className="justify-center py-2 rounded-xl border-0 bg-gradient-to-br from-purple-500 to-purple-600 text-white hover-elevate" data-testid="badge-area-diversidad">
                      <Users className="w-3 h-3 mr-2" />
                      Diversidad
                    </Badge>
                    <Badge variant="secondary" className="justify-center py-2 rounded-xl border-0 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white hover-elevate" data-testid="badge-area-metodologia">
                      <BookOpen className="w-3 h-3 mr-2" />
                      Metodología
                    </Badge>
                    <Badge variant="secondary" className="justify-center py-2 rounded-xl border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white hover-elevate" data-testid="badge-area-convivencia">
                      <Heart className="w-3 h-3 mr-2" />
                      Convivencia
                    </Badge>
                    <Badge variant="secondary" className="justify-center py-2 rounded-xl border-0 bg-gradient-to-br from-amber-500 to-amber-600 text-white hover-elevate" data-testid="badge-area-evaluacion">
                      <ClipboardCheck className="w-3 h-3 mr-2" />
                      Evaluación
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 
              LLAMADA A LA ACCIÓN + ACCIONES SECUNDARIAS
              El botón principal inicia la participación; debajo, en una fila que
              se ajusta (flex-wrap), la guía de uso y la reanudación de una práctica.
            */}
            <div className="flex flex-col items-center gap-3">
              <Button
                onClick={onStart}
                size="lg"
                className="text-lg rounded-2xl bg-gradient-to-r from-primary to-primary/90 shadow-xl hover-elevate"
                data-testid="button-start-chat"
              >
                Comenzar conversación
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>

              <div className="flex flex-wrap items-center justify-center gap-2">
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

                {/* Reanudar práctica guardada subiendo el fichero descargado */}
                {onImportSession && (
                  <>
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
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-2 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-primary/20 hover:border-primary/40"
                      data-testid="button-import-session"
                    >
                      <Upload className="w-4 h-4" />
                      Continuar una práctica guardada
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 
          PIE DE PÁGINA COMPACTO: respaldo institucional en una sola línea.
        */}
        <footer className="shrink-0 border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm py-2 sm:py-3 px-4">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <img
              src={catedraLogo}
              alt="Cátedra Eduemer"
              className="h-7 sm:h-8 object-contain opacity-80"
              data-testid="img-catedra-logo"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
              Entidad colaboradora: Cátedra Eduemer
            </p>
            {/*
              DISTINTIVO DE MARCA: EDUCABOT es marca denominativa solicitada ante la
              Oficina Española de Patentes y Marcas (expediente M4339356, clase 41,
              presentada el 24/09/2025). Solo se muestran datos públicos del expediente.
            */}
            <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">|</span>
            <a
              href="http://consultas2.oepm.es/ceo/"
              target="_blank"
              rel="noopener noreferrer"
              title="Marca denominativa EDUCABOT · Oficina Española de Patentes y Marcas · Expediente M4339356 · Clase 41 (educación y formación) · Solicitud presentada el 24/09/2025"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/70 dark:border-slate-600 bg-white/60 dark:bg-slate-800/60 px-2.5 py-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 hover:border-primary/40 hover:text-primary transition-colors"
              data-testid="badge-marca-oepm"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Marca EDUCABOT · OEPM nº M4339356
            </a>
          </div>
        </footer>
      </div>
      
      {/* Componente de guía de usuario */}
      <UserGuide open={showGuide} onOpenChange={setShowGuide} />
    </div>
  )
}