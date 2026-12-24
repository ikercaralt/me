import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const REACT_ENTRY_CANDIDATES = [
  'src/index.tsx',
  'src/index.jsx',
  'src/App.tsx',
  'src/App.jsx',
];

const IGNORED_NAMES = new Set(['node_modules', '.git', '.gitkeep', '.DS_Store', 'Thumbs.db']);

function isStaticWebDir(webDir) {
  const hasHtml = fs.existsSync(path.join(webDir, 'index.html'));
  const hasReact = REACT_ENTRY_CANDIDATES.some((rel) => fs.existsSync(path.join(webDir, rel)));
  return hasHtml && !hasReact;
}

function copyFiltered(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (IGNORED_NAMES.has(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyFiltered(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

if (!fs.existsSync(DIST)) {
  process.exit(0);
}

const folders = fs
  .readdirSync(ROOT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^web\d+$/i.test(entry.name))
  .map((entry) => entry.name)
  .sort((a, b) => Number(a.replace(/\D+/g, '')) - Number(b.replace(/\D+/g, '')));

let copied = 0;
for (const folder of folders) {
  const webDir = path.join(ROOT, folder);
  if (!isStaticWebDir(webDir)) continue;
  copyFiltered(webDir, path.join(DIST, folder));
  copied++;
}

console.log(`[copy-static] Copied ${copied} static web(s) into dist/.`);
