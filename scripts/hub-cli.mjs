import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APPS_DIR = path.join(ROOT, 'apps');

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const rl = readline.createInterface({ input, output });
try {
  const name = (await rl.question("Nombre de la nueva app: ")).trim();
  if (!name) throw new Error("El nombre no puede estar vacío.");
  const defaultSlug = slugify(name);
  const slugInput = (await rl.question("Slug [" + defaultSlug + "]: ")).trim();
  const slug = slugify(slugInput || defaultSlug);
  if (!slug) throw new Error("Slug inválido.");
  const dest = path.join(APPS_DIR, slug);
  if (fs.existsSync(dest)) throw new Error("Ya existe apps/" + slug);
  const category = (await rl.question("Categoría [Herramientas]: ")).trim() || "Herramientas";
  const description = (await rl.question("Descripción breve: ")).trim() || ("Aplicación independiente " + name + ".");
  const accentColor = (await rl.question("Color acento hex [#5d98e8]: ")).trim() || "#5d98e8";
  fs.mkdirSync(path.join(dest, "src"), { recursive: true });
  fs.writeFileSync(path.join(dest, "app.manifest.json"), JSON.stringify({ name, slug, category, status: "active", description, icon: "Box", accentColor, runtime: "react" }, null, 2) + "\n");
  fs.writeFileSync(path.join(dest, "index.html"), [
    "<!doctype html>", "<html lang=\"es\">", "  <head>", "    <meta charset=\"UTF-8\" />",
    "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />",
    "    <title>" + name + " | MEGAHUB</title>", "  </head>", "  <body>",
    "    <div id=\"root\"></div>", "    <script type=\"module\" src=\"./src/main.tsx\"></script>",
    "  </body>", "</html>", "",
  ].join("\n"));
  fs.writeFileSync(path.join(dest, "src", "styles.css"), [
    ".app-shell-top { height: 48px; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; background: var(--bg-sidebar); border-bottom: 1px solid var(--border-default); }",
    ".app-back { color: var(--text-secondary); text-decoration: none; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; }",
    ".app-back:hover { color: var(--text-primary); }",
    ".app-page { max-width: 1120px; margin: 0 auto; padding: 48px 24px; display: flex; flex-direction: column; gap: 20px; }",
    ".app-kicker { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: " + accentColor + "; }",
    ".app-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 500; letter-spacing: -0.04em; }",
    ".app-desc { color: var(--text-secondary); font-size: 14px; line-height: 1.6; max-width: 64ch; }", "",
  ].join("\n"));
  fs.writeFileSync(path.join(dest, "src", "App.tsx"), [
    "import './styles.css';", "", "export default function App() {", "  return (", "    <>",
    "      <header className=\"app-shell-top\">",
    "        <a className=\"app-back\" href=\"../../index.html\">← MEGAHUB</a>",
    "        <span className=\"mono\" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>" + category.toUpperCase() + "</span>",
    "      </header>", "      <main className=\"app-page\">",
    "        <p className=\"app-kicker\">APPS / " + slug.toUpperCase() + "</p>",
    "        <h1 className=\"app-title\">" + name + "</h1>",
    "        <p className=\"app-desc\">" + description + "</p>",
    "      </main>", "    </>", "  );", "}", "",
  ].join("\n"));
  fs.writeFileSync(path.join(dest, "src", "main.tsx"), [
    "import { StrictMode } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import '../../../src/tokens.css';",
    "import App from './App.tsx';", "",
    "createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);", "",
  ].join("\n"));
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "discover.mjs")], { cwd: ROOT, stdio: "inherit" });
  console.log("[hub-cli] App creada en apps/" + slug);
} finally { rl.close(); }
