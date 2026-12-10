/**
 * @fileoverview GDPRConsent - Componente de consentimiento informado y protección de datos
 * 
 * CONTEXTO ÉTICO Y LEGAL DE LA INVESTIGACIÓN DOCTORAL:
 * Este componente implementa los requisitos éticos fundamentales para la participación
 * voluntaria e informada en la investigación doctoral "Intercambio de conocimiento pedagógico
 * en educación primaria mediante retroalimentación horizontal".
 * 
 * FUNDAMENTACIÓN ÉTICA Y METODOLÓGICA:
 * Basado en los principios de:
 * - Declaración de Helsinki para investigación con seres humanos
 * - Reglamento General de Protección de Datos (GDPR/RGPD) UE 2016/679
 * - Código Ético de Investigación Educativa
 * - Estándares de consentimiento informado en investigación cualitativa
 * 
 * FUNCIÓN METODOLÓGICA CRÍTICA:
 * 1. CONSENTIMIENTO INFORMADO: Garantiza participación voluntaria y consciente
 * 2. TRANSPARENCIA INVESTIGATIVA: Clarifica propósitos, métodos y uso de datos
 * 3. PROTECCIÓN DE DERECHOS: Informa sobre derechos de los participantes
 * 4. LEGITIMIDAD ACADÉMICA: Establece base legal para la recolección de datos
 * 
 * ELEMENTOS ÉTICOS IMPLEMENTADOS:
 * 
 * • INFORMACIÓN TRANSPARENTE:
 *   - Identificación del responsable de la investigación (INNOVAGOGÍA)
 *   - Finalidad específica del estudio doctoral
 *   - Base legal del tratamiento de datos (consentimiento)
 *   - Derechos de los participantes (acceso, rectificación, supresión)
 * 
 * • VOLUNTARIEDAD:
 *   - Opción clara de aceptación o rechazo
 *   - Posibilidad de retroceder en el proceso
 *   - No coerción para la participación
 * 
 * • CONTROL DEL PARTICIPANTE:
 *   - Checkbox de confirmación explícita
 *   - Información clara sobre implicaciones
 *   - Reversibilidad de la decisión
 * 
 * IMPORTANCIA PARA LA RETROALIMENTACIÓN HORIZONTAL:
 * El consentimiento ético es prerequisito para establecer:
 * - Confianza entre participantes del intercambio
 * - Legitimidad en el uso de experiencias pedagógicas compartidas
 * - Marco legal para la publicación académica de resultados
 * - Protección de la privacidad docente en el contexto investigativo
 * 
 * CONTRIBUCIÓN AL RIGOR METODOLÓGICO:
 * Asegura que todos los datos recolectados durante el intercambio pedagógico
 * cumplan con estándares éticos internacionales, permitiendo su uso legítimo
 * en publicaciones académicas y presentaciones científicas.
 * 
 * RELACIÓN CON LAS 4 ÁREAS PEDAGÓGICAS:
 * Aunque transversal, este componente es especialmente relevante para:
 * - Convivencia: Establece normas éticas de respeto mutuo
 * - Evaluación: Define criterios éticos para valorar experiencias compartidas
 * 
 * @author Investigación Doctoral - Cátedra Eduemer
 * @version 1.0.0 - Plataforma de Intercambio Pedagógico
 * @ethical-compliance GDPR, Declaración de Helsinki, Código Ético Investigación Educativa
 */

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Shield, Info, AlertTriangle } from 'lucide-react'
import teachersCollaboration from '@assets/imagenapp_1757876290156.png'
import teachersMeetingBg from '@assets/stock_images/group_of_teachers_ha_89252de1.jpg'

/**
 * Props del componente GDPRConsent
 * 
 * @interface GDPRConsentProps
 * @property {function} onAccept - Callback ejecutado tras consentimiento afirmativo (inicia participación)
 * @property {function} onDecline - Callback ejecutado tras rechazo (termina proceso sin participación)
 * @property {function} onBack - Función de navegación retrospectiva (permite reconsideración)
 */
interface GDPRConsentProps {
  onAccept: () => void
  onDecline: () => void
  onBack: () => void
}

/**
 * Componente GDPRConsent - Portal de consentimiento ético investigativo
 * 
 * Implementa la fase crítica de obtención de consentimiento informado,
 * constituyendo el requisito ético fundamental para la participación legítima
 * en la investigación doctoral. Sin este consentimiento, no es éticamente
 * permisible proceder con la recolección de datos investigativos.
 * 
 * FUNCIONES ÉTICAS IMPLEMENTADAS:
 * 1. Información transparente sobre el estudio doctoral
 * 2. Clarificación de derechos y obligaciones
 * 3. Obtención de consentimiento explícito y documentado
 * 4. Respeto por la autonomía y voluntariedad del participante
 * 
 * @param {GDPRConsentProps} props - Propiedades del componente
 * @returns {JSX.Element} Interfaz de consentimiento informado
 */
export function GDPRConsent({ onAccept, onDecline, onBack }: GDPRConsentProps) {
  // Estado de consentimiento: controla la habilitación del botón de aceptación
  const [accepted, setAccepted] = useState(false)

  /**
   * Procesador de consentimiento afirmativo
   * 
   * Valida que el checkbox de consentimiento esté marcado antes de proceder.
   * Este mecanismo de doble verificación (checkbox + botón) asegura que el
   * consentimiento sea deliberado y consciente, cumpliendo con estándares
   * éticos de investigación educativa.
   * 
   * @function handleAccept
   */
  const handleAccept = () => {
    if (accepted) {
      // Solo procede si hay consentimiento explícito marcado
      onAccept()
    }
  }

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
        {/* Imagen contextual que mantiene la coherencia visual con el estudio */}
        <div className="mb-4">
          <img 
            src={teachersCollaboration} 
            alt="Ciclo de retroalimentación educativa" 
            className="w-24 h-16 object-cover rounded mx-auto mb-4"
            data-testid="img-small-collaboration"
          />
        </div>
        {/* Icono de seguridad que simboliza la protección de datos y derechos */}
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        {/* Título que enfatiza el aspecto de protección de derechos */}
        <CardTitle className="text-xl font-semibold">Protección de Datos Personales</CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 sm:space-y-4">
        {/* 
          SECCIÓN INFORMATIVA LEGAL: CLÁUSULA GDPR COMPLETA
          Proporciona toda la información requerida por el Reglamento General
          de Protección de Datos para el consentimiento informado válido.
        */}
        <div className="bg-muted/50 p-3 sm:p-4 rounded-lg">
          <div className="flex items-start gap-2">
            {/* Icono informativo que indica la naturaleza legal del contenido */}
            <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="text-sm leading-relaxed">
              {/* Encabezado que identifica la sección como cláusula legal formal */}
              <p className="font-medium mb-3">CLÁUSULA INFORMATIVA</p>
              <ul className="space-y-2 text-muted-foreground">
                {/* Identificación del responsable del tratamiento de datos */}
                <li><strong>Responsable:</strong> INNOVAGOGÍA</li>
                {/* Finalidad específica del tratamiento en el contexto investigativo */}
                <li><strong>Finalidad:</strong> Gestionar las experiencias pedagógicas y conversaciones de formación docente y, con consentimiento, investigar la utilidad de EDUCAbot (Universidad de Almería). Los datos no se usan en ninguna actuación de la inspección educativa.</li>
                {/* Base legal del tratamiento (consentimiento) y ubicación de datos */}
                <li><strong>Legitimación:</strong> Consentimiento de la persona interesada. Procesan datos por cuenta del responsable Anthropic (IA, en EE. UU., con las garantías del art. 46 RGPD), Render (alojamiento, UE) y Neon (base de datos).</li>
                {/* Política de no cesión de datos (protección de privacidad) */}
                <li><strong>Destinatarios:</strong> No se cederán datos salvo obligación legal.</li>
                {/* Enumeración de derechos del participante según GDPR */}
                <li><strong>Derechos:</strong> Tiene derecho a acceder, rectificar y suprimir los datos, así como otros derechos.</li>
                {/* Referencia a información adicional (transparencia completa) */}
                <li><strong>Información adicional:</strong> Puede consultar la información adicional en el siguiente enlace.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 
          AVISO DE MINIMIZACIÓN DE DATOS: NO COMPARTIR DATOS PERSONALES
          Recuerda al docente que no debe incluir datos de carácter personal
          sobre alumnos, otros docentes o el centro educativo. Es un requisito
          ético y legal clave para proteger a terceros que no han consentido.
        */}
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 sm:p-4 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm leading-relaxed">
              <p className="font-medium mb-1 text-amber-800 dark:text-amber-200">
                No compartas datos personales
              </p>
              <p className="text-amber-700 dark:text-amber-300">
                Al describir tu experiencia, por favor <strong>no incluyas datos
                de carácter personal</strong> sobre alumnos, otros docentes o el
                centro educativo (nombres y apellidos, DNI, teléfonos, correos,
                direcciones o el nombre del colegio). Cuenta tu práctica de forma
                anónima. Si detectamos algún dato de este tipo, te avisaremos y
                <strong> no se guardará</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* 
          SECCIÓN DE CONSENTIMIENTO EXPLÍCITO
          Implementa el mecanismo de obtención de consentimiento específico,
          libre, informado, inequívoco y documentado según GDPR.
        */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            {/* 
              Checkbox de consentimiento: Elemento crítico que captura
              la decisión explícita del participante de formar parte del estudio.
            */}
            <Checkbox 
              id="gdpr-consent" 
              checked={accepted}
              onCheckedChange={(checked) => setAccepted(checked === true)}
              data-testid="checkbox-gdpr-consent"
            />
            {/* 
              Etiqueta de consentimiento: Texto legal que el participante
              debe leer y aceptar conscientemente para proceder.
            */}
            <label 
              htmlFor="gdpr-consent" 
              className="text-sm leading-relaxed cursor-pointer"
            >
              He leído y acepto la Política de Privacidad de este sitio web.
            </label>
          </div>
        </div>

        {/* 
          PANEL DE DECISIÓN ÉTICA: CONTROLES DE CONSENTIMIENTO
          Proporciona opciones claras y equilibradas para la decisión del participante,
          respetando su autonomía y derecho a no participar.
        */}
        <div className="flex flex-col sm:flex-row gap-3 pt-3 sm:pt-4">
          {/* Botón de retroceso: permite reconsiderar antes de decidir */}
          <Button 
            variant="outline" 
            onClick={onBack}
            data-testid="button-back-from-gdpr"
          >
            Volver
          </Button>
          {/* 
            Botón de rechazo: opción explícita para NO participar en el estudio.
            Su presencia asegura que la participación sea genuinamente voluntaria.
          */}
          <Button 
            variant="outline" 
            onClick={onDecline}
            className="flex-1"
            data-testid="button-gdpr-decline"
          >
            No acepto
          </Button>
          {/* 
            Botón de aceptación: solo se activa tras marcar el checkbox de consentimiento.
            Implementa el mecanismo de doble verificación ética requerido.
          */}
          <Button 
            onClick={handleAccept}
            disabled={!accepted}
            className="flex-1"
            data-testid="button-gdpr-accept"
          >
            {/* Texto adaptativo según tamaño de pantalla */}
            <span className="hidden sm:inline">Acepto y continuar</span>
            <span className="sm:hidden">Acepto</span>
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