/**
 * @fileoverview AreaSelector - Componente de selección contextual para investigación doctoral
 * 
 * CONTEXTO DE INVESTIGACIÓN DOCTORAL:
 * Este componente implementa el mecanismo de contextualización temática de la tesis doctoral
 * "Intercambio de conocimiento pedagógico en educación primaria mediante retroalimentación horizontal".
 * 
 * FUNDAMENTACIÓN TEÓRICA Y METODOLÓGICA:
 * Basado en la taxonomía de competencias docentes de la UNESCO y el marco TPACK
 * (Technological Pedagogical Content Knowledge), permite la segmentación del conocimiento
 * pedagógico en dimensiones analíticas precisas para el estudio.
 * 
 * LAS 4 DIMENSIONES ANALÍTICAS DE LA TESIS DOCTORAL:
 * 
 * 1. ATENCIÓN A LA DIVERSIDAD (Dimensión Inclusiva):
 *    - Estrategias de personalización del aprendizaje
 *    - Adaptaciones curriculares y metodológicas
 *    - Atención a necesidades educativas especiales
 *    - Enfoques de educación intercultural
 * 
 * 2. METODOLOGÍA (Dimensión Didáctica):
 *    - Técnicas y estrategias de enseñanza
 *    - Metodologías activas e innovadoras
 *    - Uso pedagógico de tecnologías educativas
 *    - Secuenciación y organización curricular
 * 
 * 3. CONVIVENCIA (Dimensión Socio-afectiva):
 *    - Gestión del clima y ambiente de aula
 *    - Resolución pacífica de conflictos
 *    - Educación emocional y valores
 *    - Dinámicas de grupo y colaboración
 * 
 * 4. EVALUACIÓN (Dimensión Evaluativa):
 *    - Instrumentos y técnicas de evaluación formativa
 *    - Estrategias de retroalimentación educativa
 *    - Evaluación competencial y auténtica
 *    - Autoevaluación y coevaluación estudiantil
 * 
 * IMPORTANCIA PARA LA RETROALIMENTACIÓN HORIZONTAL:
 * La categorización precisa del conocimiento permite:
 * - Coincidencias temáticas entre participantes (matching horizontal)
 * - Análisis comparativo de prácticas por dimensiones
 * - Transferencia contextualizada de experiencias pedagógicas
 * - Medición diferenciada de impacto por área de conocimiento
 * 
 * CONTRIBUCIÓN AL DISEÑO METODOLÓGICO:
 * Facilita la recolección de datos estructurados, permitiendo análisis
 * cuantitativos y cualitativos diferenciados por área de especialidad docente.
 * 
 * @author Investigación Doctoral - Cátedra Eduemer
 * @version 1.0.0 - Plataforma de Intercambio Pedagógico
 */

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Users, BookOpen, Heart, ClipboardCheck, GraduationCap } from 'lucide-react'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'

/**
 * Props del componente AreaSelector
 * 
 * @interface AreaSelectorProps
 * @property {string} mode - Modalidad de participación ('share' | 'learn') definida por ChoiceSelector
 * @property {function} onSubmit - Callback que envía los datos contextuales al flujo investigativo
 * @property {function} onBack - Función de navegación retrospectiva
 */
interface AreaSelectorProps {
  mode: 'share' | 'learn'
  onSubmit: (data: AreaSelectionData) => void
  onBack: () => void
}

/**
 * Estructura de datos contextual para la investigación
 * 
 * @interface AreaSelectionData
 * @property {string} area - Dimensión pedagógica principal (obligatoria para análisis)
 * @property {string} [grade] - Ciclo educativo opcional para contextualización etaria
 * @property {string} [subject] - Materia LOMLOE opcional para especialización curricular
 */
export interface AreaSelectionData {
  area: string
  grade?: string
  subject?: string
}

/**
 * Configuración de las 4 dimensiones analíticas de la investigación doctoral
 * 
 * Cada área representa una categoría teórica fundamental para el análisis
 * del conocimiento pedagógico en educación primaria:
 * 
 * @constant {Array} areas - Catálogo de dimensiones investigativas con metadatos visuales
 */
const areas = [
  // Dimensión 1: Inclusión y personalización educativa
  { id: 'diversidad', name: 'Atención a la Diversidad', icon: Users, color: 'bg-blue-500' },
  // Dimensión 2: Estrategias y técnicas didácticas
  { id: 'metodologia', name: 'Metodología', icon: BookOpen, color: 'bg-green-500' },
  // Dimensión 3: Clima escolar y gestión socio-afectiva
  { id: 'convivencia', name: 'Convivencia', icon: Heart, color: 'bg-red-500' },
  // Dimensión 4: Sistemas y enfoques evaluativos
  { id: 'evaluacion', name: 'Evaluación', icon: ClipboardCheck, color: 'bg-purple-500' }
]

/**
 * Ciclos de educación primaria según sistema educativo español
 * 
 * Permite contextualización etaria y de desarrollo cognitivo de las experiencias:
 * - 1º ciclo (6-8 años): Desarrollo de habilidades básicas
 * - 2º ciclo (8-10 años): Consolidación de aprendizajes fundamentales
 * - 3º ciclo (10-12 años): Preparación para educación secundaria
 * 
 * @constant {Array} grades - Estructura de ciclos para segmentación investigativa
 */
const grades = [
  { id: '1', name: '1º ciclo' }, // 1º-2º primaria
  { id: '2', name: '2º ciclo' }, // 3º-4º primaria  
  { id: '3', name: '3º ciclo' }  // 5º-6º primaria
]

/**
 * Áreas curriculares según LOMLOE (Ley Orgánica 3/2020)
 * 
 * Permite especialización curricular de las experiencias pedagógicas compartidas,
 * facilitando la relevancia y aplicabilidad de la retroalimentación horizontal
 * entre maestros con responsabilidades curriculares similares.
 * 
 * @constant {Array<string>} subjects - Catálogo de materias para contextualización curricular
 */
const subjects = [
  'Lengua Castellana y Literatura',      // Área instrumental básica
  'Matemáticas',                          // Área instrumental básica
  'Ciencias de la Naturaleza',           // Área de conocimiento del medio
  'Ciencias Sociales',                   // Área de conocimiento del medio
  'Lengua Extranjera (Inglés)',          // Área de comunicación
  'Educación Artística',                 // Área de expresión cultural
  'Educación Física',                    // Área de desarrollo corporal
  'Educación en Valores Cívicos y Éticos' // Área de formación cívica
]

/**
 * Componente AreaSelector - Contextualizador temático de la participación investigativa
 * 
 * Implementa la segunda fase del proceso de participación, donde el maestro
 * define el contexto temático, etario y curricular de su contribución o búsqueda.
 * Esta contextualización es crucial para:
 * 
 * 1. SEGMENTACIÓN ANALÍTICA: Permitir análisis diferenciados por dimensión
 * 2. MATCHING HORIZONTAL: Facilitar conexiones relevantes entre participantes
 * 3. VALIDEZ ECOLÓGICA: Asegurar pertinencia contextual de las experiencias
 * 4. TRANSFERIBILIDAD: Facilitar aplicación de aprendizajes en contextos similares
 * 
 * @param {AreaSelectorProps} props - Propiedades del componente
 * @returns {JSX.Element} Interfaz de contextualización temática
 */
export function AreaSelector({ mode, onSubmit, onBack }: AreaSelectorProps) {
  // Estado para la dimensión pedagógica principal (obligatoria)
  const [selectedArea, setSelectedArea] = useState<string>('')
  // Estado para el ciclo educativo (contextualización etaria opcional)
  const [selectedGrade, setSelectedGrade] = useState<string>('')
  // Estado para la materia LOMLOE (especialización curricular opcional)
  const [selectedSubject, setSelectedSubject] = useState<string>('')

  /**
   * Procesador de envío de contextualización temática
   * 
   * Valida y envía los datos contextuales al flujo principal de la investigación.
   * Solo requiere la dimensión pedagógica como dato obligatorio, permitiendo
   * flexibilidad en la especificación de contextos adicionales.
   * 
   * @function handleSubmit
   */
  const handleSubmit = () => {
    if (selectedArea) {
      // Envío de estructura de datos contextual para procesamiento investigativo
      onSubmit({
        area: selectedArea,                    // Dimensión pedagógica (obligatoria)
        grade: selectedGrade || undefined,     // Ciclo educativo (opcional)
        subject: selectedSubject || undefined  // Materia LOMLOE (opcional)
      })
    }
  }

  // Búsqueda de metadatos de la dimensión seleccionada para visualización contextual
  const selectedAreaData = areas.find(a => a.id === selectedArea)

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
      <CardHeader className="text-center">
        {/* Título dinámico basado en la modalidad de participación seleccionada */}
        <CardTitle className="text-xl font-semibold flex items-center justify-center gap-2">
          <GraduationCap className="w-5 h-5" />
          {mode === 'share' ? 'Compartir experiencia en...' : 'Aprender sobre...'}
        </CardTitle>
        {/* Instrucción contextualizada para orientar la selección temática */}
        <p className="text-muted-foreground">
          Selecciona el área educativa {mode === 'share' ? 'sobre la que quieres compartir' : 'que te interesa'}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4 sm:space-y-6">
        {/* 
          SECCIÓN DE SELECCIÓN DE DIMENSIÓN PEDAGÓGICA (OBLIGATORIA)
          Implementa la elección de la categoría teórica principal que guiará
          todo el proceso de intercambio y análisis posterior.
        */}
        <div>
          {/* Etiqueta que enfatiza la obligatoriedad de la dimensión pedagógica */}
          <label className="text-sm font-medium mb-3 block">Área temática *</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {areas.map((area) => {
              const Icon = area.icon
              const isSelected = selectedArea === area.id
              
              return (
                <Button
                  key={area.id}
                  variant={isSelected ? "default" : "outline"}
                  className="h-auto p-4 hover-elevate active-elevate-2"
                  onClick={() => setSelectedArea(area.id)}
                  data-testid={`button-area-${area.id}`}
                >
                  <div className="flex items-center gap-3 w-full">
                    {/* Icono representativo de la dimensión pedagógica */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isSelected ? 'bg-primary-foreground/20' : 'bg-primary/10'
                    }`}>
                      <Icon className={`w-4 h-4 ${
                        isSelected ? 'text-primary-foreground' : 'text-primary'
                      }`} />
                    </div>
                    {/* Denominación de la dimensión teórica */}
                    <span className="text-sm font-medium">{area.name}</span>
                  </div>
                </Button>
              )
            })}
          </div>
        </div>

        {/* 
          SECCIÓN DE CONTEXTUALIZACIÓN ADICIONAL (OPCIONAL)
          Se activa dinámicamente tras la selección de la dimensión principal,
          permitiendo especificación etaria y curricular para mayor precisión investigativa.
        */}
        {selectedArea && (
          <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
            {/* 
              SELECTOR DE CICLO EDUCATIVO
              Permite contextualización etaria y de desarrollo cognitivo de las experiencias
            */}
            <div>
              <label className="text-sm font-medium mb-2 block">Ciclo de primaria (opcional)</label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger data-testid="select-grade">
                  <SelectValue placeholder="Selecciona un ciclo..." />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((grade) => (
                    <SelectItem key={grade.id} value={grade.id}>
                      {grade.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 
              SELECTOR DE MATERIA CURRICULAR
              Facilita especialización por área de conocimiento según LOMLOE
            */}
            <div>
              <label className="text-sm font-medium mb-2 block">Área LOMLOE (opcional)</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger data-testid="select-subject">
                  <SelectValue placeholder="Selecciona una asignatura..." />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 
              PANEL DE CONFIRMACIÓN CONTEXTUAL
              Muestra visualmente la configuración seleccionada antes del envío,
              permitiendo validación visual de los parámetros investigativos.
            */}
            {selectedAreaData && (
              <div className="bg-muted/50 p-3 sm:p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <selectedAreaData.icon className="w-4 h-4 text-primary" />
                  {/* Etiqueta descriptiva del contexto seleccionado */}
                  <span className="font-medium text-sm">Área seleccionada:</span>
                </div>
                {/* Badge principal: Dimensión pedagógica seleccionada */}
                <Badge variant="secondary" className="mb-2">
                  {selectedAreaData.name}
                </Badge>
                {/* Badge opcional: Ciclo educativo si fue especificado */}
                {selectedGrade && (
                  <Badge variant="outline" className="ml-2">
                    {grades.find(g => g.id === selectedGrade)?.name}
                  </Badge>
                )}
                {/* Badge opcional: Materia LOMLOE si fue especificada */}
                {selectedSubject && (
                  <Badge variant="outline" className="ml-2 mt-1">
                    {selectedSubject}
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}

        {/* 
          CONTROLES DE NAVEGACIÓN Y CONFIRMACIÓN
          Panel de acción que permite retroceso o avance en el flujo investigativo
        */}
        <div className="flex gap-3 pt-3 sm:pt-4">
          {/* Botón de retroceso para permitir reconsideración de la modalidad */}
          <Button 
            variant="outline" 
            onClick={onBack}
            className="flex-1"
            data-testid="button-back"
          >
            Volver
          </Button>
          {/* 
            Botón de confirmación contextual:
            - Habilitado solo con dimensión pedagógica seleccionada
            - Inicia el flujo principal de intercambio investigativo
          */}
          <Button 
            onClick={handleSubmit}
            disabled={!selectedArea}
            className="flex-1"
            data-testid="button-continue"
          >
            Continuar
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