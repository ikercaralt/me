## Resumen

<!-- Describe brevemente qué cambia y por qué. -->

## Alcance

- [ ] Lanzador principal (`src/` o `scripts/`)
- [ ] Aplicación MPA (`apps/<slug>/`)
- [ ] Herramienta nativa (`public/downloads/`)
- [ ] Documentación / CI (`.github/`, `.devcontainer/`, `README.md`, `docs/`)

## Verificación previa

- [ ] `npm run discover` ejecutado sin errores
- [ ] `npm run typecheck` pasa en verde (`strict: true`, `noUnusedLocals: true`)
- [ ] `npm run build` compila lanzador, apps MPA y descargas en `dist/`
- [ ] Si aplica a `public/downloads/`, `--self-test` pasa en verde
- [ ] Recursos liberados al desmontar (timers, Workers, AudioContext, GPU/Three.js)
- [ ] Sin `any`, sin `dangerouslySetInnerHTML`, sin secretos ni archivos `.env`
- [ ] Comprobado en escritorio y móvil/tablet
