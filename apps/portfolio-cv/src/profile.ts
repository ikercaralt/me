export interface CvSkill {
  name: string;
  level: number;
  group: 'Frontend' | 'Sistemas' | 'Tooling' | 'Ingeniería';
}

export interface CvTimelineItem {
  id: string;
  period: string;
  title: string;
  org: string;
  detail: string;
}

export interface CvProject {
  id: string;
  code: string;
  name: string;
  role: string;
  stack: string[];
  summary: string;
  impact: string;
  href: string;
}

export interface CvProfile {
  fullName: string;
  headline: string;
  location: string;
  availability: string;
  email: string;
  website: string;
  linkedin: string;
  githubUser: string;
  summary: string;
  languagesSpoken: string[];
  skills: CvSkill[];
  timeline: CvTimelineItem[];
  projects: CvProject[];
}

export interface GhUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GhRepo {
  id: number;
  name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  size: number;
  fork: boolean;
  license: { spdx_id: string } | null;
  pushed_at: string;
}

export interface GhEvent {
  type: string;
  created_at: string;
}

export interface CachedGhPayload {
  fetchedAt: number;
  user: GhUser;
  repos: GhRepo[];
  langBytes: Record<string, number>;
  events: GhEvent[];
  langFallback: boolean;
}

export const DEFAULT_PROFILE: CvProfile = {
  fullName: 'Iker Caralt',
  headline: 'Desarrollador Web & Constructor de Herramientas de Ingeniería',
  location: 'España',
  availability: 'Abierto a proyectos, colaboración y aprendizaje continuo',
  email: '',
  website: 'https://ikercaralt.github.io/me/',
  linkedin: '',
  githubUser: 'ikercaralt',
  summary:
    'Constructor autodidacta enfocado en crear software modular, limpio y útil. Diseño sistemas frontend en React y TypeScript con estética suiza, flujos automatizados en GitHub Actions y herramientas interactivas para programación, electrónica y automática.',
  languagesSpoken: ['Español (Nativo)', 'Inglés (Técnico / Lectura fluida)'],
  skills: [
    { name: 'TypeScript', level: 82, group: 'Frontend' },
    { name: 'React 18 & Vite', level: 84, group: 'Frontend' },
    { name: 'HTML5 & CSS3 (Grid / Tokens)', level: 88, group: 'Frontend' },
    { name: 'JavaScript ES2023', level: 84, group: 'Frontend' },
    { name: 'Three.js / Canvas 2D', level: 74, group: 'Frontend' },
    { name: 'Git & GitHub Actions (CI/CD)', level: 86, group: 'Tooling' },
    { name: 'C++ / Python / Java (Bases)', level: 65, group: 'Sistemas' },
    { name: 'Control PID, Robótica & SCADA', level: 72, group: 'Ingeniería' },
  ],
  timeline: [
    {
      id: 'tl-1',
      period: '2026 — Actualidad',
      title: 'Diseño, arquitectura y despliegue de MEGAHUB',
      org: 'Proyecto propio · GitHub (@ikercaralt)',
      detail:
        'Creación íntegra desde iPad y Codespaces de un hub modular con autodetección de aplicaciones, TypeScript estricto, CI/CD en GitHub Pages y 7+ herramientas técnicas en producción.',
    },
    {
      id: 'tl-2',
      period: '2026',
      title: 'Laboratorios de Electrónica, Robótica 3D y Automática',
      org: 'web6 & web7',
      detail:
        'Implementación de simuladores físicos en tiempo real: control PID, cinemática inversa 3D en Three.js, SCADA con Web Serial, visión Sobel y análisis espectral FFT.',
    },
    {
      id: 'tl-3',
      period: 'Próxima etapa',
      title: 'Consolidación multi-lenguaje en entorno de escritorio',
      org: 'C++ · Python · Java · TypeScript',
      detail:
        'Expansión hacia sistemas de bajo nivel, APIs, pruebas automatizadas y proyectos open-source documentados.',
    },
  ],
  projects: [
    {
      id: 'p-hub',
      code: '00',
      name: 'MEGAHUB Shell & Auto-Discovery',
      role: 'Arquitectura · CI/CD',
      stack: ['React 18', 'TypeScript', 'Vite', 'GitHub Actions'],
      summary:
        'Shell modular con autodetección híbrida (React lazy + HTML estático), ErrorBoundaries aislados, ⌘K, 3 vistas y sistema de color WCAG.',
      impact: 'Despliegue automático sin mantenimiento manual.',
      href: '../../index.html',
    },
    {
      id: 'p-w7',
      code: '07',
      name: 'Lab Automática & Robótica 3D',
      role: 'Simulación · 3D · DSP',
      stack: ['Three.js', 'Web Serial', 'Sobel 3×3', 'FFT Radix-2'],
      summary:
        'Cinco laboratorios con enlaces de anclaje directos: lazo PID, brazo 3D con cinemática inversa, SCADA USB, visión artificial y cuaderno FFT.',
      impact: 'Traduce teoría de ingeniería a simulación interactiva.',
      href: '../automation-robotics/index.html',
    },
    {
      id: 'p-w6',
      code: '06',
      name: 'Lab Electrónica & Automática',
      role: 'UI Instrumento · Cálculos',
      stack: ['TypeScript', 'SVG', 'DC/AC', 'Digital C2'],
      summary:
        'Suite monocromática negro/blanco neón con Ley de Ohm, LED E12, código IEC, osciloscopio RC/RLC, complemento a 2, puertas lógicas y Full Adder.',
      impact: 'Diseñada para uso práctico en prácticas de 1.º de Ingeniería.',
      href: '../electronics-lab/index.html',
    },
    {
      id: 'p-w5',
      code: '05',
      name: 'Codex de Ingeniería',
      role: 'Contenido Técnico · UX',
      stack: ['JS', 'TS', 'C++', 'Java', 'Python', 'GitHub'],
      summary:
        'Enciclopedia con 36 guías, comparador de sintaxis entre 5 lenguajes, quiz técnico con racha, roadmap y cuaderno propio.',
      impact: 'Base personal de consulta y entrenamiento diario.',
      href: '../code-codex/index.html',
    },
    {
      id: 'p-w4',
      code: '04',
      name: 'Dev Workbench',
      role: 'Utilidades de Desarrollo',
      stack: ['JSON/TS/CSV', 'Regex', 'Web Crypto', 'WCAG'],
      summary:
        'Conversor JSON a TypeScript/CSV, Regex Tester anti-bucle, generador Grid/Flexbox, SHA-256, UUID y calculadora de contraste.',
      impact: 'Reemplaza múltiples herramientas externas en un solo sitio.',
      href: '../dev-workbench/index.html',
    },
    {
      id: 'p-w3',
      code: '03',
      name: 'Bóveda de Ingeniería',
      role: 'Snippets & Setup',
      stack: ['Git', 'Terminal', 'Seguridad', 'Checklist'],
      summary:
        '24 patrones esenciales con trampas habituales, checklist de puesta a punto de primer PC y exportación a Markdown/JSON.',
      impact: 'Previene errores críticos desde el primer proyecto.',
      href: '../engineering-vault/index.html',
    },
  ],
};

export const LANG_COLORS: Record<string, string> = {
  TypeScript: '#5d98e8',
  JavaScript: '#e4b04a',
  CSS: '#9bb55b',
  HTML: '#e86a33',
  Python: '#35b59a',
  'C++': '#e06c75',
  C: '#8c98ab',
  Java: '#d98a4e',
  Shell: '#6ab5a8',
};

export function langColor(name: string): string {
  return LANG_COLORS[name] ?? '#7d8798';
}

export function safeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('../../index.html') || trimmed.startsWith('./')) return trimmed;
  return null;
}

export function formatAge(createdAt: string): string {
  const days = Math.max(1, Math.floor((Date.now() - new Date(createdAt).getTime()) / 86400000));
  if (days < 30) return days + 'd';
  if (days < 365) return Math.floor(days / 30) + 'm';
  return (days / 365).toFixed(1) + 'a';
}

export async function fetchGhJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (res.status === 403 || res.status === 429) {
    throw new Error('Límite temporal de la API pública de GitHub (60 req/h).');
  }
  if (res.status === 404) {
    throw new Error('Usuario de GitHub no encontrado.');
  }
  if (!res.ok) {
    throw new Error('GitHub API devolvió HTTP ' + res.status);
  }
  return (await res.json()) as T;
}

export function radarPolygon(values: number[], cx: number, cy: number, radius: number): string {
  const n = values.length;
  return values
    .map((val, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const r = (Math.max(0, Math.min(100, val)) / 100) * radius;
      return (cx + r * Math.cos(ang)).toFixed(1) + ',' + (cy + r * Math.sin(ang)).toFixed(1);
    })
    .join(' ');
}
