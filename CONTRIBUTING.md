# Guía de contribución

Gracias por mejorar **MEGAHUB**. Sigue estas convenciones para mantener el repositorio limpio, consistente y desplegable en todo momento.

## Flujo de trabajo

1. Crea una rama desde `main`:

~~~bash
git checkout -b feat/descripcion-corta
~~~

2. Realiza cambios pequeños y enfocados en un solo módulo o componente.
3. Verifica antes de confirmar:

~~~bash
npm run sync && npm run typecheck && npm run build
~~~

4. Abre un Pull Request siguiendo la plantilla automática.

## Convención de commits

Se utiliza **Conventional Commits**:

- `feat(webN):` nueva funcionalidad o módulo
- `fix(webN):` corrección de fallo
- `perf:` mejora de rendimiento
- `docs:` documentación (`README.md`, `CONTRIBUTING.md`, etc.)
- `chore(ci):` mantenimiento, dependencias o workflows

## Reglas para módulos (`webN`)

- El nombre de la carpeta debe seguir el patrón `web` + número (`web1`, `web2`, …, `web41`).
- En módulos React (`webN/src/index.tsx`), aísla todas las clases CSS bajo el prefijo `.webN-*`.
- No uses `any` sin justificación ni `dangerouslySetInnerHTML`.
- Evita dependencias externas innecesarias si puede resolverse con Web APIs estándar.
