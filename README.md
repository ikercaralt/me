<div align="center">

<!-- CABECERA TÉCNICA MONOCROMÁTICA -->
<img src="https://vercel.app" width="100%" alt="MEGAHUB Banner"/>

<br/>

<!-- BADGES DE ESTADO Y STACK REAL -->
[![Architecture](https://shields.io)](https://vitejs.dev)
[![TypeScript](https://shields.io)](https://typescriptlang.org)
[![React](https://shields.io)](https://react.dev)
[![Python](https://shields.io)](./public/downloads/engcore.py)
[![Codespaces](https://shields.io)](./.devcontainer/devcontainer.json)
[![License](https://shields.io)](./LICENSE)

<br/>

**Estación de ingeniería web modular de grado de producción y suite nativa multiplataforma.**  
*Diseñada bajo principios de Interacción Humano-Computadora (HCI), aislamiento de hilos y cero dependencias innecesarias.*

[Explorar Aplicaciones](#-ecosistema-de-aplicaciones-mpa-apps) · [Descargar ENG-CORE TITAN](#-software-nativo-descargable-eng-core-titan) · [Arquitectura](#-arquitectura-y-motor-de-autodetección) · [Despliegue](#-desarrollo-local-y-ci-cd)

</div>

---

## 01 // Filosofía de Ingeniería

**MEGAHUB v3.0** elimina el acoplamiento tradicional de las *Single-Page Applications* monolíticas. Cada herramienta vive como una aplicación independiente bajo una arquitectura **Multi-Page App (MPA)** real: al lanzarse desde el Hub principal (`⌘K`), se abre en su propia pestaña aislada del navegador con presupuesto de memoria propio y cero impacto sobre el resto del ecosistema.

* **Single Source of Truth (SSOT):** Un motor de autodetección escanea los manifiestos de cada aplicación y sincroniza dinámicamente el lanzador principal, los accesos directos internos y el porfolio.
* **Resiliencia y Aislamiento:** Procesamiento intensivo delegado a **Web Workers** dedicados (neutralización de ReDoS en Regex) y persistencia local tolerante a fallos.
* **Dualidad Web + Nativo:** Combina 7 aplicaciones interactivas en navegador con **ENG-CORE TITAN**, una estación científica por terminal en Python puro ejecutable offline en cualquier PC o portátil.

---

## 02 // Ecosistema de Aplicaciones MPA (`apps/`)

Cada módulo se compila de forma aislada en `dist/apps/<slug>/index.html` y cuenta con navegación de retorno integrada:

| Módulo | Ruta | Dominio | Capacidades de Ingeniería |
| :--- | :--- | :--- | :--- |
| **Panel Central** | `apps/command-center` | `Sistemas` | Centro operativo con reloj de precisión, gestor de tareas con navegación tipo Vim (`J/K/Space/N`), temporizador Focus con sintetizador **Web Audio API** y backup JSON. |
| **Dev Workbench** | `apps/dev-workbench` | `Herramientas` | Detección automática en tiempo real (`JWT`, `JSON`, `Hex`, `Epoch`, `Base64`), motor Regex en **Web Worker** aislado, generador de esquemas **TS + Zod** y contraste perceptual **APCA (WCAG 3.0)**. |
| **Lab Electrónica** | `apps/electronics-lab` | `Laboratorio` | Series comerciales (`E12/E24/E96`), análisis **Worst-Case** por tolerancia, alertas de disipación térmica (`1/4W–1W`), trazado dinámico de **Bode** y exportación CSV/SVG. |
| **Lab Robótica** | `apps/automation-robotics` | `Laboratorio` | Simuladores interactivos de control PID, cinemática 3D en **Three.js**, paneles SCADA, visión artificial y análisis espectral FFT. |
| **Codex Ingeniería** | `apps/code-codex` | `Programación` | Enciclopedia técnica, comparador sintáctico multi-lenguaje, cuestionarios de repaso y cuaderno para JS, TS, C++, Java, Python y Git. |
| **Bóveda Técnica** | `apps/engineering-vault` | `Editorial` | Referencias rápidas de consola, seguridad frontend, arquitectura y checklists de configuración de entorno. |
| **CV & Portfolio** | `apps/portfolio-cv` | `Perfil` | Currículum interactivo sincronizado automáticamente con el grafo de aplicaciones del Hub y exportación limpia a PDF A4. |

---

## 03 // Software Nativo Descargable (`ENG-CORE TITAN`)

Incluido en el directorio `public/downloads/engcore.py` y accesible mediante descarga directa desde la interfaz principal. Escrito en **Python 3.10+ estándar (0 dependencias externas)** para ejecución inmediata en **Windows, Linux y macOS**.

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
      <h4>2. Robótica y Mecánica</h4>
      <ul>
        <li><b>Cinemática Directa DH:</b> Cadena cinemática de <i>N</i> grados de libertad, matriz homogénea 4×4 y ángulos RPY.</li>
        <li><b>Cinemática Inversa 3-DOF:</b> Soluciones codo arriba/abajo y detección de singularidades (<code>det(J) ≈ 0</code>).</li>
        <li><b>Actuadores:</b> Dimensionamiento de par pico/RMS con reductora y perfil trapezoidal.</li>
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
        <li><b>Inspector IEEE-754:</b> Desglose bit-a-bit de <code>Float32</code> y <code>Float64</code> (signo, exponente, mantisa, ULP).</li>
        <li><b>Auditor TCP &amp; SPC:</b> Escáner concurrente de puertos con latencia P95, regresión polinómica y capacidad <code>Cp/Cpk</code>.</li>
      </ul>
    </td>
  </tr>
</table>

```bash
# Ejecución instantánea offline (sin pip install)
python engcore.py

# Ejecutar batería de auto-diagnóstico (16/16 motores matemáticos)
python engcore.py --self-test
```

---

## 04 // Arquitectura y Motor de Autodetección

```text
MEGAHUB/
├── .devcontainer/             # Entorno preconfigurado para GitHub Codespaces (Node 20)
├── .github/workflows/         # Pipeline CI/CD: typecheck -> build MPA -> GitHub Pages
├── apps/                      # Aplicaciones web aisladas (cada una es un entry-point)
│   └── <slug>/
│       ├── app.manifest.json  # Metadatos declarativos (nombre, categoría, icono, color)
│       ├── index.html         # Documento HTML independiente
│       └── src/main.tsx       # Montaje aislado React + tokens globales
├── public/downloads/          # Software nativo descargable (engcore.py + guía .exe)
├── scripts/
│   ├── discover.mjs           # Escáner automático -> genera src/apps.generated.ts
│   └── hub-cli.mjs            # Asistente interactivo para crear nuevas apps (npm run new-app)
├── src/                       # Lanzador principal (Buscador, Filtros, Paleta ⌘K, Descargas)
└── vite.config.ts             # Bundler Multi-Page dinámico (rollupOptions.input)
```

---

## 05 // Desarrollo Local y CI/CD

El repositorio incluye configuración nativa de **GitHub Codespaces** (`.devcontainer/devcontainer.json`) con instalación automática de dependencias y apertura de vista previa en el puerto `5173`.

| Comando | Acción |
| :--- | :--- |
| `npm run dev` | Sincroniza el registro de aplicaciones e inicia el servidor de desarrollo Vite. |
| `npm run new-app` | Lanza el asistente CLI para generar una nueva aplicación aislada en `apps/<slug>`. |
| `npm run discover` | Regenera `src/apps.generated.ts` a partir de los manifiestos activos. |
| `npm run typecheck` | Ejecuta validación estricta de tipos en todo el monorepo (`tsc --noEmit`). |
| `npm run build` | Compila el lanzador, todas las apps MPA y empaqueta los descargables en `dist/`. |

---

## 06 // Stack Tecnológico y Créditos

<div align="center">

![HTML5](https://shields.io)
![CSS3](https://shields.io)
![TypeScript](https://shields.io)
![React](https://shields.io)
![Vite](https://shields.io)
![Python](https://shields.io)
![GitHub Actions](https://shields.io)

<br/>

**Arquitectura y Desarrollo:** [@ikercaralt](https://github.com) · **Licencia:** [MIT](./LICENSE)

</div>


## Stack & Licencia

**React 18** · **TypeScript (strict)** · **Vite 5** · **Lucide Icons** · **GitHub Actions** · **GitHub Pages**

Mantenido por [@ikercaralt](https://github.com/ikercaralt) bajo licencia [MIT](./LICENSE).
