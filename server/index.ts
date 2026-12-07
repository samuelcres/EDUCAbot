/**
 * @fileoverview Servidor Principal de la Plataforma de Investigación Doctoral
 * 
 * CONTEXTO DE INVESTIGACIÓN:
 * Este archivo configura el servidor web principal que soporta la plataforma digital
 * desarrollada como parte de una investigación doctoral sobre retroalimentación 
 * horizontal entre maestros de educación primaria.
 * 
 * La plataforma permite a los docentes compartir, evaluar y reflexionar sobre 
 * experiencias pedagógicas innovadoras, facilitando el intercambio de conocimiento
 * entre pares y promoviendo la mejora continua de las prácticas educativas.
 * 
 * OBJETIVOS PEDAGÓGICOS:
 * - Facilitar el intercambio de experiencias pedagógicas entre docentes
 * - Promover la reflexión colaborativa sobre prácticas educativas
 * - Generar datos cualitativos y cuantitativos para análisis de investigación
 * - Crear un entorno seguro y estructurado para la retroalimentación horizontal
 * 
 * IMPORTANCIA PARA LA INVESTIGACIÓN DOCTORAL:
 * Este servidor centraliza toda la lógica de backend necesaria para capturar
 * las interacciones docentes, registrar patrones de uso y facilitar el análisis
 * de datos para la tesis doctoral.
 * 
 * @author Plataforma de Investigación Doctoral
 * @version 1.0.0
 * @since 2024
 */

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { registerPrivacyGuard } from "./privacy";
import { registerFondos } from "./fondos";
import { setupVite, serveStatic, log } from "./vite";

/**
 * CONFIGURACIÓN DEL SERVIDOR WEB PARA INVESTIGACIÓN ACADÉMICA
 * 
 * Inicialización de la aplicación Express que servirá como backbone
 * tecnológico para la plataforma de investigación doctoral.
 * 
 * Este servidor está diseñado específicamente para:
 * - Soportar las necesidades de una investigación educativa rigurosa
 * - Manejar datos sensibles de experiencias pedagógicas
 * - Facilitar el análisis posterior de patrones de interacción docente
 * - Garantizar la escalabilidad para múltiples instituciones educativas
 */
const app = express();

/**
 * MIDDLEWARE PARA PARSING DE DATOS ESTRUCTURADOS
 * 
 * Configuración esencial para el manejo de datos de experiencias pedagógicas:
 * 
 * 1. express.json(): Procesa datos JSON de experiencias educativas, evaluaciones,
 *    comentarios y metadatos de las interacciones docentes. Fundamental para
 *    la captura estructurada de información cualitativa de la investigación.
 * 
 * 2. express.urlencoded(): Maneja datos de formularios web donde los maestros
 *    ingresan sus experiencias pedagógicas, reflexiones y evaluaciones.
 *    El parámetro 'extended: false' utiliza la librería querystring nativa
 *    para mayor seguridad en el manejo de datos educativos sensibles.
 * 
 * IMPORTANCIA PARA LA INVESTIGACIÓN:
 * Estos middlewares garantizan que toda la información pedagógica compartida
 * por los docentes sea capturada de manera estructurada y consistente,
 * facilitando posteriores análisis cualitativos y cuantitativos.
 */
app.set("trust proxy", 1);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));
// Capa de anonimización: nada con datos personales se registra ni se envía a la IA
registerPrivacyGuard(app);
// Fondos fotográficos servidos desde el propio servidor
registerFondos(app);

/**
 * MIDDLEWARE DE LOGGING PERSONALIZADO PARA ANÁLISIS DE INVESTIGACIÓN
 * 
 * Sistema avanzado de registro de actividades diseñado específicamente para
 * capturar métricas de uso que son cruciales para el análisis de la investigación doctoral.
 * 
 * FUNCIONALIDADES PARA LA INVESTIGACIÓN:
 * 
 * 1. CAPTURA DE MÉTRICAS TEMPORALES:
 *    - Registra el tiempo de respuesta de cada interacción docente
 *    - Permite analizar patrones de comportamiento y engagement
 *    - Identifica posibles puntos de fricción en la experiencia de usuario
 * 
 * 2. ANÁLISIS DE ENGAGEMENT ACADÉMICO:
 *    - Filtra específicamente las llamadas a rutas API (/api) que representan
 *      interacciones pedagógicas significativas (no recursos estáticos)
 *    - Captura respuestas JSON para análisis de contenido educativo
 *    - Registra códigos de estado para identificar errores o problemas de usabilidad
 * 
 * 3. OPTIMIZACIÓN PARA LEGIBILIDAD EN INVESTIGACIÓN:
 *    - Trunca logs largos a 80 caracteres para mantener la legibilidad
 *    - Preserva información crítica mientras evita el ruido en los datos
 *    - Facilita el análisis manual y automatizado de logs
 * 
 * APLICACIONES EN LA TESIS DOCTORAL:
 * - Análisis de patrones de interacción entre docentes
 * - Identificación de tendencias de uso de la plataforma
 * - Evaluación de la efectividad de diferentes funcionalidades
 * - Detección de barreras técnicas que pueden afectar la adopción
 */
app.use((req, res, next) => {
  // Marca temporal de inicio para medir la duración de cada solicitud
  // Crítico para analizar la experiencia de usuario de los docentes
  const start = Date.now();
  const path = req.path;
  
  // Variable para capturar la respuesta JSON que será analizada en la investigación
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  /**
   * INTERCEPTOR DE RESPUESTAS JSON PARA ANÁLISIS DE CONTENIDO EDUCATIVO
   * 
   * Captura las respuestas JSON que contienen datos pedagógicos valiosos
   * como experiencias compartidas, evaluaciones, comentarios y métricas
   * de interacción entre docentes.
   */
  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  /**
   * REGISTRO POST-RESPUESTA PARA MÉTRICAS DE INVESTIGACIÓN
   * 
   * Se ejecuta cuando la respuesta ha sido enviada completamente,
   * permitiendo calcular métricas precisas de rendimiento y engagement.
   */
  res.on("finish", () => {
    const duration = Date.now() - start;
    
    /**
     * FILTRADO ESPECÍFICO PARA RUTAS API EDUCATIVAS
     * 
     * Solo registra interacciones con rutas /api que representan acciones
     * pedagógicamente significativas, excluyendo recursos estáticos
     * que no aportan valor al análisis de investigación.
     */
    if (path.startsWith("/api")) {
      // Construcción del log con información crítica para la investigación
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      
      /**
       * INCLUSIÓN DE CONTENIDO DE RESPUESTA PARA ANÁLISIS CUALITATIVO
       * 
       * Agrega el contenido JSON de la respuesta cuando está disponible,
       * proporcionando contexto adicional para el análisis de datos
       * pedagógicos y patrones de interacción docente.
       */
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      /**
       * TRUNCAMIENTO INTELIGENTE PARA LEGIBILIDAD EN INVESTIGACIÓN
       * 
       * Limita la longitud del log a 80 caracteres para mantener la legibilidad
       * durante el análisis manual de logs, crucial para la investigación cualitativa.
       * El carácter '…' indica truncamiento preservando la información esencial.
       */
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      // Registro final del evento para análisis posterior
      log(logLine);
    }
  });

  next();
});

/**
 * CONFIGURACIÓN ASÍNCRONA PRINCIPAL DEL SERVIDOR DE INVESTIGACIÓN
 * 
 * Función principal que orquesta todos los componentes del servidor
 * necesarios para soportar la plataforma de investigación doctoral.
 */
(async () => {
  /**
   * REGISTRO DE RUTAS API PARA EXPERIENCIAS PEDAGÓGICAS
   * 
   * Integra todas las rutas API documentadas que permiten a los docentes:
   * - Crear y compartir experiencias pedagógicas
   * - Evaluar experiencias de otros maestros
   * - Participar en discusiones educativas
   * - Acceder a métricas de su participación
   * 
   * CONEXIÓN CON LA CAPA DE DATOS:
   * Las rutas se conectan con la capa de almacenamiento que gestiona
   * todas las experiencias pedagógicas, evaluaciones, comentarios y
   * metadatos necesarios para la investigación doctoral.
   * 
   * IMPORTANCIA PARA LA INVESTIGACIÓN:
   * Este registro centralizado facilita el mantenimiento y la evolución
   * de la API conforme avanzan las necesidades de la investigación.
   */
  const server = await registerRoutes(app);

  /**
   * MANEJO CENTRALIZADO DE ERRORES PARA ROBUSTEZ INVESTIGATIVA
   * 
   * Middleware de manejo de errores diseñado para garantizar la estabilidad
   * de la plataforma durante el período de investigación doctoral.
   * 
   * CARACTERÍSTICAS PARA LA INVESTIGACIÓN:
   * - Captura y registra errores para análisis de estabilidad
   * - Proporciona respuestas consistentes que no interrumpen la experiencia docente
   * - Facilita la identificación de problemas técnicos que podrían sesgar los datos
   * - Mantiene la confianza de los participantes en la plataforma
   */
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Respuesta estandarizada que mantiene la experiencia de usuario consistente
    res.status(status).json({ message });
    throw err;
  });

  /**
   * CONFIGURACIÓN DE ENTORNO PARA DESARROLLO Y PRODUCCIÓN
   * 
   * Configuración adaptable que soporta tanto el desarrollo activo de la plataforma
   * como su despliegue en entornos de investigación reales.
   * 
   * ENTORNO DE DESARROLLO:
   * - Integración con Vite para desarrollo ágil de la interfaz de usuario
   * - Hot module replacement para iteración rápida durante el diseño
   * - Herramientas de debugging para identificar y resolver problemas
   * - Configuración optimizada para la experiencia del desarrollador
   * 
   * ENTORNO DE PRODUCCIÓN:
   * - Servicio eficiente de archivos estáticos (CSS, JS, imágenes)
   * - Optimización de recursos para mejor rendimiento con múltiples usuarios
   * - Configuración robusta para uso real por parte de docentes
   * - Gestión de recursos educativos (documentos, imágenes, videos)
   */
  if (app.get("env") === "development") {
    /**
     * INTEGRACIÓN CON VITE PARA DESARROLLO DE INTERFAZ EDUCATIVA
     * 
     * Vite proporciona un entorno de desarrollo moderno que acelera
     * la creación y refinamiento de la interfaz de usuario educativa.
     * 
     * Configurado después de las rutas API para evitar interferencias
     * entre el proxy de desarrollo y las rutas de investigación.
     */
    await setupVite(app, server);
  } else {
    /**
     * SERVICIO DE ARCHIVOS ESTÁTICOS PARA RECURSOS EDUCATIVOS
     * 
     * En producción, sirve eficientemente todos los recursos estáticos
     * necesarios para la plataforma educativa, incluyendo:
     * - Interfaz de usuario compilada y optimizada
     * - Recursos multimedia educativos
     * - Documentación para usuarios docentes
     * - Assets de la identidad visual de la investigación
     */
    serveStatic(app);
  }

  /**
   * CONFIGURACIÓN DEL PUERTO DE ACCESO PARA MAESTROS
   * 
   * PUERTO 5000 COMO PUNTO DE ACCESO ÚNICO:
   * - Puerto estándar no bloqueado por firewalls institucionales
   * - Configuración que funciona en la mayoría de entornos educativos
   * - Punto de acceso único que simplifica la administración de la plataforma
   * 
   * HOST 0.0.0.0 PARA ACCESIBILIDAD UNIVERSAL:
   * - Permite el acceso desde cualquier dispositivo en la red
   * - Fundamental para que los maestros accedan desde diversos contextos:
   *   * Dispositivos personales desde casa
   *   * Computadoras institucionales en escuelas
   *   * Tablets y dispositivos móviles
   *   * Redes educativas con diferentes configuraciones
   * 
   * IMPORTANCIA PARA LA INVESTIGACIÓN DOCTORAL:
   * La accesibilidad universal es crítica para:
   * - Maximizar la participación docente en la investigación
   * - Reducir barreras técnicas que podrían sesgar la muestra
   * - Permitir el acceso flexible que se adapte a los horarios docentes
   * - Garantizar la inclusión de maestros con diferentes niveles de competencia técnica
   * - Facilitar el acceso desde diferentes tipos de instituciones educativas
   */
  const port = parseInt(process.env.PORT || '5000', 10);
  
  /**
   * INICIALIZACIÓN DEL SERVIDOR DE INVESTIGACIÓN DOCTORAL
   * 
   * Configuración final que pone en funcionamiento toda la plataforma
   * de investigación, con parámetros optimizados para un entorno educativo
   * multiusuario y multicultural.
   */
  server.listen({
    port,
    host: "0.0.0.0",       // Acceso universal desde cualquier dispositivo
    reusePort: true,       // Optimización para manejar múltiples conexiones concurrentes
  }, () => {
    // Confirmación de que la plataforma de investigación está operativa
    log(`serving on port ${port}`);
  });
})();