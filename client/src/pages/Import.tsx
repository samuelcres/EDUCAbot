import { useState } from 'react'
import { Link } from 'wouter'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/ThemeToggle'
import { ThemeProvider } from '@/components/ThemeProvider'
import { useToast } from '@/hooks/use-toast'
import { queryClient } from '@/lib/queryClient'
import { Upload, FileJson, CheckCircle2, AlertCircle, ArrowLeft, Loader2, Trash2 } from 'lucide-react'

interface ImportError {
  index: number
  title?: string
  error: string
}

interface ImportResult {
  importedCount: number
  failedCount: number
  errors: ImportError[]
}

interface ParsedFile {
  name: string
  count: number
  data: unknown
}

/**
 * Cuenta cuántas experiencias contiene un cuerpo JSON flexible
 * (objeto suelto, array o { experiencias: [...] } / { experiences: [...] }).
 */
function countExperiences(data: unknown): number {
  if (Array.isArray(data)) return data.length
  if (data !== null && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    if (Array.isArray(obj.experiencias)) return obj.experiencias.length
    if (Array.isArray(obj.experiences)) return obj.experiences.length
    return 1
  }
  return 0
}

export default function Import() {
  const { toast } = useToast()
  const [files, setFiles] = useState<ParsedFile[]>([])
  const [isImporting, setIsImporting] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)

  const totalCount = files.reduce((sum, f) => sum + f.count, 0)

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setResult(null)
    const parsed: ParsedFile[] = []

    for (const file of Array.from(fileList)) {
      try {
        const text = await file.text()
        const data = JSON.parse(text)
        const count = countExperiences(data)
        if (count === 0) {
          toast({
            title: `Archivo vacío: ${file.name}`,
            description: 'No se encontraron experiencias en este archivo.',
            variant: 'destructive',
          })
          continue
        }
        parsed.push({ name: file.name, count, data })
      } catch {
        toast({
          title: `Archivo no válido: ${file.name}`,
          description: 'Asegúrate de que sea un archivo .json con formato correcto.',
          variant: 'destructive',
        })
      }
    }

    if (parsed.length > 0) {
      setFiles((prev) => [...prev, ...parsed])
    }
  }

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name))
    setResult(null)
  }

  const handleImport = async () => {
    if (files.length === 0) return
    setIsImporting(true)
    setResult(null)

    const merged: ImportResult = { importedCount: 0, failedCount: 0, errors: [] }

    try {
      for (const file of files) {
        try {
          // Usamos fetch directo (no apiRequest) porque el importador responde 400
          // cuando ningún elemento es válido, pero el cuerpo sigue trayendo los
          // errores por elemento que queremos mostrar en lugar de descartarlos.
          const response = await fetch('/api/experiences/import', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(file.data),
          })
          const data = (await response.json()) as ImportResult
          merged.importedCount += data.importedCount ?? 0
          merged.failedCount += data.failedCount ?? 0
          if (Array.isArray(data.errors)) {
            merged.errors.push(
              ...data.errors.map((e) => ({
                ...e,
                title: e.title ?? `${file.name} #${e.index + 1}`,
              }))
            )
          }
        } catch {
          // Fallo de red o respuesta no-JSON para este archivo concreto:
          // lo registramos como error pero seguimos con los demás.
          merged.failedCount += file.count
          merged.errors.push({
            index: 0,
            title: file.name,
            error: 'No se pudo procesar este archivo (error de red o respuesta inválida).',
          })
        }
      }

      setResult(merged)
      queryClient.invalidateQueries({ queryKey: ['/api/experiences'] })

      if (merged.importedCount > 0) {
        toast({
          title: 'Importación completada',
          description: `${merged.importedCount} experiencia(s) añadidas al repositorio.`,
        })
        setFiles([])
      } else {
        toast({
          title: 'No se importó ninguna experiencia',
          description: 'Revisa los errores mostrados y corrige los archivos.',
          variant: 'destructive',
        })
      }
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <ThemeProvider>
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-2 p-4 border-b">
        <Link href="/">
          <Button variant="ghost" size="sm" data-testid="button-back-home">
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Button>
        </Link>
        <h1 className="text-base font-semibold">Importar experiencias</h1>
        <ThemeToggle />
      </header>

      <main className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Cargar experiencias preparadas</CardTitle>
            <CardDescription>
              Sube uno o varios archivos <code>.json</code> con experiencias ya redactadas.
              Se convertirán al formato del repositorio, se anonimizan los datos personales
              y quedarán disponibles para todos los maestros.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label
              htmlFor="import-input"
              className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-8 text-center cursor-pointer hover-elevate"
              data-testid="dropzone-import"
            >
              <Upload className="w-8 h-8 text-muted-foreground" />
              <span className="font-medium">Selecciona archivos JSON</span>
              <span className="text-sm text-muted-foreground">
                Puedes elegir varios a la vez
              </span>
              <input
                id="import-input"
                type="file"
                accept="application/json,.json"
                multiple
                className="hidden"
                data-testid="input-import-files"
                onChange={(e) => {
                  handleFiles(e.target.files)
                  e.target.value = ''
                }}
              />
            </label>

            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between gap-2 rounded-md border p-3"
                    data-testid={`file-item-${file.name}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileJson className="w-4 h-4 shrink-0 text-muted-foreground" />
                      <span className="truncate text-sm">{file.name}</span>
                      <Badge variant="secondary">{file.count}</Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(file.name)}
                      data-testid={`button-remove-${file.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground">
                {totalCount > 0
                  ? `${totalCount} experiencia(s) lista(s) para importar`
                  : 'Ninguna experiencia seleccionada'}
              </span>
              <Button
                onClick={handleImport}
                disabled={files.length === 0 || isImporting}
                data-testid="button-import"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Importando...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Importar {totalCount > 0 ? `(${totalCount})` : ''}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card data-testid="card-import-result">
            <CardHeader>
              <CardTitle>Resultado de la importación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-500" />
                  <span className="font-medium" data-testid="text-imported-count">
                    {result.importedCount} importadas
                  </span>
                </div>
                {result.failedCount > 0 && (
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-destructive" />
                    <span className="font-medium" data-testid="text-failed-count">
                      {result.failedCount} con errores
                    </span>
                  </div>
                )}
              </div>

              {result.errors.length > 0 && (
                <div className="space-y-2">
                  {result.errors.map((err, i) => (
                    <div
                      key={i}
                      className="rounded-md border p-3 text-sm"
                      data-testid={`error-item-${i}`}
                    >
                      <p className="font-medium">{err.title || `Experiencia #${err.index + 1}`}</p>
                      <p className="text-muted-foreground mt-1">{err.error}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Formato aceptado</CardTitle>
            <CardDescription>
              Cada experiencia puede incluir estos campos. Son obligatorios{' '}
              <strong>titulo</strong>, <strong>area</strong> y al menos un campo descriptivo
              (por ejemplo <strong>descripcion</strong>, <strong>necesidad_detectada</strong> o{' '}
              <strong>efectividad</strong>).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-md bg-muted p-4 text-xs">
{`{
  "titulo": "Mediación escolar entre iguales",
  "area": "convivencia",
  "necesidad_detectada": "...",
  "descripcion": "...",
  "innovacion": "...",
  "efectividad": "...",
  "sostenibilidad": "...",
  "replicabilidad": "...",
  "curso": "5",
  "materia": "Educación en Valores"
}`}
            </pre>
            <p className="text-sm text-muted-foreground mt-3">
              El área acepta: <code>diversidad</code>, <code>metodologia</code>,{' '}
              <code>convivencia</code> o <code>evaluacion</code>. También puedes subir un array{' '}
              <code>[ ... ]</code> o un objeto <code>{'{ "experiencias": [ ... ] }'}</code> con
              varias.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
    </ThemeProvider>
  )
}
