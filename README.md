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

Páginas especiales: `/admin` (moderación, resumen y exportación), `/privacidad`, `/participacion`, `/mis-sugerencias` y `/manual/` (manual de uso ilustrado, en `client/public/manual/`).

## Sugerencias de quien usa EDUCAbot

- **Buzón abierto**: «Sugerir una mejora» al pie de cada pantalla, en la portada y en Mi espacio (fallo, idea de mejora o duda). Es anónimo y pasa por la capa de anonimización. El equipo de prueba con enlace personal usa el mismo formulario desde el botón «Informar».
- **Mis sugerencias** (`/mis-sugerencias`): cada dispositivo ve el estado de lo que envió y la nota pública de lo que se ha hecho.
- **Mejoras en la portada**: al marcar un aviso como «resuelto» en `/admin › Avisos y sugerencias` con una nota pública, la nota aparece en la portada.
- **Valoración rápida** (1 a 5 y comentario opcional) tras publicar una práctica, una recomendación o un caso propio, y tras la retroalimentación de un caso; como mucho una vez cada tres semanas por momento.
- **Resumen semanal**: `/admin › Avisos y sugerencias` muestra un enlace privado de solo lectura (`/api/resumen/<clave>`, derivada de `ADMIN_TOKEN`) para programar el resumen por correo.

## Avisos inmediatos por correo

Cuando llega una sugerencia, una aportación, un comentario, un «lo he probado» o una valoración rápida, `server/avisos.ts` lo envía a un script de Google Apps Script, que manda el correo. Las novedades del mismo minuto van en un solo mensaje. Instalación (una vez):

1. En https://script.google.com, crea un proyecto, pega `docs/avisos-apps-script.gs` y pon en `CLAVE` una clave aleatoria de 20 caracteres o más.
2. Ejecuta `probar` y acepta el permiso: debe llegar un correo de prueba.
3. «Implementar › Nueva implementación › Aplicación web», con «Ejecutar como: yo» y «Quién tiene acceso: cualquier persona». Copia la URL, que termina en `/exec`.
4. En Render, añade `AVISOS_URL` (esa URL) y `AVISOS_CLAVE` (la misma clave).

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
| `AVISOS_URL`, `AVISOS_CLAVE` | Avisos inmediatos por correo (sin ellas, desactivados) |
| `AI_DAILY_LIMIT` | Máximo de llamadas a la IA al día (300 por defecto) |

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5000
npm run build && npm start
```
