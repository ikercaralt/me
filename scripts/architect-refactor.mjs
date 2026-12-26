import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APPS_DIR = path.join(ROOT, 'apps');

const MIGRATION_MAP = {
  web1: {
    slug: 'command-center',
    name: 'Panel Central',
    category: 'Sistemas',
    status: 'active',
    description: 'Centro operativo con reloj suizo, accesos directos, tareas con prioridades, temporizador Focus y notas.',
    icon: 'LayoutDashboard',
    accentColor: '#e86a33',
  },
  web3: {
    slug: 'engineering-vault',
    name: 'Bóveda de Ingeniería',
    category: 'Editorial',
    status: 'active',
    description: '24 snippets de Git, Terminal, CSS, TS/React, VS Code y Seguridad con trampas típicas y checklist de PC.',
    icon: 'Database',
    accentColor: '#5d98e8',
  },
  web4: {
    slug: 'dev-workbench',
    name: 'Dev Workbench',
    category: 'Herramientas',
    status: 'active',
    description: 'JSON a TypeScript/CSV, Regex Tester, Grid/Flex Lab, Base64/SHA-256/UUID, unidades CSS/WCAG y HTTP.',
    icon: 'Wrench',
    accentColor: '#35b59a',
  },
  web5: {
    slug: 'code-codex',
    name: 'Codex de Ingeniería',
    category: 'Programación',
    status: 'active',
    description: '36 guías de JS, TS, C++, Java, Python y GitHub, comparador 5x, quiz con racha, roadmap y cuaderno.',
    icon: 'BookOpen',
    accentColor: '#e4b04a',
  },
  web6: {
    slug: 'electronics-lab',
    name: 'Lab Electrónica & Automática',
    category: 'Laboratorio',
    status: 'active',
    description: 'Suite negro y blanco neón: Ley de Ohm, LED E12, IEC, osciloscopio RC/RLC, C2, Boole, Adder y Arduino.',
    icon: 'Cpu',
    accentColor: '#ffffff',
    theme: 'neon',
  },
  web7: {
    slug: 'automation-robotics',
    name: 'Lab Automática & Robótica',
    category: 'Laboratorio',
    status: 'active',
    description: 'Simuladores con anclajes directos (#pid, #cinematica, #scada, #vision, #senales): PID, Three.js 3D, SCADA, Visión y FFT.',
    icon: 'Bot',
    accentColor: '#9bb55b',
  },
  web8: {
    slug: 'portfolio-cv',
    name: 'CV & Portfolio',
    category: 'Perfil',
    status: 'active',
    description: 'Currículum interactivo de Iker Caralt con GitHub en vivo, score 0-100, radar 6 ejes e impresión PDF A4.',
    icon: 'UserCheck',
    accentColor: '#e06c75',
  },
};

const REACT_ENTRIES = ['src/index.tsx', 'src/index.jsx', 'src/App.tsx', 'src/App.jsx'];
const IGNORED_COPY = new Set(['node_modules', '.git', '.gitkeep', '.DS_Store', 'Thumbs.db', 'package.json']);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFile(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, 'utf8');
}

function removeIfExists(targetPath) {
  if (fs.existsSync(targetPath)) {
    fs.rmSync(targetPath, { recursive: true, force: true });
    return true;
  }
  return false;
}

function copyFiltered(src, dest) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (IGNORED_COPY.has(entry.name)) continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyFiltered(from, to);
    else if (entry.isFile()) fs.copyFileSync(from, to);
  }
}

function findReactEntry(dir) {
  for (const rel of REACT_ENTRIES) {
    if (fs.existsSync(path.join(dir, rel))) return rel;
  }
  return null;
}

function isScaffoldPlaceholder(dir) {
  const reactEntry = findReactEntry(dir);
  const staticHtml = path.join(dir, 'index.html');
  if (!reactEntry && !fs.existsSync(staticHtml)) return true;
  const target = reactEntry ? path.join(dir, reactEntry) : staticHtml;
  const txt = fs.readFileSync(target, 'utf8');
  return (
    txt.includes('Reemplaza este contenido en') ||
    txt.includes('preparado para contenido, documentación o app dedicada') ||
    txt.includes('Módulo autónomo cargado bajo demanda desde') ||
    txt.includes('Espacio modular web')
  );
}

function rewriteLegacyLinks(content) {
  return content
    .replaceAll("'#/web1'", "'../command-center/index.html'")
    .replaceAll("'#/web3'", "'../engineering-vault/index.html'")
    .replaceAll("'#/web4'", "'../dev-workbench/index.html'")
    .replaceAll("'#/web5'", "'../code-codex/index.html'")
    .replaceAll("'#/web6'", "'../electronics-lab/index.html'")
    .replaceAll("'#/web7'", "'../automation-robotics/index.html'")
    .replaceAll("'#/web8'", "'../portfolio-cv/index.html'")
    .replaceAll("'./web7/index.html'", "'../automation-robotics/index.html'")
    .replaceAll('"./web7/index.html"', '"../automation-robotics/index.html"')
    .replaceAll("'#/'", "'../../index.html'")
    .replaceAll('href="../#/web7"', 'href="../../index.html"')
    .replaceAll('href="../#/"', 'href="../../index.html"');
}

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, exts, out);
    else if (exts.includes(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function makeAppIndexHtml(meta) {
  const bg = meta.theme === 'neon' ? '#030303' : '#0e1116';
  return [
    '<!doctype html>',
    '<html lang="es">',
    '  <head>',
    '    <meta charset="UTF-8" />',
    '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '    <meta name="color-scheme" content="dark" />',
    '    <meta name="theme-color" content="' + bg + '" />',
    '    <title>' + meta.name + ' | MEGAHUB</title>',
    '    <link rel="preconnect" href="https://fonts.googleapis.com" />',
    '    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
    '    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />',
    '  </head>',
    '  <body>',
    '    <div id="root"></div>',
    '    <script type="module" src="./src/main.tsx"></script>',
    '  </body>',
    '</html>',
    '',
  ].join('\n');
}

function makeAppShellCss(meta) {
  const isNeon = meta.theme === 'neon';
  const barBg = isNeon ? '#050505' : '#13171e';
  const barLine = isNeon ? 'rgba(255,255,255,0.22)' : '#2d3543';
  const fg = isNeon ? '#ffffff' : '#eceae3';
  const muted = isNeon ? '#9e9e9e' : '#a7b0be';
  const markBg = isNeon ? '#ffffff' : meta.accentColor;
  const markFg = isNeon ? '#050505' : '#0e1116';
  return [
    '.mpa-topbar { position: sticky; top: 0; z-index: 50; height: var(--topbar-height); display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 18px; background: ' + barBg + '; border-bottom: 1px solid ' + barLine + '; }',
    '.mpa-back { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: ' + muted + '; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; }',
    '.mpa-back:hover { color: ' + fg + '; }',
    '.mpa-badge { display: inline-flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; color: ' + fg + '; }',
    '.mpa-dot { width: 8px; height: 8px; border-radius: 1px; background: ' + markBg + '; }',
    '.mpa-cat { color: ' + markFg + '; background: ' + markBg + '; padding: 2px 7px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }',
    'body { background: ' + (isNeon ? '#030303' : 'var(--bg-base)') + '; }',
    '.mpa-main { min-height: calc(100vh - var(--topbar-height)); display: flex; flex-direction: column; }',
    '@media print { .mpa-topbar { display: none !important; } .mpa-main { min-height: 0; } }',
    '',
  ].join('\n');
}

function makeAppMainTsx(meta, entryRel) {
  const importPath = './' + path.basename(entryRel);
  return [
    "import { StrictMode } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import '../../../src/tokens.css';",
    "import './app-shell.css';",
    "import AppPage from '" + importPath + "';",
    '',
    "createRoot(document.getElementById('root')!).render(",
    '  <StrictMode>',
    '    <header className="mpa-topbar">',
    '      <a className="mpa-back" href="../../index.html">← MEGAHUB</a>',
    '      <div className="mpa-badge">',
    '        <span className="mpa-dot" />',
    '        <span>' + meta.name + '</span>',
    '      </div>',
    '      <span className="mpa-cat">' + meta.category + '</span>',
    '    </header>',
    '    <main className="mpa-main">',
    '      <AppPage />',
    '    </main>',
    '  </StrictMode>',
    ');',
    '',
  ].join('\n');
}

function patchMigratedAppFiles(appDir, slug) {
  const codeFiles = walkFiles(appDir, ['.ts', '.tsx', '.js', '.jsx', '.html', '.css']);
  for (const file of codeFiles) {
    let text = fs.readFileSync(file, 'utf8');
    const original = text;

    if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.html')) {
      text = rewriteLegacyLinks(text);
    }
    if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      text = text.replaceAll("'../../src/tokens.css'", "'../../../src/tokens.css'");
      text = text.replaceAll('"../../src/tokens.css"', '"../../../src/tokens.css"');
      text = text.replaceAll("'../src/tokens.css'", "'../../../src/tokens.css'");
    }
    if (slug === 'portfolio-cv' && file.endsWith('styles.css')) {
      text = text.replace('.sidebar, .topbar, .web8-tabs, .web8-no-print', '.mpa-topbar, .web8-tabs, .web8-no-print');
      text = text.replace(
        '.hub-shell { display: block !important; height: auto !important; overflow: visible !important; }',
        '.mpa-main { display: block !important; min-height: 0 !important; }'
      );
    }
    if (slug === 'portfolio-cv' && file.endsWith('index.tsx')) {
      text = text.replace("const CV_STORAGE = 'megahub:web8:cv:v1';", "const CV_STORAGE = 'megahub:portfolio-cv:v2';");
      text = text.replace(
        '<a className="web8-proj-title" href={href}>{p.name}</a>',
        '<a className="web8-proj-title" href={href} target="_blank" rel="noopener noreferrer">{p.name}</a>'
      );
    }
    if (slug === 'command-center' && file.endsWith('index.tsx')) {
      text = text.replace(
        '<a key={m.code} className="web1-link-card" href={m.href}>',
        '<a key={m.code} className="web1-link-card" href={m.href} target="_blank" rel="noopener noreferrer">'
      );
    }
    if (text !== original) fs.writeFileSync(file, text, 'utf8');
  }
}

ensureDir(APPS_DIR);

const webFolders = fs
  .readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^web\d+$/i.test(d.name))
  .map((d) => d.name)
  .sort((a, b) => Number(a.replace(/\D+/g, '')) - Number(b.replace(/\D+/g, '')));

let migrated = 0;
let purged = 0;

for (const folder of webFolders) {
  const srcDir = path.join(ROOT, folder);
  const spec = MIGRATION_MAP[folder];

  if (!spec && isScaffoldPlaceholder(srcDir)) {
    fs.rmSync(srcDir, { recursive: true, force: true });
    purged++;
    continue;
  }

  const targetMeta = spec || {
    slug: 'module-' + folder.replace(/\D+/g, ''),
    name: 'Módulo ' + folder.replace(/\D+/g, ''),
    category: 'Herramientas',
    status: 'active',
    description: 'Aplicación migrada automáticamente.',
    icon: 'Box',
    accentColor: '#5d98e8',
  };

  const hasReact = Boolean(findReactEntry(srcDir));
  const hasStatic = fs.existsSync(path.join(srcDir, 'index.html'));
  if (!hasReact && !hasStatic) {
    fs.rmSync(srcDir, { recursive: true, force: true });
    purged++;
    continue;
  }

  const destDir = path.join(APPS_DIR, targetMeta.slug);
  removeIfExists(destDir);
  copyFiltered(srcDir, destDir);

  const reactEntry = findReactEntry(destDir);
  if (reactEntry) {
    writeFile(path.join(destDir, 'index.html'), makeAppIndexHtml(targetMeta));
    writeFile(path.join(destDir, 'src', 'app-shell.css'), makeAppShellCss(targetMeta));
    writeFile(path.join(destDir, 'src', 'main.tsx'), makeAppMainTsx(targetMeta, reactEntry));
  }

  removeIfExists(path.join(destDir, 'web.meta.json'));
  writeFile(
    path.join(destDir, 'app.manifest.json'),
    JSON.stringify(
      {
        name: targetMeta.name,
        slug: targetMeta.slug,
        category: targetMeta.category,
        status: targetMeta.status,
        description: targetMeta.description,
        icon: targetMeta.icon,
        accentColor: targetMeta.accentColor,
        runtime: reactEntry ? 'react' : 'static',
      },
      null,
      2
    ) + '\n'
  );
  patchMigratedAppFiles(destDir, targetMeta.slug);
  fs.rmSync(srcDir, { recursive: true, force: true });
  migrated++;
  console.log('[migrate] ' + folder + ' -> apps/' + targetMeta.slug);
}

for (const rel of [
  'scripts/scaffold.mjs',
  'scripts/copy-static.mjs',
  'scripts/sync-registry.mjs',
  'scripts/generate-webs.mjs',
  'src/registry.generated.ts',
  'src/storage.ts',
  'src/components',
]) {
  if (removeIfExists(path.join(ROOT, rel))) console.log('[clean] removed ' + rel);
}

writeFile(
  path.join(ROOT, 'scripts', 'discover.mjs'),
  [
    "import fs from 'node:fs';",
    "import path from 'node:path';",
    "import { fileURLToPath } from 'node:url';",
    '',
    "const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');",
    "const APPS_DIR = path.join(ROOT, 'apps');",
    "const OUT_FILE = path.join(ROOT, 'src', 'apps.generated.ts');",
    '',
    'fs.mkdirSync(APPS_DIR, { recursive: true });',
    'const dirs = fs.readdirSync(APPS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort((a, b) => a.localeCompare(b));',
    'const manifests = [];',
    'for (const dir of dirs) {',
    "  const manifestPath = path.join(APPS_DIR, dir, 'app.manifest.json');",
    "  const htmlPath = path.join(APPS_DIR, dir, 'index.html');",
    '  if (!fs.existsSync(manifestPath) || !fs.existsSync(htmlPath)) continue;',
    "  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));",
    "  const hasViteEntry = fs.existsSync(path.join(APPS_DIR, dir, 'src', 'main.tsx'));",
    '  const slug = typeof raw.slug === "string" && raw.slug.trim() ? raw.slug.trim() : dir;',
    '  manifests.push({',
    '    name: String(raw.name || slug),',
    '    slug,',
    '    category: String(raw.category || "General"),',
    '    status: raw.status === "beta" ? "beta" : "active",',
    '    description: String(raw.description || ""),',
    '    icon: String(raw.icon || "Box"),',
    '    accentColor: String(raw.accentColor || "#e86a33"),',
    '    runtime: hasViteEntry ? "react" : "static",',
    '    url: "./apps/" + slug + "/index.html",',
    '  });',
    '}',
    'const out = [',
    '  "// Auto-generated by scripts/discover.mjs. Do not edit manually.",',
    '  "export interface AppManifest {",',
    '  "  name: string;",',
    '  "  slug: string;",',
    '  "  category: string;",',
    '  "  status: \'active\' | \'beta\';",',
    '  "  description: string;",',
    '  "  icon: string;",',
    '  "  accentColor: string;",',
    '  "  runtime: \'react\' | \'static\';",',
    '  "  url: string;",',
    '  "}",',
    '  "",',
    '  "export const APPS: AppManifest[] = " + JSON.stringify(manifests, null, 2) + ";",',
    '  "",',
    '  "export const APP_CATEGORIES: string[] = Array.from(new Set(APPS.map((a) => a.category))).sort((a, b) => a.localeCompare(b, \'es\'));",',
    '  "",',
    '].join("\\n");',
    "fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });",
    "fs.writeFileSync(OUT_FILE, out, 'utf8');",
    'console.log("[discover] Indexed " + manifests.length + " standalone app(s) -> src/apps.generated.ts");',
    '',
  ].join('\n')
);

writeFile(
  path.join(ROOT, 'scripts', 'hub-cli.mjs'),
  [
    "import { execFileSync } from 'node:child_process';",
    "import fs from 'node:fs';",
    "import path from 'node:path';",
    "import readline from 'node:readline/promises';",
    "import { stdin as input, stdout as output } from 'node:process';",
    "import { fileURLToPath } from 'node:url';",
    '',
    "const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');",
    "const APPS_DIR = path.join(ROOT, 'apps');",
    '',
    'function slugify(value) {',
    '  return value.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");',
    '}',
    '',
    'const rl = readline.createInterface({ input, output });',
    'try {',
    '  const name = (await rl.question("Nombre de la nueva app: ")).trim();',
    '  if (!name) throw new Error("El nombre no puede estar vacío.");',
    '  const defaultSlug = slugify(name);',
    '  const slugInput = (await rl.question("Slug [" + defaultSlug + "]: ")).trim();',
    '  const slug = slugify(slugInput || defaultSlug);',
    '  if (!slug) throw new Error("Slug inválido.");',
    '  const dest = path.join(APPS_DIR, slug);',
    '  if (fs.existsSync(dest)) throw new Error("Ya existe apps/" + slug);',
    '  const category = (await rl.question("Categoría [Herramientas]: ")).trim() || "Herramientas";',
    '  const description = (await rl.question("Descripción breve: ")).trim() || ("Aplicación independiente " + name + ".");',
    '  const accentColor = (await rl.question("Color acento hex [#5d98e8]: ")).trim() || "#5d98e8";',
    '  fs.mkdirSync(path.join(dest, "src"), { recursive: true });',
    '  fs.writeFileSync(path.join(dest, "app.manifest.json"), JSON.stringify({ name, slug, category, status: "active", description, icon: "Box", accentColor, runtime: "react" }, null, 2) + "\\n");',
    '  fs.writeFileSync(path.join(dest, "index.html"), [',
    '    "<!doctype html>", "<html lang=\\"es\\">", "  <head>", "    <meta charset=\\"UTF-8\\" />",',
    '    "    <meta name=\\"viewport\\" content=\\"width=device-width, initial-scale=1.0\\" />",',
    '    "    <title>" + name + " | MEGAHUB</title>", "  </head>", "  <body>",',
    '    "    <div id=\\"root\\"></div>", "    <script type=\\"module\\" src=\\"./src/main.tsx\\"></script>",',
    '    "  </body>", "</html>", "",',
    '  ].join("\\n"));',
    '  fs.writeFileSync(path.join(dest, "src", "styles.css"), [',
    '    ".app-shell-top { height: 48px; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; background: var(--bg-sidebar); border-bottom: 1px solid var(--border-default); }",',
    '    ".app-back { color: var(--text-secondary); text-decoration: none; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; }",',
    '    ".app-back:hover { color: var(--text-primary); }",',
    '    ".app-page { max-width: 1120px; margin: 0 auto; padding: 48px 24px; display: flex; flex-direction: column; gap: 20px; }",',
    '    ".app-kicker { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: " + accentColor + "; }",',
    '    ".app-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 500; letter-spacing: -0.04em; }",',
    '    ".app-desc { color: var(--text-secondary); font-size: 14px; line-height: 1.6; max-width: 64ch; }", "",',
    '  ].join("\\n"));',
    '  fs.writeFileSync(path.join(dest, "src", "App.tsx"), [',
    '    "import \'./styles.css\';", "", "export default function App() {", "  return (", "    <>",',
    '    "      <header className=\\"app-shell-top\\">",',
    '    "        <a className=\\"app-back\\" href=\\"../../index.html\\">← MEGAHUB</a>",',
    '    "        <span className=\\"mono\\" style={{ fontSize: 10.5, color: \'var(--text-muted)\' }}>" + category.toUpperCase() + "</span>",',
    '    "      </header>", "      <main className=\\"app-page\\">",',
    '    "        <p className=\\"app-kicker\\">APPS / " + slug.toUpperCase() + "</p>",',
    '    "        <h1 className=\\"app-title\\">" + name + "</h1>",',
    '    "        <p className=\\"app-desc\\">" + description + "</p>",',
    '    "      </main>", "    </>", "  );", "}", "",',
    '  ].join("\\n"));',
    '  fs.writeFileSync(path.join(dest, "src", "main.tsx"), [',
    '    "import { StrictMode } from \'react\';",',
    '    "import { createRoot } from \'react-dom/client\';",',
    '    "import \'../../../src/tokens.css\';",',
    '    "import App from \'./App.tsx\';", "",',
    '    "createRoot(document.getElementById(\'root\')!).render(<StrictMode><App /></StrictMode>);", "",',
    '  ].join("\\n"));',
    '  execFileSync(process.execPath, [path.join(ROOT, "scripts", "discover.mjs")], { cwd: ROOT, stdio: "inherit" });',
    '  console.log("[hub-cli] App creada en apps/" + slug);',
    '} finally { rl.close(); }',
    '',
  ].join('\n')
);

writeFile(
  path.join(ROOT, 'vite.config.ts'),
  [
    "import fs from 'node:fs';",
    "import path from 'node:path';",
    "import { fileURLToPath } from 'node:url';",
    "import { defineConfig, type Plugin } from 'vite';",
    "import react from '@vitejs/plugin-react';",
    '',
    'const ROOT = path.dirname(fileURLToPath(import.meta.url));',
    "const APPS_DIR = path.join(ROOT, 'apps');",
    "const DIST_DIR = path.join(ROOT, 'dist');",
    'const MIME_TYPES: Record<string, string> = {',
    "  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',",
    "  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',",
    "  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',",
    "  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2',",
    '};',
    'function getAppBuckets() {',
    '  const viteInputs: Record<string, string> = { main: path.resolve(ROOT, "index.html") };',
    '  const staticSlugs: string[] = [];',
    '  if (fs.existsSync(APPS_DIR)) {',
    '    for (const d of fs.readdirSync(APPS_DIR, { withFileTypes: true })) {',
    '      if (!d.isDirectory()) continue;',
    "      const htmlPath = path.join(APPS_DIR, d.name, 'index.html');",
    '      if (!fs.existsSync(htmlPath)) continue;',
    "      if (fs.existsSync(path.join(APPS_DIR, d.name, 'src', 'main.tsx'))) viteInputs[d.name] = htmlPath;",
    '      else staticSlugs.push(d.name);',
    '    }',
    '  }',
    '  return { viteInputs, staticSlugs };',
    '}',
    'function copyDirFiltered(src: string, dest: string) {',
    '  fs.mkdirSync(dest, { recursive: true });',
    '  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {',
    "    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.DS_Store') continue;",
    '    const from = path.join(src, entry.name); const to = path.join(dest, entry.name);',
    '    if (entry.isDirectory()) copyDirFiltered(from, to);',
    '    else if (entry.isFile()) fs.copyFileSync(from, to);',
    '  }',
    '}',
    'function staticAppsPlugin(staticSlugs: string[]): Plugin {',
    '  return {',
    "    name: 'megahub-static-apps',",
    '    configureServer(server) {',
    '      server.middlewares.use((req, res, next) => {',
    "        const rawUrl = (req.url || '').split('?')[0];",
    '        const match = rawUrl.match(/^\\/apps\\/([^/]+)(\\/.*)?$/);',
    '        if (!match || !staticSlugs.includes(match[1])) return next();',
    '        const appRoot = path.resolve(APPS_DIR, match[1]);',
    "        const rel = !match[2] || match[2] === '/' ? 'index.html' : match[2].replace(/^\\/+/, '');",
    '        const resolved = path.resolve(appRoot, rel);',
    '        if (resolved !== appRoot && !resolved.startsWith(appRoot + path.sep)) { res.statusCode = 403; res.end("Forbidden"); return; }',
    "        const finalFile = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory() ? path.join(resolved, 'index.html') : resolved;",
    '        if (!fs.existsSync(finalFile) || !fs.statSync(finalFile).isFile()) return next();',
    "        res.setHeader('Content-Type', MIME_TYPES[path.extname(finalFile).toLowerCase()] || 'application/octet-stream');",
    '        fs.createReadStream(finalFile).pipe(res);',
    '      });',
    '    },',
    '    closeBundle() {',
    '      if (!fs.existsSync(DIST_DIR)) return;',
    "      for (const slug of staticSlugs) copyDirFiltered(path.join(APPS_DIR, slug), path.join(DIST_DIR, 'apps', slug));",
    '    },',
    '  };',
    '}',
    'const { viteInputs, staticSlugs } = getAppBuckets();',
    'export default defineConfig({',
    "  base: './',",
    '  plugins: [react(), staticAppsPlugin(staticSlugs)],',
    '  server: { port: 5173, host: true },',
    "  build: { target: 'es2020', sourcemap: false, rollupOptions: { input: viteInputs } },",
    '});',
    '',
  ].join('\n')
);

writeFile(
  path.join(ROOT, 'tsconfig.json'),
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        useDefineForClassFields: true,
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        allowImportingTsExtensions: true,
        resolveJsonModule: true,
        isolatedModules: true,
        noEmit: true,
        jsx: 'react-jsx',
        strict: true,
        skipLibCheck: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        noFallthroughCasesInSwitch: true,
        types: ['vite/client'],
      },
      include: ['src', 'apps/*/src'],
    },
    null,
    2
  ) + '\n'
);

const currentPkgPath = path.join(ROOT, 'package.json');
const currentPkg = fs.existsSync(currentPkgPath) ? JSON.parse(fs.readFileSync(currentPkgPath, 'utf8')) : {};
writeFile(
  currentPkgPath,
  JSON.stringify(
    {
      name: currentPkg.name || 'megahub',
      version: '3.0.0',
      private: true,
      description: 'Multi-Page App (MPA) engineering suite launcher deployed on GitHub Pages',
      type: 'module',
      scripts: {
        discover: 'node scripts/discover.mjs',
        predev: 'npm run discover',
        dev: 'vite',
        prebuild: 'npm run discover',
        build: 'tsc --noEmit && vite build',
        preview: 'vite preview',
        typecheck: 'tsc --noEmit',
        'new-app': 'node scripts/hub-cli.mjs',
      },
      dependencies: currentPkg.dependencies || { 'lucide-react': '^0.460.0', react: '^18.3.1', 'react-dom': '^18.3.1' },
      devDependencies: currentPkg.devDependencies || {
        '@types/node': '^22.10.0',
        '@types/react': '^18.3.12',
        '@types/react-dom': '^18.3.1',
        '@vitejs/plugin-react': '^4.3.4',
        typescript: '^5.6.3',
        vite: '^5.4.11',
      },
      engines: { node: '>=18.0.0' },
    },
    null,
    2
  ) + '\n'
);

writeFile(path.join(ROOT, 'src', 'types.ts'), "export type { AppManifest } from './apps.generated';\n");

writeFile(
  path.join(ROOT, 'src', 'hub.css'),
  [
    '.launcher { max-width: 1280px; width: 100%; margin: 0 auto; padding: 32px 28px 80px; display: flex; flex-direction: column; gap: 28px; }',
    '.launcher-topbar { position: sticky; top: 0; z-index: 40; height: 52px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; background: rgba(14, 17, 22, 0.9); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border-default); }',
    '.brand { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-mono); font-size: 12px; font-weight: 600; letter-spacing: 0.14em; color: var(--text-primary); }',
    '.brand-mark { width: 20px; height: 20px; display: grid; place-items: center; background: var(--accent-signal); color: var(--text-inverse); font-size: 11px; font-weight: 700; }',
    '.cmd-trigger { height: 32px; padding: 0 10px; display: inline-flex; align-items: center; gap: 10px; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-sm); color: var(--text-secondary); font-size: 12px; cursor: pointer; }',
    '.cmd-trigger:hover { color: var(--text-primary); border-color: var(--border-strong); }',
    '.kbd { font-family: var(--font-mono); font-size: 10px; padding: 1px 5px; border: 1px solid var(--border-default); color: var(--text-muted); }',
    '.hero { display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: end; padding-bottom: 24px; border-bottom: 1px solid var(--border-default); }',
    '.hero-kicker { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent-signal); margin-bottom: 10px; }',
    '.hero-title { font-size: clamp(2.4rem, 5.5vw, 4.2rem); font-weight: 500; letter-spacing: -0.05em; line-height: 0.94; }',
    '.hero-sub { margin-top: 12px; font-size: 14px; color: var(--text-secondary); max-width: 60ch; line-height: 1.6; }',
    '.stats { display: flex; gap: 22px; border-left: 1px solid var(--border-default); padding-left: 22px; }',
    '.stat-label { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-muted); }',
    '.stat-value { font-family: var(--font-mono); font-size: 28px; font-weight: 500; line-height: 1.15; }',
    '.controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }',
    '.chips { display: flex; flex-wrap: wrap; gap: 5px; }',
    '.chip { height: 30px; padding: 0 11px; border: 1px solid var(--border-default); border-radius: var(--radius-sm); background: transparent; color: var(--text-secondary); font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.05em; text-transform: uppercase; cursor: pointer; }',
    '.chip:hover { color: var(--text-primary); border-color: var(--border-strong); }',
    '.chip.active { background: var(--accent-signal); color: var(--text-inverse); border-color: var(--accent-signal); font-weight: 600; }',
    '.search-input { height: 32px; width: 240px; padding: 0 12px; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-sm); color: var(--text-primary); font-size: 12.5px; }',
    '.app-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 1px; background: var(--border-default); border: 1px solid var(--border-default); }',
    '.app-card { background: var(--bg-sidebar); padding: 22px; display: flex; flex-direction: column; gap: 16px; min-height: 210px; text-decoration: none; color: inherit; transition: background 0.14s ease, box-shadow 0.14s ease; }',
    '.app-card:hover { background: var(--bg-surface); box-shadow: inset 0 2px 0 var(--card-accent, var(--accent-signal)); }',
    '.card-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
    '.card-icon { width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid var(--border-strong); background: var(--bg-base); color: var(--card-accent, var(--text-primary)); }',
    '.card-badges { display: flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.08em; text-transform: uppercase; }',
    '.badge-cat { color: var(--text-muted); }',
    '.badge-status { padding: 2px 6px; border: 1px solid rgba(53, 181, 154, 0.45); color: var(--accent-teal); background: rgba(53, 181, 154, 0.08); }',
    '.card-title { font-size: 18px; font-weight: 500; letter-spacing: -0.025em; color: var(--text-primary); margin-bottom: 6px; }',
    '.card-desc { font-size: 13px; line-height: 1.55; color: var(--text-secondary); }',
    '.card-foot { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
    '.card-slug { font-family: var(--font-mono); font-size: 10.5px; color: var(--text-muted); }',
    '.card-cta { display: inline-flex; align-items: center; gap: 5px; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-primary); }',
    '.app-card:hover .card-cta { color: var(--card-accent, var(--accent-signal)); }',
    '.empty { padding: 56px 24px; border: 1px solid var(--border-default); text-align: center; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-muted); }',
    '.cmd-backdrop { position: fixed; inset: 0; background: rgba(5, 7, 10, 0.78); display: grid; place-items: start center; padding-top: 12vh; z-index: 100; }',
    '.cmd-box { width: min(580px, calc(100vw - 32px)); background: var(--bg-sidebar); border: 1px solid var(--border-strong); box-shadow: 0 24px 64px rgba(0, 0, 0, 0.7); overflow: hidden; }',
    '.cmd-head { height: 48px; padding: 0 14px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--border-default); color: var(--text-muted); }',
    '.cmd-input { flex: 1; background: transparent; border: none; outline: none; color: var(--text-primary); font-size: 13.5px; }',
    '.cmd-list { max-height: 360px; overflow-y: auto; padding: 6px; }',
    '.cmd-item { width: 100%; padding: 9px 10px; border: none; border-radius: var(--radius-sm); background: transparent; color: var(--text-secondary); display: flex; justify-content: space-between; align-items: center; gap: 12px; cursor: pointer; text-align: left; font-size: 13px; }',
    '.cmd-item:hover, .cmd-item.selected { background: var(--bg-elevated); color: var(--text-primary); }',
    '.footer { margin-top: 12px; padding-top: 20px; border-top: 1px solid var(--border-subtle); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-family: var(--font-mono); font-size: 10.5px; color: var(--text-muted); }',
    '.footer a { color: var(--accent-cobalt); text-decoration: none; }',
    '@media (max-width: 820px) { .launcher { padding: 24px 16px 60px; } .hero { grid-template-columns: 1fr; } .stats { border-left: none; padding-left: 0; border-top: 1px solid var(--border-default); padding-top: 16px; } .search-input { width: 100%; } }',
    '',
  ].join('\n')
);

writeFile(
  path.join(ROOT, 'src', 'App.tsx'),
  [
    "import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';",
    "import { ArrowUpRight, BookOpen, Bot, Box, Cpu, Database, LayoutDashboard, Search, UserCheck, Wrench, X } from 'lucide-react';",
    "import { APPS, APP_CATEGORIES, type AppManifest } from './apps.generated';",
    '',
    'function AppIcon({ name }: { name: string }) {',
    '  switch (name) {',
    "    case 'LayoutDashboard': return <LayoutDashboard size={16} />;",
    "    case 'Database': return <Database size={16} />;",
    "    case 'Wrench': return <Wrench size={16} />;",
    "    case 'BookOpen': return <BookOpen size={16} />;",
    "    case 'Cpu': return <Cpu size={16} />;",
    "    case 'Bot': return <Bot size={16} />;",
    "    case 'UserCheck': return <UserCheck size={16} />;",
    '    default: return <Box size={16} />;',
    '  }',
    '}',
    '',
    'function openApp(app: AppManifest) {',
    "  window.open(app.url, '_blank', 'noopener,noreferrer');",
    '}',
    '',
    'export default function App() {',
    "  const [category, setCategory] = useState('Todas');",
    "  const [query, setQuery] = useState('');",
    '  const [cmdOpen, setCmdOpen] = useState(false);',
    "  const [cmdQuery, setCmdQuery] = useState('');",
    '  const [selectedIdx, setSelectedIdx] = useState(0);',
    '  const cmdInputRef = useRef<HTMLInputElement>(null);',
    '',
    '  useEffect(() => {',
    '    const onKey = (e: KeyboardEvent) => {',
    "      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdOpen((v) => !v); }",
    "      else if (e.key === 'Escape') setCmdOpen(false);",
    '    };',
    "    window.addEventListener('keydown', onKey);",
    "    return () => window.removeEventListener('keydown', onKey);",
    '  }, []);',
    '',
    '  useEffect(() => {',
    "    if (cmdOpen) { setCmdQuery(''); setSelectedIdx(0); requestAnimationFrame(() => cmdInputRef.current?.focus()); }",
    '  }, [cmdOpen]);',
    '',
    '  const filtered = useMemo(() => {',
    '    const q = query.trim().toLowerCase();',
    '    return APPS.filter((app) => {',
    "      if (category !== 'Todas' && app.category !== category) return false;",
    '      if (!q) return true;',
    "      return (app.name + ' ' + app.slug + ' ' + app.category + ' ' + app.description).toLowerCase().includes(q);",
    '    });',
    '  }, [category, query]);',
    '',
    '  const cmdItems = useMemo(() => {',
    '    const q = cmdQuery.trim().toLowerCase();',
    "    return !q ? APPS : APPS.filter((a) => (a.name + ' ' + a.slug + ' ' + a.category + ' ' + a.description).toLowerCase().includes(q));",
    '  }, [cmdQuery]);',
    '',
    '  return (',
    '    <>',
    '      <header className="launcher-topbar">',
    '        <div className="brand"><span className="brand-mark">M</span><span>MEGAHUB</span></div>',
    '        <button className="cmd-trigger" type="button" onClick={() => setCmdOpen(true)}>',
    '          <Search size={13} /><span>Lanzar app...</span><span className="kbd">⌘K</span>',
    '        </button>',
    '      </header>',
    '      <main className="launcher viewport">',
    '        <section className="hero">',
    '          <div>',
    '            <p className="hero-kicker">MULTI-PAGE APP SUITE // V3.0</p>',
    '            <h1 className="hero-title">MEGAHUB</h1>',
    '            <p className="hero-sub">Aplicaciones independientes compiladas de forma aislada. Cada herramienta se abre en su propia pestaña para máxima velocidad y cero acoplamiento.</p>',
    '          </div>',
    '          <div className="stats">',
    '            <div><div className="stat-label">Apps</div><div className="stat-value" style={{ color: "var(--accent-signal)" }}>{APPS.length}</div></div>',
    '            <div><div className="stat-label">Categorías</div><div className="stat-value" style={{ color: "var(--accent-cobalt)" }}>{APP_CATEGORIES.length}</div></div>',
    '            <div><div className="stat-label">Modo</div><div className="stat-value" style={{ color: "var(--accent-teal)" }}>MPA</div></div>',
    '          </div>',
    '        </section>',
    '        <section className="controls">',
    '          <div className="chips">',
    "            {['Todas', ...APP_CATEGORIES].map((cat) => (",
    "              <button key={cat} type=\"button\" className={'chip' + (category === cat ? ' active' : '')} onClick={() => setCategory(cat)}>{cat}</button>",
    '            ))}',
    '          </div>',
    '          <input className="search-input" type="search" placeholder="Buscar herramienta..." value={query} onChange={(e) => setQuery(e.target.value)} />',
    '        </section>',
    '        {filtered.length === 0 ? (',
    '          <div className="empty">No se encontraron aplicaciones</div>',
    '        ) : (',
    '          <section className="app-grid">',
    '            {filtered.map((app) => {',
    "              const style = { '--card-accent': app.accentColor } as CSSProperties;",
    '              return (',
    '                <a key={app.slug} className="app-card" style={style} href={app.url} target="_blank" rel="noopener noreferrer">',
    '                  <div className="card-top">',
    '                    <span className="card-icon"><AppIcon name={app.icon} /></span>',
    '                    <div className="card-badges">',
    '                      <span className="badge-cat">{app.category}</span>',
    '                      <span className="badge-status">{app.status === "active" ? "ACTIVO" : "BETA"}</span>',
    '                    </div>',
    '                  </div>',
    '                  <div><h2 className="card-title">{app.name}</h2><p className="card-desc">{app.description}</p></div>',
    '                  <div className="card-foot">',
    '                    <span className="card-slug">apps/{app.slug}</span>',
    '                    <span className="card-cta"><span>Abrir en nueva pestaña</span><ArrowUpRight size={13} /></span>',
    '                  </div>',
    '                </a>',
    '              );',
    '            })}',
    '          </section>',
    '        )}',
    '        <footer className="footer">',
    '          <span>MEGAHUB MPA · AUTODESCUBRIMIENTO ACTIVO</span>',
    '          <a href="https://github.com/ikercaralt/me" target="_blank" rel="noopener noreferrer">github.com/ikercaralt/me</a>',
    '        </footer>',
    '      </main>',
    '      {cmdOpen && (',
    '        <div className="cmd-backdrop" role="dialog" aria-modal="true" onClick={() => setCmdOpen(false)}>',
    '          <div className="cmd-box" onClick={(e) => e.stopPropagation()}>',
    '            <div className="cmd-head">',
    '              <Search size={15} />',
    '              <input ref={cmdInputRef} className="cmd-input" placeholder="Escribe para abrir en nueva pestaña..." value={cmdQuery} onChange={(e) => { setCmdQuery(e.target.value); setSelectedIdx(0); }} onKeyDown={(e) => {',
    "                if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx((i) => Math.min(i + 1, Math.max(0, cmdItems.length - 1))); }",
    "                else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx((i) => Math.max(0, i - 1)); }",
    "                else if (e.key === 'Enter' && cmdItems[selectedIdx]) { openApp(cmdItems[selectedIdx]); setCmdOpen(false); }",
    '              }} />',
    '              <button type="button" onClick={() => setCmdOpen(false)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer" }}><X size={15} /></button>',
    '            </div>',
    '            <div className="cmd-list">',
    '              {cmdItems.map((app, i) => (',
    "                <button key={app.slug} type=\"button\" className={'cmd-item' + (i === selectedIdx ? ' selected' : '')} onMouseEnter={() => setSelectedIdx(i)} onClick={() => { openApp(app); setCmdOpen(false); }}>",
    '                  <span>{app.name}</span>',
    '                  <span className="mono" style={{ fontSize: 10, color: "var(--text-muted)" }}>{app.category} ↗</span>',
    '                </button>',
    '              ))}',
    '            </div>',
    '          </div>',
    '        </div>',
    '      )}',
    '    </>',
    '  );',
    '}',
    '',
  ].join('\n')
);

writeFile(
  path.join(ROOT, '.github', 'workflows', 'deploy.yml'),
  [
    'name: MegaHub MPA CI & Deploy',
    '',
    'on:',
    '  push:',
    '    branches: ["main"]',
    '  pull_request:',
    '    branches: ["main"]',
    '  workflow_dispatch:',
    '',
    'permissions:',
    '  contents: read',
    '  pages: write',
    '  id-token: write',
    '',
    'concurrency:',
    '  group: "pages-${{ github.ref }}"',
    '  cancel-in-progress: false',
    '',
    'jobs:',
    '  build:',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - uses: actions/checkout@v4',
    '      - uses: actions/setup-node@v4',
    '        with:',
    '          node-version: 20',
    "      - if: github.event_name != 'pull_request'",
    '        uses: actions/configure-pages@v5',
    '      - run: npm install --no-audit --no-fund',
    '      - run: npm run discover',
    '      - run: npm run typecheck',
    '      - run: npm run build',
    '      - name: Verify MPA outputs',
    '        run: |',
    '          test -f dist/index.html',
    '          count=$(find dist/apps -name index.html | wc -l)',
    '          echo "Built $count standalone app(s)"',
    '          test "$count" -gt 0',
    "      - if: github.event_name != 'pull_request'",
    '        uses: actions/upload-pages-artifact@v3',
    '        with:',
    '          path: ./dist',
    '',
    '  deploy:',
    "    if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'",
    '    environment:',
    '      name: github-pages',
    '      url: ${{ steps.deployment.outputs.page_url }}',
    '    runs-on: ubuntu-latest',
    '    needs: build',
    '    steps:',
    '      - id: deployment',
    '        uses: actions/deploy-pages@v4',
    '',
  ].join('\n')
);

execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'discover.mjs')], { cwd: ROOT, stdio: 'inherit' });
console.log('[architect] Refactor complete. Migrated: ' + migrated + ', Purged: ' + purged + '.');
console.log('[architect] Verify with: npm run typecheck && npm run build');
