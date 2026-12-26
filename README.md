# MEGAHUB v3.0 — Multi-Page Engineering Suite

Plataforma web modular de grado de producción y estación de software nativo orientada a **Ingeniería Industrial, Automática, Electrónica e Informática**.

Construida bajo una arquitectura **Multi-Page App (MPA)** con aislamiento total de procesos: cada herramienta se compila como una aplicación independiente que se abre en una nueva pestaña del navegador (`target="_blank"`), garantizando latencia mínima, cero acoplamiento y tolerancia a fallos.

---

## Arquitectura del Sistema

* **Autodescubrimiento Zero-Config (`scripts/discover.mjs`):** Escanea automáticamente `apps/*/app.manifest.json`, genera el registro tipado en `src/apps.generated.ts` e inyecta los puntos de entrada en Vite sin configuración manual.
* **Single Source of Truth (SSOT):** Tanto el lanzador principal como los módulos internos consumen el registro autogenerado para mantener sincronizada toda la navegación cruzada.
* **Aislamiento MPA (`vite.config.ts`):** Soporta módulos híbridos (React 18 + TypeScript estricto y aplicaciones HTML estáticas) compilados por separado para despliegue limpio en GitHub Pages (`base: './'`).
* **Entorno Cloud Listo (`.devcontainer`):** Preconfigurado para GitHub Codespaces con Node 20 LTS, reenvío automático de puertos y herramientas de análisis estático.

---

## Aplicaciones Web Integradas (`apps/`)

| Aplicación | Categoría | Capacidades Técnicas |
| :--- | :--- | :--- |
| **`command-center`** | Sistemas | Centro operativo con reloj en tiempo real, tareas con atajos tipo Vim (`J/K/Space/N`), temporizador Focus con Web Audio API y backup JSON. |
| **`dev-workbench`** | Herramientas | Detección automática multi-formato (`JWT`, `JSON`, `Hex`, `Epoch`, `Base64`), Regex en **Web Worker** aislado contra ReDoS, generador de esquemas **TS + Zod** y contraste **APCA (WCAG 3.0)**. |
| **`electronics-lab`** | Laboratorio | Series comerciales (`E12/E24/E96`), análisis **Worst-Case** por tolerancia, alertas de disipación térmica, diagrama de Bode y exportación CSV/SVG. |
| **`automation-robotics`** | Laboratorio | Simuladores interactivos de lazo PID, cinemática 3D en Three.js, paneles SCADA, visión artificial y análisis espectral FFT. |
| **`code-codex`** | Programación | Guías técnicas, comparador de lenguajes, cuestionarios de repaso y cuaderno de notas para JS, TS, C++, Java, Python y Git. |
| **`engineering-vault`** | Editorial | Referencias rápidas de consola, seguridad, arquitectura frontend y listas de verificación de entorno. |
| **`portfolio-cv`** | Perfil | Currículum interactivo sincronizado dinámicamente con el ecosistema del Hub y exportación a impresión A4. |

---

## Software Nativo Descargable (`public/downloads/`)

### **ENG-CORE TITAN (`engcore.py`)**
Estación de trabajo científica por terminal (TUI/CLI) escrita en **Python 3.10+ puro con cero dependencias externas**, ejecutable offline en Windows, Linux y macOS.

* **Control y Automática:** Criterio de estabilidad de Routh-Hurwitz (con manejo de casos singulares), raíces por Aberth-Ehrlich, respuesta al escalón ASCII y sintonización PID discretizada por Tustin con generación de código C (`pid_controller.h`) y MATLAB.
* **Robótica y Mecánica:** Cinemática directa Denavit-Hartenberg ($N$-DOF), cinemática inversa 3-DOF con análisis de singularidades jacobianas y dimensionamiento de actuadores.
* **Electrotecnia (REBT):** Análisis fasorial trifásico desequilibrado, cálculo de sección de líneas (ITC-BT-19) y baterías de condensadores ($\lambda / \Delta$).
* **Electrónica y Digital:** Síntesis combinatoria de resistencias (`E12/E24/E96`), trazado de Bode ASCII y minimización lógica exacta mediante **Quine-McCluskey**.
* **Informática y Redes:** Planificador de subredes VLSM/CIDR con exportación CSV, inspector bit-a-bit IEEE-754 (`Float32/Float64`) y auditor concurrente de latencia TCP.
* **Cálculo Numérico y SPC:** Regresión polinómica por eliminación gaussiana con pivoteo parcial y control estadístico de procesos ($C_p, C_{pk}, \Sigma$).

```bash
# Ejecución directa tras descargar
python engcore.py

# Batería de auto-verificación matemática
python engcore.py --self-test
```

---

## Desarrollo y Automatización

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (ejecuta discover automáticamente)
npm run dev

# Crear una nueva aplicación integrada mediante asistente CLI
npm run new-app

# Validación estricta de tipos y compilación de producción MPA
npm run typecheck && npm run build
```

---

## Despliegue CI/CD

Cada `push` a la rama `main` dispara el flujo `.github/workflows/deploy.yml`, que ejecuta la autodetección de aplicaciones, verifica el tipado estricto de TypeScript, compila todas las páginas independientes y publica el artefacto resultante en **GitHub Pages**.

---

## Stack & Licencia

**React 18** · **TypeScript (strict)** · **Vite 5** · **Lucide Icons** · **GitHub Actions** · **GitHub Pages**

Mantenido por [@ikercaralt](https://github.com/ikercaralt) bajo licencia [MIT](./LICENSE).
