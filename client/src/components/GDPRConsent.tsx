import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Shield, Info } from 'lucide-react'
import teachersCollaboration from '@assets/imagenapp_1757876290156.png'

interface GDPRConsentProps {
  onAccept: () => void
  onDecline: () => void
  onBack: () => void
}

export function GDPRConsent({ onAccept, onDecline, onBack }: GDPRConsentProps) {
  const [accepted, setAccepted] = useState(false)

  const handleAccept = () => {
    if (accepted) {
      onAccept()
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mb-4">
          <img 
            src={teachersCollaboration} 
            alt="Ciclo de retroalimentación educativa" 
            className="w-24 h-16 object-cover rounded mx-auto mb-4"
            data-testid="img-small-collaboration"
          />
        </div>
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-xl font-semibold">Protección de Datos Personales</CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 sm:space-y-4">
        <div className="bg-muted/50 p-3 sm:p-4 rounded-lg">
          <div className="flex items-start gap-2">
            <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="text-sm leading-relaxed">
              <p className="font-medium mb-3">CLÁUSULA INFORMATIVA</p>
              <ul className="space-y-2 text-muted-foreground">
                <li><strong>Responsable:</strong> INNOVAGOGÍA</li>
                <li><strong>Finalidad:</strong> Gestionar y responder a las consultas o comunicaciones recibidas a través del formulario de contacto.</li>
                <li><strong>Legitimación:</strong> Consentimiento del interesado. Los datos se alojarán en los servidores de Raiola Networks S.L</li>
                <li><strong>Destinatarios:</strong> No se cederán datos salvo obligación legal.</li>
                <li><strong>Derechos:</strong> Tiene derecho a acceder, rectificar y suprimir los datos, así como otros derechos.</li>
                <li><strong>Información adicional:</strong> Puede consultar la información adicional en el siguiente enlace.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Checkbox 
              id="gdpr-consent" 
              checked={accepted}
              onCheckedChange={(checked) => setAccepted(checked === true)}
              data-testid="checkbox-gdpr-consent"
            />
            <label 
              htmlFor="gdpr-consent" 
              className="text-sm leading-relaxed cursor-pointer"
            >
              He leído y acepto la Política de Privacidad de este sitio web.
            </label>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-3 sm:pt-4">
          <Button 
            variant="outline" 
            onClick={onBack}
            data-testid="button-back-from-gdpr"
          >
            Volver
          </Button>
          <Button 
            variant="outline" 
            onClick={onDecline}
            className="flex-1"
            data-testid="button-gdpr-decline"
          >
            No acepto
          </Button>
          <Button 
            onClick={handleAccept}
            disabled={!accepted}
            className="flex-1"
            data-testid="button-gdpr-accept"
          >
            <span className="hidden sm:inline">Acepto y continuar</span>
            <span className="sm:hidden">Acepto</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}