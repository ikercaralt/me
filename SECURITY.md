# Política de seguridad

## Modelo de ejecución

**MEGAHUB v3.0** se compone de aplicaciones web estáticas aisladas bajo arquitectura **Multi-Page App (MPA)** desplegadas en GitHub Pages, junto con scripts nativos offline en `public/downloads/`:

- No almacena contraseñas ni ejecuta backend propio.
- Cada herramienta se abre en su propia pestaña aislada sin acceso compartido de estado más allá del `localStorage` del navegador del visitante.
- Los flujos de procesamiento intensivo (Regex en Web Workers, WebAssembly binario sin heap JS, procesamiento local de webcam/micrófono/Web Serial) se ejecutan íntegramente en el dispositivo del usuario sin enviar datos a terceros.
- Todo el código del repositorio y los paquetes compilados son públicos; nunca deben incluirse claves API, tokens ni archivos `.env`.

## Versiones soportadas

Solo la rama `main` recibe correcciones y despliegues continuos.

## Reportar una vulnerabilidad

Si detectas un problema de seguridad (por ejemplo, XSS, ReDoS en alguna utilidad, inyección en scripts de CI o exposición accidental de secretos), **no abras un Issue público**. Usa el canal privado **Security → Advisories → Report a vulnerability** del repositorio o contacta directamente con `@ikercaralt`.

Incluye:

1. Aplicación (`apps/<slug>`), script nativo o archivo afectado.
2. Pasos mínimos para reproducirlo.
3. Impacto estimado y posible mitigación si la conoces.
