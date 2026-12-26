# Guía de contribución

Gracias por mejorar **MEGAHUB v3.0 MPA**. Sigue estas convenciones para mantener el repositorio limpio, tipado en modo estricto y desplegable en todo momento.

## Flujo de trabajo

1. Crea una rama desde `main`:

~~~bash
git checkout -b feat/descripcion-corta
~~~

2. Realiza cambios pequeños y enfocados en una sola aplicación o módulo del sistema.
3. Verifica antes de confirmar:

~~~bash
npm run discover && npm run typecheck && npm run build
~~~

4. Si modificaste herramientas nativas en `public/downloads/`, valida también sus pruebas:

~~~bash
python3 public/downloads/engcore.py --self-test
python3 public/downloads/morphoforge_engine.py --self-test
~~~

5. Abre un Pull Request siguiendo la plantilla automática.

## Convención de commits

Se utiliza **Conventional Commits**:

- `feat(<slug>):` nueva funcionalidad o aplicación (ej. `feat(spatial-studio):`)
- `fix(<slug>):` corrección de fallo (ej. `fix(dev-workbench):`)
- `perf:` mejora de rendimiento (Web Workers, WASM, shaders, renderizado)
- `docs:` documentación (`README.md`, `CONTRIBUTING.md`, etc.)
- `chore(ci):` mantenimiento, dependencias o workflows

## Reglas para aplicaciones MPA (`apps/<slug>`)

- Usa `npm run new-app` para generar la estructura base en `apps/<slug>` con `app.manifest.json`, `index.html` y `src/main.tsx`.
- El nombre de la carpeta debe ser un *slug* en minúsculas con guiones (`kebab-case`, sin espacios ni mayúsculas).
- Todo `app.manifest.json` debe incluir `name`, `slug`, `category`, `status`, `description`, `icon`, `accentColor` y `runtime`.
- Aísla los estilos propios de cada aplicación reutilizando las variables globales de `../../../src/tokens.css`.
- Prohíbe el uso de `any` y `dangerouslySetInnerHTML`; el código debe superar `tsc --noEmit` con `strict: true` y `noUnusedLocals: true`.
- Libera explícitamente recursos al desmontar (timers, `Web Worker`, `AudioContext`, streams de cámara/USB y geometrías/texturas/renderers en Three.js / WebGPU / WebGL2).
- Toda referencia cruzada entre aplicaciones debe leer dinámicamente `APPS` desde `../../../src/apps.generated.ts` (Single Source of Truth), abriendo enlaces externos o entre apps con `target="_blank" rel="noopener noreferrer"`.
- Para software nativo en `public/downloads/`, evita dependencias externas obligatorias e incluye un modo `--self-test`.
