# Política de seguridad

## Modelo de ejecución

MEGAHUB es una aplicación **estática de lado cliente** publicada en GitHub Pages:

- No almacena contraseñas ni ejecuta backend propio.
- Los datos personales (tareas, notas, favoritos, progreso) permanecen exclusivamente en el `localStorage` del navegador de cada visitante.
- Todo el código del repositorio y el bundle publicado son públicos; nunca deben incluirse claves API, tokens ni archivos `.env`.
- Los módulos HTML estáticos se renderizan dentro de un `iframe` con atributo `sandbox`.

## Versiones soportadas

Solo la rama `main` recibe correcciones y despliegues continuos.

## Reportar una vulnerabilidad

Si detectas un problema de seguridad (por ejemplo, XSS, inyección en scripts de CI o exposición accidental de secretos), **no abras un Issue público**. Usa el canal privado **Security → Advisories → Report a vulnerability** del repositorio o contacta directamente con el mantenedor a través de su perfil de GitHub (`@ikercaralt`).

Incluye:

1. Módulo o archivo afectado.
2. Pasos mínimos para reproducirlo.
3. Impacto estimado y posible mitigación si la conoces.
