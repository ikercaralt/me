<div align="center">

<!-- CABECERA TÉCNICA MONOCROMÁTICA -->
<a href="https://ikercaralt.github.io/me/">
  <img src="./docs/banner.svg" width="100%" alt="MEGAHUB Banner"/>
</a>

<br/>

<!-- BADGES DE ESTADO Y STACK REAL -->
<p>
  <a href="https://ikercaralt.github.io/me/"><img src="https://img.shields.io/badge/LIVE-ikercaralt.github.io%2Fme-e86a33?style=flat-square&labelColor=0e1116" alt="Live"/></a>
  <a href="https://github.com/ikercaralt/me/actions/workflows/deploy.yml"><img src="https://github.com/ikercaralt/me/actions/workflows/deploy.yml/badge.svg" alt="CI &amp; Deploy"/></a>
  <a href="#04--arquitectura-y-motor-de-autodetección"><img src="https://img.shields.io/badge/Architecture-MPA_v3.0-9bb55b?style=flat-square&labelColor=0e1116" alt="Architecture"/></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-Strict-5d98e8?style=flat-square&labelColor=0e1116" alt="TypeScript"/></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-18-35b59a?style=flat-square&labelColor=0e1116" alt="React"/></a>
  <a href="./public/downloads/engcore.py"><img src="https://img.shields.io/badge/Python-3.10%2B_Stdlib-e4b04a?style=flat-square&labelColor=0e1116" alt="Python"/></a>
  <a href="./.devcontainer/devcontainer.json"><img src="https://img.shields.io/badge/Codespaces-Ready-5d98e8?style=flat-square&labelColor=0e1116" alt="Codespaces"/></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-7d8798?style=flat-square&labelColor=0e1116" alt="License"/></a>
</p>

<br/>

**Estación de ingeniería web modular de grado de producción y suite nativa multiplataforma.**  
*Diseñada bajo principios de Interacción Humano-Computadora (HCI), aislamiento de hilos y cero dependencias innecesarias.*

[Abrir en Vivo](https://ikercaralt.github.io/me/) · [Explorar Aplicaciones](#02--ecosistema-de-aplicaciones-mpa-apps) · [Software Nativo](#03--software-nativo-descargable-eng-core-titan--morphoforge) · [Arquitectura](#04--arquitectura-y-motor-de-autodetección) · [Despliegue](#05--desarrollo-local-y-cicd)

</div>

---

## 01 // Filosofía de Ingeniería

**MEGAHUB v3.0** elimina el acoplamiento tradicional de las *Single-Page Applications* monolíticas. Cada herramienta vive como una aplicación independiente bajo una arquitectura **Multi-Page App (MPA)** real: al lanzarse desde el Hub principal (`⌘K`), se abre en su propia pestaña aislada del navegador con presupuesto de memoria propio y cero impacto sobre el resto del ecosistema.

* **Single Source of Truth (SSOT):** Un motor de autodetección escanea los manifiestos de cada aplicación (`apps/*/app.manifest.json`) y sincroniza dinámicamente el lanzador principal, los accesos directos internos y el porfolio.
* **Resiliencia y Aislamiento:** Procesamiento intensivo delegado a **Web Workers** dedicados (neutralización de ReDoS en Regex), bucle físico de paso fijo (`FIXED_DT = 1/120`), WebAssembly binario sin recolección de basura y persistencia local tolerante a fallos.
* **Dualidad Web + Nativo:** Combina **9 aplicaciones interactivas** en navegador con **ENG-CORE TITAN** y **MorphoForge Core**, dos motores científicos ejecutables offline en cualquier PC o portátil.

---

## 02 // Ecosistema de Aplicaciones MPA (`apps/`)

Cada módulo se despliega de forma aislada en `apps/<slug>/index.html` y cuenta con navegación de retorno integrada:

| Módulo | Ruta | Dominio | Capacidades de Ingeniería |
| :--- | :--- | :--- | :--- |
| [**Panel Central**](https://ikercaralt.github.io/me/apps/command-center/index.html) | `apps/command-center` | `Sistemas` | Centro operativo con reloj de precisión, lanzador SSOT, tareas con navegación tipo Vim (`J/K/Space/N`), temporizador Focus con sintetizador **Web Audio API** y backup JSON. |
| [**Dev Workbench**](https://ikercaralt.github.io/me/apps/dev-workbench/index.html) | `apps/dev-workbench` | `Herramientas` | Detección automática en tiempo real (`JWT`, `JSON`, `Hex`, `Epoch`, `Base64`), motor Regex en **Web Worker** aislado (anti-ReDoS), generador **TS + Zod** y contraste perceptual **APCA (WCAG 3.0)**. |
| [**Lab Electrónica**](https://ikercaralt.github.io/me/apps/electronics-lab/index.html) | `apps/electronics-lab` | `Laboratorio` | *Estética exclusiva negro y blanco neón:* series (`E12/E24/E96`), análisis **Worst-Case**, alertas térmicas (`1/4W–1W`), osciloscopio + **Bode** con exportación CSV/SVG, C2 y Boole. |
| [**Lab Robótica**](https://ikercaralt.github.io/me/apps/automation-robotics/index.html) | `apps/automation-robotics` | `Laboratorio` | Simuladores con anclajes directos ([`#pid`](https://ikercaralt.github.io/me/apps/automation-robotics/index.html#pid) · [`#cinematica`](https://ikercaralt.github.io/me/apps/automation-robotics/index.html#cinematica) · [`#scada`](https://ikercaralt.github.io/me/apps/automation-robotics/index.html#scada) · [`#vision`](https://ikercaralt.github.io/me/apps/automation-robotics/index.html#vision) · [`#senales`](https://ikercaralt.github.io/me/apps/automation-robotics/index.html#senales)): control PID, **Three.js 3D**, SCADA/USB, visión Sobel y FFT. |
| [**Spatial & Physics 3D**](https://ikercaralt.github.io/me/apps/spatial-studio/index.html) | `apps/spatial-studio` | `Simulación 3D` | Brazo robótico **6-DOF FABRIK** + Jacobiano + **Gamepad API** + Pick &amp; Place, configurador **PBR** con centro de gravedad, analizador **FFT 3D** y física rígida balística. |
| [**MorphoForge & A-Life 3D**](https://ikercaralt.github.io/me/apps/morphoforge/index.html) | `apps/morphoforge` | `IA & Bio-Simulación` | Pipeline **WebGPU/WGSL + WebGL2 fallback**, núcleo **WASM binario** 0-GC, autómata neuronal **3D-NCA**, bisturí láser regenerativo, quimeras, física **MLS-MPM** y evolución **MAP-Elites**. |
| [**Codex Ingeniería**](https://ikercaralt.github.io/me/apps/code-codex/index.html) | `apps/code-codex` | `Programación` | 36 guías técnicas, comparador sintáctico de 5 lenguajes, quiz con racha, roadmap y cuaderno propio para JS, TS, C++, Java, Python y GitHub. |
| [**Bóveda Técnica**](https://ikercaralt.github.io/me/apps/engineering-vault/index.html) | `apps/engineering-vault` | `Editorial` | 24 snippets de consola/código, trampas comunes, seguridad frontend, checklist de primer PC y respaldo `.json`/`.md`. |
| [**CV & Portfolio**](https://ikercaralt.github.io/me/apps/portfolio-cv/index.html) | `apps/portfolio-cv` | `Perfil` | Currículum interactivo sincronizado por SSOT con el Hub, API en vivo de GitHub, radar de 6 ejes e impresión limpia a **PDF A4**. |

---

## 03 // Software Nativo Descargable (`ENG-CORE TITAN` & `MorphoForge`)

Incluido en `public/downloads/` con descarga directa desde el lanzador principal. Escrito en **Python 3.10+ estándar (0 dependencias externas)** y **C++20 + OpenMP** para ejecución inmediata en **Windows, Linux y macOS**.

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>1. Control y Automática</h4>
      <ul>
        <li><b>Routh-Hurwitz:</b> Polinomios hasta grado 6 con resolución de casos singulares (ε → 0⁺ y polinomio auxiliar).</li>
        <li><b>Raíces Aberth-Ehrlich:</b> Cálculo numérico de polos complejos y margen de estabilidad.</li>
        <li><b>PID Industrial:</b> Sintonización (Ziegler-Nichols, Cohen-Coon, ITAE), discretización <b>Tustin</b> y exportación directa a <code>pid_controller.h</code> (C/C++) y <code>pid_verify.m</code>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>2. Robótica, Mecánica y Bio-Simulación</h4>
      <ul>
        <li><b>Cinemática Directa DH &amp; IK 3-DOF:</b> Matriz homogénea 4×4, ángulos RPY, codo arriba/abajo y detección de singularidades (<code>det(J) ≈ 0</code>).</li>
        <li><b>Actuadores:</b> Dimensionamiento de par pico/RMS con reductora y perfil trapezoidal.</li>
        <li><b>MorphoForge Core (<code>morphoforge_engine.py</code> / <code>.cpp</code>):</b> Generador <b>CPPN</b>, MLS-MPM diferenciable con <b>Adjoint Method</b>, kernel C++20/OpenMP y exportación a <b>STL binario</b>.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>3. Electrotecnia y Electrónica</h4>
      <ul>
        <li><b>Sistemas 3Φ y REBT:</b> Fasores desequilibrados, cálculo de líneas (ITC-BT-19) y baterías de condensadores (Y/Δ).</li>
        <li><b>Síntesis R &amp; Bode:</b> Optimización combinatoria (2R/3R) sobre E12/E24/E96 y gráficas ASCII en consola.</li>
        <li><b>Quine-McCluskey:</b> Minimización exacta de funciones booleanas (1–5 variables) en Suma de Productos.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>4. Informática, Redes y Numérico</h4>
      <ul>
        <li><b>Planificador VLSM/CIDR:</b> Asignación óptima de subredes IPv4 con exportación directa a CSV.</li>
        <li><b>Inspector IEEE-754:</b> Desglose bit-a-bit de <code>Float32</code> y <code>Float64</code> (signo, exponente, mantisa, ULP real).</li>
        <li><b>Auditor TCP &amp; SPC:</b> Escáner concurrente de puertos con latencia P95, regresión polinómica y capacidad <code>Cp/Cpk</code>.</li>
      </ul>
    </td>
  </tr>
</table>

~~~bash
# Estación científica ENG-CORE TITAN (offline, sin pip install)
python engcore.py
python engcore.py --self-test

# Motor nativo MorphoForge (CPPN + Adjoint + STL 3D + C++20 OpenMP)
python morphoforge_engine.py --self-test
g++ -std=c++20 -O3 -fopenmp -march=native morphoforge_core.cpp -o morphoforge_core
~~~

---

## 04 // Arquitectura y Motor de Autodetección

~~~text
MEGAHUB/
├── .devcontainer/             # Entorno preconfigurado para GitHub Codespaces (Node 20)
├── .github/workflows/         # Pipeline CI/CD: discover -> typecheck -> build MPA -> Pages
├── apps/                      # 9 aplicaciones web aisladas (cada una es un entry-point)
│   └── <slug>/
│       ├── app.manifest.json  # Metadatos declarativos (nombre, categoría, icono, color)
│       ├── index.html         # Documento HTML independiente
│       └── src/main.tsx       # Montaje aislado React + tokens globales (o estático HTML)
├── docs/                      # Banner SVG y recursos visuales del repositorio
├── public/downloads/          # Software nativo descargable (engcore.py, morphoforge_engine.py, .cpp)
├── scripts/
│   ├── discover.mjs           # Escáner automático -> genera src/apps.generated.ts
│   └── hub-cli.mjs            # Asistente interactivo para crear nuevas apps (npm run new-app)
└── src/                       # Lanzador principal (Buscador, Filtros, Paleta ⌘K, Descargas)
~~~

---

## 05 // Desarrollo Local y CI/CD

El repositorio incluye configuración nativa de **GitHub Codespaces** (`.devcontainer/devcontainer.json`) con instalación automática de dependencias y vista previa en el puerto `5173`.

| Comando | Acción |
| :--- | :--- |
| `npm run dev` | Sincroniza el registro de aplicaciones e inicia el servidor de desarrollo local. |
| `npm run new-app` | Lanza el asistente CLI para generar una nueva aplicación aislada en `apps/<slug>`. |
| `npm run discover` | Regenera `src/apps.generated.ts` a partir de los manifiestos activos. |
| `npm run typecheck` | Ejecuta validación estricta de tipos en todo el monorepo (`tsc --noEmit`). |
| `npm run build` | Compila el lanzador, todas las apps MPA y empaqueta los descargables en `dist/`. |

---

## 06 // Stack Tecnológico y Créditos

<div align="center">

<p>
  <img src="https://img.shields.io/badge/HTML5-e86a33?style=flat-square&logo=html5&logoColor=0e1116" alt="HTML5"/>
  <img src="https://img.shields.io/badge/CSS3-5d98e8?style=flat-square&logo=css3&logoColor=0e1116" alt="CSS3"/>
  <img src="https://img.shields.io/badge/TypeScript-5d98e8?style=flat-square&logo=typescript&logoColor=0e1116" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/React_18-35b59a?style=flat-square&logo=react&logoColor=0e1116" alt="React"/>
  <img src="https://img.shields.io/badge/Three.js-eceae3?style=flat-square&logo=threedotjs&logoColor=0e1116" alt="Three.js"/>
  <img src="https://img.shields.io/badge/WebGPU%2FWASM-9bb55b?style=flat-square&logo=webassembly&logoColor=0e1116" alt="WebGPU and WASM"/>
  <img src="https://img.shields.io/badge/Python-e4b04a?style=flat-square&logo=python&logoColor=0e1116" alt="Python"/>
  <img src="https://img.shields.io/badge/C%2B%2B20-e06c75?style=flat-square&logo=cplusplus&logoColor=0e1116" alt="C++20"/>
  <img src="https://img.shields.io/badge/GitHub_Actions-212834?style=flat-square&logo=githubactions&logoColor=eceae3" alt="GitHub Actions"/>
</p>

<br/>

**React 18** · **TypeScript (strict)** · **Vite 5** · **Three.js** · **WebGPU / WebAssembly** · **Python 3.10+** · **C++20**

**Arquitectura y Desarrollo:** [@ikercaralt](https://github.com/ikercaralt) · **Licencia:** [MIT](./LICENSE)

</div>
