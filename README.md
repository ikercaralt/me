<div align="center">

<a href="https://ikercaralt.github.io/me/">
  <img src="./docs/banner.svg" alt="MEGAHUB — Modular Web System" width="100%" />
</a>

<br />
<br />

[![Live Site](https://img.shields.io/badge/LIVE-ikercaralt.github.io%2Fme-0a0a0a?style=flat-square&labelColor=181818&color=f2f2f2)](https://ikercaralt.github.io/me/)
[![CI & Deploy](https://github.com/ikercaralt/me/actions/workflows/deploy.yml/badge.svg)](https://github.com/ikercaralt/me/actions/workflows/deploy.yml)
[![React](https://img.shields.io/badge/React-18-0a0a0a?style=flat-square&labelColor=181818&color=8c8c8c)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-0a0a0a?style=flat-square&labelColor=181818&color=8c8c8c)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-0a0a0a?style=flat-square&labelColor=181818&color=8c8c8c)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0a0a0a?style=flat-square&labelColor=181818&color=595959)](./LICENSE)

<p>
  <img src="https://img.shields.io/badge/HTML5-e86a33?style=flat-square&logo=html5&logoColor=0e1116" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-5d98e8?style=flat-square&logo=css3&logoColor=0e1116" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-e4b04a?style=flat-square&logo=javascript&logoColor=0e1116" alt="JavaScript" />
  <img src="https://img.shields.io/badge/TypeScript-5d98e8?style=flat-square&logo=typescript&logoColor=0e1116" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-35b59a?style=flat-square&logo=react&logoColor=0e1116" alt="React" />
  <img src="https://img.shields.io/badge/Vite-9bb55b?style=flat-square&logo=vite&logoColor=0e1116" alt="Vite" />
  <img src="https://img.shields.io/badge/Three.js-eceae3?style=flat-square&logo=threedotjs&logoColor=0e1116" alt="Three.js" />
</p>

**Arquitectura web modular con estética Notion Suizo en negro y grises, autodetección automática de módulos y despliegue continuo en GitHub Pages.**

[Abrir en vivo](https://ikercaralt.github.io/me/) · [Módulos](#módulos-activos) · [Arquitectura](#arquitectura) · [Contribuir](./CONTRIBUTING.md) · [Seguridad](./SECURITY.md)

</div>

---

## Visión

**MEGAHUB** unifica hasta 40 aplicaciones independientes (`web1`–`web40`, escalable a cualquier `webN`) bajo un único *shell* rápido, minimalista y tipado estrictamente en TypeScript. Permite mezclar módulos **React** con *lazy loading* y sitios **HTML/CSS/JS** estáticos dentro del mismo repositorio sin modificar rutas ni menús manualmente.

---

## Módulos activos

| Nº | Módulo | Categoría | Acceso directo | Capacidades principales |
| :--- | :--- | :--- | :--- | :--- |
| `01` | **Panel Central** | Sistemas | [Abrir `#/web1`](https://ikercaralt.github.io/me/#/web1) | Reloj suizo en tiempo real, accesos directos al resto del Hub, gestor de tareas con prioridades, temporizador Pomodoro/Focus con contador de sesiones y notas rápidas autoguardadas. |
| `03` | **Bóveda de Ingeniería** | Editorial | [Abrir `#/web3`](https://ikercaralt.github.io/me/#/web3) | 24 referencias y snippets (Git, Terminal, HTML/CSS, TS/React, VS Code, Seguridad), trampas frecuentes, checklist interactivo de entorno PC, favoritos, snippets propios y backup `.json` / `.md`. |
| `04` | **Dev Workbench** | Datos | [Abrir `#/web4`](https://ikercaralt.github.io/me/#/web4) | JSON Studio (validación, formato, ordenación recursiva, tabla filtrable, generador de interfaces **TypeScript** y exportación **CSV**), Regex Tester seguro con 8 presets, Grid/Flexbox Lab, Base64 UTF-8 / URL / Slug / UUID / SHA-256, conversor CSS/WCAG y referencia HTTP + Utility Types. |
| `05` | **Codex de Ingeniería** | Laboratorio | [Abrir `#/web5`](https://ikercaralt.github.io/me/#/web5) | Enciclopedia enfocada en **JavaScript, TypeScript, C++, Java, Python y GitHub**: 36 guías con errores típicos, comparador lado a lado de 5 lenguajes, quiz técnico con racha y repaso de fallos, roadmap, recursos oficiales y cuaderno personal. |
| `06` | **Lab Electrónica & Automática** | Laboratorio | [Abrir `#/web6`](https://ikercaralt.github.io/me/#/web6) | Estación con tema aislado en **negro obsidiana, grises y blanco neón**: Ley de Ohm/Potencia, divisor de tensión SVG, resistencia LED (serie E12), código IEC de resistencias, análisis RC/RLC con osciloscopio dual, binario/C2, puertas lógicas, Full Adder, Arduino/ESP32 y Laplace/SI. |

> Los módulos `web2` y `web7`–`web40` permanecen como ranuras base listas para incorporar nuevas herramientas sin alterar la arquitectura central.

---

## Arquitectura

~~~text
  ./web1 .. ./web40 (+ futuras webN)
        │
        ├── src/index.tsx    ──► Modo React  (lazy import + ErrorBoundary aislado)
        ├── index.html       ──► Modo HTML   (iframe sandbox + copia a dist/webN/)
        └── (carpeta vacía)  ──► Placeholder (ficha técnica sin romper el build)
        │
        ▼
  scripts/sync-registry.mjs  ──► src/registry.generated.ts
        │
        ▼
  tsc --noEmit  ──►  vite build (base: './')  ──►  scripts/copy-static.mjs
        │
        ▼
  GitHub Actions  ──►  GitHub Pages (Hash Routing: #/webN)
~~~

### Principios de ingeniería aplicados

- **Cero configuración manual:** añadir o editar cualquier carpeta `webN` actualiza el registro automáticamente en `dev`, `build` y CI.
- **Aislamiento de fallos:** cada módulo React se renderiza dentro de un `ErrorBoundary` propio; un error en una web no afecta a las demás.
- **Compatibilidad total con GitHub Pages:** rutas relativas (`base: './'`) y *hash routing* (`#/webN`) eliminan los errores `404` en recargas directas.
- **Estilos encapsulados:** cada módulo usa clases con prefijo propio (`.web1-*`, `.web6-*`) consumiendo los tokens globales de `src/tokens.css`.
- **Seguridad frontend:** sin `dangerouslySetInnerHTML`, enlaces externos con `rel="noopener noreferrer"`, *iframes* con `sandbox` y persistencia local tolerante a errores.
- **Accesibilidad y rendimiento:** `prefers-reduced-motion`, foco visible por teclado, *code splitting*, `useDeferredValue` en búsquedas extensas y vistas adaptables desde móvil (`390px`) hasta escritorio.

---

## Experiencia de navegación y atajos

Vistas disponibles en el índice: **Cuadrícula suiza**, **Tabla ordenable** y **Tablero por estado** (`ACTIVO`, `EN CURSO`, `BORRADOR`), con filtros combinados por categoría, estado y tipo, más fijados y recientes guardados en `localStorage`.

| Atajo | Acción |
| :--- | :--- |
| `⌘K` / `Ctrl+K` | Abrir paleta de comandos |
| `⌘B` / `Ctrl+B` | Mostrar u ocultar barra lateral |
| `Alt+←` / `Alt+→` | Navegar al módulo anterior o siguiente |
| `F` | Activar o desactivar modo enfoque |
| `Esc` | Cerrar paleta o salir del modo enfoque |
| `/` | Enfocar buscador interno en `web5` |

---

## Estructura del repositorio

~~~text
./
├── .github/
│   ├── workflows/deploy.yml       # CI (PRs) y despliegue automático a GitHub Pages
│   ├── ISSUE_TEMPLATE/            # Formularios estructurados de bugs y mejoras
│   ├── dependabot.yml             # Actualizaciones automáticas de dependencias
│   └── pull_request_template.md   # Checklist técnico para Pull Requests
├── docs/
│   └── banner.svg                 # Cabecera vectorial monocromática del repositorio
├── scripts/
│   ├── sync-registry.mjs          # Autodetección universal de módulos web*
│   ├── copy-static.mjs            # Copia sitios estáticos a dist/
│   └── scaffold.mjs               # Generador idempotente (react o static)
├── src/                           # Shell principal del Hub
│   ├── components/
│   ├── App.tsx
│   ├── hub.css
│   ├── storage.ts
│   ├── tokens.css
│   └── types.ts
├── web1/ ... web40/               # Módulos independientes
├── .editorconfig                  # Formato consistente entre editores y SO
├── .gitattributes                 # Normalización de finales de línea LF
├── .gitignore
├── CONTRIBUTING.md
├── SECURITY.md
├── index.html
├── LICENSE
├── package.json
├── tsconfig.json
└── vite.config.ts
~~~

---

## Desarrollo local

Requisitos: **Node.js 18+** (recomendado 20 LTS) y **npm**.

~~~bash
git clone https://github.com/ikercaralt/me.git
cd me
npm install
npm run dev
~~~

| Script | Función |
| :--- | :--- |
| `npm run dev` | Sincroniza el registro e inicia el servidor de desarrollo en `:5173` |
| `npm run sync` | Escanea `web*` y regenera `src/registry.generated.ts` |
| `npm run scaffold` | Crea módulos `web1`–`web40` faltantes sin sobrescribir archivos |
| `npm run scaffold:static` | Igual que `scaffold`, usando plantillas HTML estáticas |
| `npm run typecheck` | Validación estricta de TypeScript (`tsc --noEmit`) |
| `npm run build` | Sincroniza, valida tipos, compila en `dist/` y copia webs estáticas |
| `npm run preview` | Sirve localmente el bundle compilado de producción |

---

## Añadir un nuevo módulo

1. Crea `webN/` en la raíz (por ejemplo `web41/`).
2. Elige formato:
   - **React:** `web41/src/index.tsx` con exportación `default`.
   - **Estático:** `web41/index.html` (+ sus CSS/JS/activos).
3. Añade opcionalmente `web41/web.meta.json`:

~~~json
{
  "title": "Nombre del módulo",
  "category": "Sistemas",
  "status": "active",
  "description": "Resumen conciso de la utilidad del módulo.",
  "tags": ["utilidad", "ejemplo"]
}
~~~

4. Publica en `main`; GitHub Actions valida y despliega automáticamente.

---

## Roadmap

- [x] Shell principal estilo Notion Suizo con 3 vistas, `⌘K`, favoritos y recientes
- [x] Motor de autodetección híbrido (`react` / `static` / `placeholder`)
- [x] CI/CD automatizado hacia GitHub Pages
- [x] `web1` — Panel Central
- [x] `web3` — Bóveda de Ingeniería
- [x] `web4` — Dev Workbench
- [x] `web5` — Codex de Ingeniería (JS, TS, C++, Java, Python, GitHub)
- [x] `web6` — Lab Electrónica & Automática (negro, grises y blanco neón)
- [x] Gobernanza de repositorio (Dependabot, Security, Contributing, Issue/PR templates)
- [ ] `web2` — Sistema Tipográfico & Contraste WCAG
- [ ] `web7`–`web40` — Expansión modular progresiva
- [ ] Soporte PWA instalable offline

---

## Stack & Licencia

**React 18** · **TypeScript (strict)** · **Vite 5** · **Lucide Icons** · **GitHub Actions** · **GitHub Pages**

Mantenido por [@ikercaralt](https://github.com/ikercaralt) bajo licencia [MIT](./LICENSE).
