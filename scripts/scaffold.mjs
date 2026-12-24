import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

const FORCE = args.includes('--force');
const MODE_ARG = args.find((a) => a.startsWith('--mode='));
const COUNT_ARG = args.find((a) => a.startsWith('--count='));
const MODE = MODE_ARG?.split('=')[1] === 'static' ? 'static' : 'react';
const COUNT = Math.max(1, Number(COUNT_ARG?.split('=')[1] ?? 40) || 40);

const CATEGORIES = [
  'Sistemas',
  'Editorial',
  'Datos',
  'Herramientas',
  'Archivo',
  'Laboratorio',
  'Diseño',
  'Operaciones',
];

const STATUSES = ['active', 'active', 'wip', 'draft'];

const TITLES = [
  'Panel Central',
  'Sistema Tipográfico',
  'Archivo Editorial',
  'Índice de Datos',
  'Notas Estructuradas',
  'Calendario Operativo',
  'Catálogo Visual',
  'Monitor de Tareas',
  'Base de Conocimiento',
  'Laboratorio Grid',
  'Directorio de Activos',
  'Control de Versiones',
  'Plantillas Suizas',
  'Mapa de Procesos',
  'Bitácora Diaria',
  'Gestor de Proyectos',
  'Métricas Globales',
  'Biblioteca UI',
  'Documento Técnico',
  'Tabla de Referencias',
  'Resumen Ejecutivo',
  'Estudio de Formas',
  'Archivo Fotográfico',
  'Flujo de Trabajo',
  'Registro de Cambios',
  'Esquema Modular',
  'Panel Analítico',
  'Cuaderno de Campo',
  'Colección Digital',
  'Cronograma Anual',
  'Índice de Fuentes',
  'Matriz de Decisiones',
  'Repositorio Interno',
  'Guía de Estilo',
  'Módulo de Búsqueda',
  'Inventario Técnico',
  'Portal de Recursos',
  'Laboratorio de Ideas',
  'Síntesis de Datos',
  'Archivo Maestro',
];

function writeSafe(filePath, content) {
  if (!FORCE && fs.existsSync(filePath)) return false;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

const today = new Date().toISOString().slice(0, 10);
let touched = 0;

for (let i = 1; i <= COUNT; i++) {
  const id = `web${i}`;
  const code = String(i).padStart(2, '0');
  const title = TITLES[i - 1] ?? `Módulo ${code}`;
  const category = CATEGORIES[(i - 1) % CATEGORIES.length];
  const status = STATUSES[(i - 1) % STATUSES.length];
  const webDir = path.join(ROOT, id);

  fs.mkdirSync(webDir, { recursive: true });

  const meta = {
    id,
    number: i,
    code,
    title,
    category,
    status,
    description: `Espacio modular ${id} estructurado dentro del sistema monocromático.`,
    tags: [category.toLowerCase(), MODE],
    updatedAt: today,
  };

  const wroteMeta = writeSafe(
    path.join(webDir, 'web.meta.json'),
    JSON.stringify(meta, null, 2) + '\n'
  );

  writeSafe(
    path.join(webDir, 'README.md'),
    `# ${code} — ${title}\n\n- ID: \`${id}\`\n- Categoría: ${category}\n- Estado: ${status}\n- Modo: ${MODE}\n`
  );

  if (MODE === 'static') {
    writeSafe(
      path.join(webDir, 'index.html'),
      `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        min-height: 100vh;
        background: #0a0a0a;
        color: #f2f2f2;
        font-family: Inter, 'Helvetica Neue', Arial, sans-serif;
        padding: 48px;
      }
      .kicker {
        font-family: ui-monospace, SFMono-Regular, monospace;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #666;
        margin-bottom: 12px;
      }
      h1 {
        font-size: clamp(2rem, 5vw, 3.5rem);
        font-weight: 500;
        letter-spacing: -0.04em;
        padding-bottom: 24px;
        border-bottom: 1px solid #262626;
      }
      p { margin-top: 20px; color: #8c8c8c; max-width: 60ch; line-height: 1.6; }
    </style>
  </head>
  <body>
    <div class="kicker">MEGAHUB / ${code} / ${category}</div>
    <h1>${title}</h1>
    <p>${meta.description}</p>
  </body>
</html>
`
    );
  } else {
    writeSafe(
      path.join(webDir, 'src', 'styles.css'),
      `.${id}-root {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding: 40px 48px;
  max-width: 1160px;
  width: 100%;
  margin: 0 auto;
}

.${id}-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: end;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-default);
}

.${id}-kicker {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.${id}-title {
  font-size: clamp(2rem, 4.5vw, 3.5rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.02;
}

.${id}-desc {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-secondary);
  max-width: 62ch;
}

.${id}-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  background: var(--border-default);
  border: 1px solid var(--border-default);
}

.${id}-cell {
  background: var(--bg-base);
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  min-height: 132px;
}

.${id}-label {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.${id}-value {
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.${id}-section {
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.${id}-section h2 {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.${id}-section p {
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .${id}-root { padding: 24px 20px; }
  .${id}-header, .${id}-grid { grid-template-columns: 1fr; }
}
`
    );

    writeSafe(
      path.join(webDir, 'src', 'index.tsx'),
      `import './styles.css';

export default function Web${i}Page() {
  return (
    <article className="${id}-root">
      <header className="${id}-header">
        <div>
          <p className="${id}-kicker">MEGAHUB / ${code} / ${category}</p>
          <h1 className="${id}-title">${title}</h1>
          <p className="${id}-desc">${meta.description}</p>
        </div>
        <span className="status-badge" data-status="${status}">
          <span className="status-dot" />
          ${status.toUpperCase()}
        </span>
      </header>

      <section className="${id}-grid" aria-label="Ficha técnica">
        <div className="${id}-cell">
          <span className="${id}-label">Módulo</span>
          <span className="${id}-value mono">${id}</span>
        </div>
        <div className="${id}-cell">
          <span className="${id}-label">Categoría</span>
          <span className="${id}-value">${category}</span>
        </div>
        <div className="${id}-cell">
          <span className="${id}-label">Actualización</span>
          <span className="${id}-value mono">${today}</span>
        </div>
      </section>

      <section className="${id}-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./${id}/src/index.tsx</code> con
          estilos aislados en <code>./${id}/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
`
    );
  }

  if (wroteMeta) touched++;
}

console.log(`[scaffold] Ready (${COUNT} modules checked, ${touched} created, mode=${MODE}).`);
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-registry.mjs')], {
  cwd: ROOT,
  stdio: 'inherit',
});
