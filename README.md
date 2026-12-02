# EDUCAbot®

Plataforma de retroalimentación formativa entre docentes, base de la tesis doctoral de Samuel Crespo Ramos (Universidad de Almería). Los docentes comparten experiencias, recomendaciones y Buenas Prácticas Docentes en cuatro ámbitos (Atención a la Diversidad, Metodología, Convivencia y Evaluación) y aprenden de las de otros, con retroalimentación generada por IA.

Web: https://educabot-m8nx.onrender.com/

## Estructura

| Ruta | Contenido |
|---|---|
| `client/index.html` | Aplicación actual (HTML, CSS y JavaScript en un solo archivo) |
| `client/clasica.html` + `client/src/` | Versión validada por el panel de expertos (React), servida en `/clasica.html` |
| `server/` | API en Express: repositorio, valoraciones, IA (`ai.ts`), investigación (`research.ts`) |
| `shared/` | Esquema de datos y detección de datos personales |

Páginas especiales: `/admin` (moderación, resumen y exportación), `/privacidad`, `/participacion`.

## Despliegue

Render (servicio `educabot`, despliegue automático desde `main`) y base de datos PostgreSQL en Neon. Las tablas se crean y actualizan solas al arrancar.

Variables de entorno:

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión a Neon (obligatoria para guardar datos) |
| `ANTHROPIC_API_KEY` | Activa la retroalimentación con IA |
| `ADMIN_TOKEN` | Clave del panel `/admin` y de la importación masiva |
| `CONTACTO_PRIVACIDAD` | Correo que se muestra en la política de privacidad |
| `MODERACION_PREVIA` | `1` para que nada se publique sin aprobación |
| `AI_DAILY_LIMIT` | Máximo de llamadas a la IA al día (300 por defecto) |

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5000
npm run build && npm start
```
