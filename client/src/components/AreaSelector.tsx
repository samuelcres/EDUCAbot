import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Users, BookOpen, Heart, ClipboardCheck, GraduationCap } from 'lucide-react'

interface AreaSelectorProps {
  mode: 'share' | 'learn'
  onSubmit: (data: AreaSelectionData) => void
  onBack: () => void
}

export interface AreaSelectionData {
  area: string
  grade?: string
  subject?: string
}

const areas = [
  { id: 'diversidad', name: 'Atención a la Diversidad', icon: Users, color: 'bg-blue-500' },
  { id: 'metodologia', name: 'Metodología', icon: BookOpen, color: 'bg-green-500' },
  { id: 'convivencia', name: 'Convivencia', icon: Heart, color: 'bg-red-500' },
  { id: 'evaluacion', name: 'Evaluación', icon: ClipboardCheck, color: 'bg-purple-500' }
]

const grades = [
  { id: '1', name: '1º Primaria' },
  { id: '2', name: '2º Primaria' },
  { id: '3', name: '3º Primaria' },
  { id: '4', name: '4º Primaria' },
  { id: '5', name: '5º Primaria' },
  { id: '6', name: '6º Primaria' }
]

const subjects = [
  'Lengua Castellana y Literatura',
  'Matemáticas',
  'Ciencias de la Naturaleza',
  'Ciencias Sociales',
  'Lengua Extranjera (Inglés)',
  'Educación Artística',
  'Educación Física',
  'Educación en Valores Cívicos y Éticos'
]

export function AreaSelector({ mode, onSubmit, onBack }: AreaSelectorProps) {
  const [selectedArea, setSelectedArea] = useState<string>('')
  const [selectedGrade, setSelectedGrade] = useState<string>('')
  const [selectedSubject, setSelectedSubject] = useState<string>('')

  const handleSubmit = () => {
    if (selectedArea) {
      onSubmit({
        area: selectedArea,
        grade: selectedGrade || undefined,
        subject: selectedSubject || undefined
      })
    }
  }

  const selectedAreaData = areas.find(a => a.id === selectedArea)

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-semibold flex items-center justify-center gap-2">
          <GraduationCap className="w-5 h-5" />
          {mode === 'share' ? 'Compartir experiencia en...' : 'Aprender sobre...'}
        </CardTitle>
        <p className="text-muted-foreground">
          Selecciona el área educativa {mode === 'share' ? 'sobre la que quieres compartir' : 'que te interesa'}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div>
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
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isSelected ? 'bg-primary-foreground/20' : 'bg-primary/10'
                    }`}>
                      <Icon className={`w-4 h-4 ${
                        isSelected ? 'text-primary-foreground' : 'text-primary'
                      }`} />
                    </div>
                    <span className="text-sm font-medium">{area.name}</span>
                  </div>
                </Button>
              )
            })}
          </div>
        </div>

        {selectedArea && (
          <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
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

            {selectedAreaData && (
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <selectedAreaData.icon className="w-4 h-4 text-primary" />
                  <span className="font-medium text-sm">Área seleccionada:</span>
                </div>
                <Badge variant="secondary" className="mb-2">
                  {selectedAreaData.name}
                </Badge>
                {selectedGrade && (
                  <Badge variant="outline" className="ml-2">
                    {grades.find(g => g.id === selectedGrade)?.name}
                  </Badge>
                )}
                {selectedSubject && (
                  <Badge variant="outline" className="ml-2 mt-1">
                    {selectedSubject}
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <Button 
            variant="outline" 
            onClick={onBack}
            className="flex-1"
            data-testid="button-back"
          >
            Volver
          </Button>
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
  )
}