# MEGAHUB

![Live](https://img.shields.io/badge/LIVE-GitHub_Pages-0a0a0a?style=flat-square&labelColor=1a1a1a&color=f2f2f2)
![React](https://img.shields.io/badge/React-19-0a0a0a?style=flat-square&labelColor=1a1a1a&color=8c8c8c)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-0a0a0a?style=flat-square&labelColor=1a1a1a&color=8c8c8c)
![Vite](https://img.shields.io/badge/Vite-8-0a0a0a?style=flat-square&labelColor=1a1a1a&color=8c8c8c)
![License](https://img.shields.io/badge/License-MIT-0a0a0a?style=flat-square&labelColor=1a1a1a&color=595959)

**Sistema web modular de propósito general con estética Notion Suizo (negro y grises), autodetección automática de módulos y despliegue continuo en GitHub Pages.**

**[Abrir MEGAHUB en vivo](https://ikercaralt.github.io/me/)** · **[Reportar una mejora](https://github.com/ikercaralt/me/issues)**

---

## Módulos destacados

El Hub soporta hasta `web1`–`web40` (y cualquier futuro `webN` añadido en la raíz). Estas son las aplicaciones principales ya integradas:

| Nº | Módulo | Enlace | Descripción |
| :--- | :--- | :--- | :--- |
| `03` | **Bóveda de Ingeniería** | [Abrir `#/web3`](https://ikercaralt.github.io/me/#/web3) | Biblioteca práctica de snippets (Git, Terminal, HTML/CSS, TS/React, VS Code, Seguridad), trampas habituales, checklist de entorno PC, favoritos, notas propias y backup `.json` / `.md`. |
| `04` | **Dev Workbench** | [Abrir `#/web4`](https://ikercaralt.github.io/me/#/web4) | Suite de utilidades: validador/formateador JSON con tabla filtrable, generador de interfaces TypeScript y exportación CSV, Regex Tester seguro, generador Grid/Flexbox, Base64 UTF-8 / SHA-256 / UUID, conversor CSS/WCAG y chuletero HTTP/TS. |
| `05` | **Codex de Ingeniería** | [Abrir `#/web5`](https://ikercaralt.github.io/me/#/web5) | Enciclopedia técnica dedicada a **JavaScript, TypeScript, C++, Java, Python y GitHub**: 36 guías con errores típicos, comparador de sintaxis de 5 lenguajes, quiz con racha, roadmap, recursos oficiales y cuaderno personal. |
| `06` | **Lab Electrónica & Automática** | [Abrir `#/web6`](https://ikercaralt.github.io/me/#/web6) | Estación con estética exclusiva en **negro, grises y blanco neón**: Ley de Ohm, divisor de tensión SVG, resistencia LED (serie E12), código IEC de resistencias, filtro RC/RLC con osciloscopio dual, binario/C2, puertas lógicas, Full Adder, Arduino/ESP32 y Laplace. |

> Los espacios restantes (`web1`–`web2`, `web7`–`web40`) funcionan como módulos base preparados para crecer progresivamente.

---

## Características clave

- **Autodetección sin configuración manual:** `scripts/sync-registry.mjs` escanea cualquier carpeta `web<N>` de la raíz y genera automáticamente el registro tipado. CI lo ejecuta antes de validar y compilar; localmente puedes invocar `npm run sync`.
- **Arquitectura híbrida:**
  - `react` — módulos `webN/src/index.tsx` con *lazy loading* y `ErrorBoundary` aislado (un fallo en una web no afecta al resto).
  - `static` — webs clásicas `webN/index.html` servidas en un visor adaptable (*Desktop / Tablet / Mobile*) y copiadas a `dist/webN/` al compilar.
  - `placeholder` — carpetas vacías renderizadas como ficha técnica sin romper la compilación.
- **Experiencia de navegación:** vistas **Cuadrícula**, **Tabla ordenable** y **Tablero por estado**, filtros combinables, favoritos y recientes persistidos en `localStorage`.
- **Rutas compatibles con GitHub Pages:** `base: './'` y *hash routing* (`#/webN`) para evitar errores `404` al recargar o compartir enlaces directos.
- **CI/CD automatizado:** GitHub Actions ejecuta sincronización, `tsc --noEmit`, `vite build`, copia de sitios estáticos y publicación en GitHub Pages.

---

## Atajos de teclado

| Atajo | Acción |
| :--- | :--- |
| `⌘K` / `Ctrl+K` | Abrir paleta de comandos |
| `⌘B` / `Ctrl+B` | Mostrar u ocultar barra lateral |
| `Alt+←` / `Alt+→` | Ir al módulo anterior o siguiente |
| `F` | Activar o salir del modo enfoque |
| `Esc` | Cerrar paleta o salir del modo enfoque |
| `/` | Enfocar buscador interno (dentro de `web5`) |

---

## Estructura del repositorio

~~~text
./
├── .github/workflows/deploy.yml   # CI/CD y despliegue a GitHub Pages
├── scripts/
│   ├── sync-registry.mjs          # Autodetección de módulos web*
│   ├── copy-static.mjs            # Publicación de webs HTML estáticas
│   └── scaffold.mjs               # Generador idempotente de módulos
├── src/                           # Shell del Hub (tokens, vistas y componentes)
│   ├── components/
│   ├── App.tsx
│   ├── hub.css
│   └── tokens.css
├── web1/ ... web40/               # Módulos independientes
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
~~~

---

## Desarrollo local

Requisitos: **Node.js 20+** y **npm**.

~~~bash
git clone https://github.com/ikercaralt/me.git
cd me
npm install
npx vite --host 0.0.0.0
~~~

### Scripts principales

| Comando | Descripción |
| :--- | :--- |
| `npx vite --host 0.0.0.0` | Levanta el servidor local de Vite en `http://localhost:5173` |
| `npm run sync` | Reconstruye `src/registry.generated.ts` a partir de las carpetas `web*` |
| `npm run scaffold` | Genera los módulos `web1`–`web40` faltantes sin sobrescribir archivos |
| `npm run typecheck` | Ejecuta validación estricta de TypeScript |
| `npm run build` | Compila a `dist/` y copia las webs estáticas |
| `npx vite preview --host 0.0.0.0` | Sirve localmente el bundle de producción |

---

## Cómo añadir un módulo nuevo

1. Crea una carpeta `web<N>` en la raíz (por ejemplo, `web41`).
2. Añade `web41/index.html` (web HTML/CSS/JS) **o** `web41/src/index.tsx` con exportación por defecto (React).
3. De forma opcional, añade `web41/web.meta.json`:

~~~json
{
  "title": "Nombre del módulo",
  "category": "Sistemas",
  "status": "active",
  "description": "Resumen breve del propósito del módulo.",
  "tags": ["etiqueta-1", "etiqueta-2"]
}
~~~

4. Ejecuta `npm run sync` y haz `git push` a `main`. GitHub Actions valida tipos y publica la nueva versión automáticamente.

---

## Stack & Licencia

- **Frontend:** React 19 · TypeScript (strict) · Vite 8 · Lucide Icons
- **Infraestructura:** GitHub Actions · GitHub Pages
- **Autor:** [@ikercaralt](https://github.com/ikercaralt)
- **Licencia:** Distribuido bajo licencia [MIT](./LICENSE).
