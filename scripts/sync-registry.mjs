import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY_FILE = path.join(ROOT, 'src', 'registry.generated.ts');

const REACT_ENTRY_CANDIDATES = [
  'src/index.tsx',
  'src/index.jsx',
  'src/App.tsx',
  'src/App.jsx',
];

const VALID_STATUSES = new Set(['active', 'wip', 'draft']);

function findReactEntry(webDir) {
  for (const rel of REACT_ENTRY_CANDIDATES) {
    if (fs.existsSync(path.join(webDir, rel))) {
      return rel;
    }
  }
  return null;
}

function readHtmlTitle(htmlPath) {
  try {
    const content = fs.readFileSync(htmlPath, 'utf8');
    const match = content.match(/<title[^>]*>([^<]+)<\/title>/i);
    return match ? match[1].trim() : null;
  } catch {
    return null;
  }
}

function readReadmeTitle(readmePath) {
  try {
    const lines = fs.readFileSync(readmePath, 'utf8').split(/\r?\n/);
    const heading = lines.find((line) => /^#\s+/.test(line.trim()));
    return heading ? heading.replace(/^#\s+/, '').trim() : null;
  } catch {
    return null;
  }
}

function getLastUpdatedDate(folderName, webDir) {
  try {
    const output = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', folderName],
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(output)) {
      return output;
    }
  } catch {
    // Fallback to filesystem mtime when Git history is unavailable.
  }

  try {
    return fs.statSync(webDir).mtime.toISOString().slice(0, 10);
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function readMetaFile(webDir) {
  const metaPath = path.join(webDir, 'web.meta.json');
  if (!fs.existsSync(metaPath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function discoverWebs() {
  const folders = fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^web\d+$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => Number(a.replace(/\D+/g, '')) - Number(b.replace(/\D+/g, '')));

  return folders.map((folder) => {
    const webDir = path.join(ROOT, folder);
    const num = Number(folder.replace(/\D+/g, ''));
    const code = String(num).padStart(2, '0');
    const reactEntry = findReactEntry(webDir);
    const hasStaticIndex = fs.existsSync(path.join(webDir, 'index.html'));
    const mode = reactEntry ? 'react' : hasStaticIndex ? 'static' : 'placeholder';

    const rawMeta = readMetaFile(webDir);
    const inferredTitle =
      (hasStaticIndex ? readHtmlTitle(path.join(webDir, 'index.html')) : null) ??
      readReadmeTitle(path.join(webDir, 'README.md')) ??
      `Módulo ${code}`;

    const status = VALID_STATUSES.has(rawMeta.status)
      ? rawMeta.status
      : mode === 'placeholder'
        ? 'draft'
        : 'active';

    const tags = Array.isArray(rawMeta.tags)
      ? rawMeta.tags.filter((t) => typeof t === 'string' && t.trim().length > 0)
      : [];

    const meta = {
      id: folder,
      number: num,
      code,
      title:
        typeof rawMeta.title === 'string' && rawMeta.title.trim()
          ? rawMeta.title.trim()
          : inferredTitle,
      category:
        typeof rawMeta.category === 'string' && rawMeta.category.trim()
          ? rawMeta.category.trim()
          : 'General',
      status,
      mode,
      description:
        typeof rawMeta.description === 'string' && rawMeta.description.trim()
          ? rawMeta.description.trim()
          : mode === 'static'
            ? `Aplicación estática independiente ubicada en ./${folder}/index.html.`
            : mode === 'react'
              ? `Módulo React integrado ubicado en ./${folder}/${reactEntry}.`
              : `Espacio reservado en ./${folder} listo para recibir contenido o aplicación.`,
      tags,
      updatedAt:
        typeof rawMeta.updatedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawMeta.updatedAt)
          ? rawMeta.updatedAt
          : getLastUpdatedDate(folder, webDir),
      staticUrl: mode === 'static' ? `./${folder}/index.html` : undefined,
      entryPath: reactEntry
        ? `./${folder}/${reactEntry}`
        : mode === 'static'
          ? `./${folder}/index.html`
          : undefined,
    };

    return { folder, reactEntry, meta };
  });
}

function writeRegistry(entries) {
  const activeCount = entries.filter((e) => e.meta.status === 'active').length;
  const wipCount = entries.filter((e) => e.meta.status === 'wip').length;
  const draftCount = entries.filter((e) => e.meta.status === 'draft').length;
  const reactCount = entries.filter((e) => e.meta.mode === 'react').length;
  const staticCount = entries.filter((e) => e.meta.mode === 'static').length;
  const placeholderCount = entries.filter((e) => e.meta.mode === 'placeholder').length;

  const lines = [
    '// Auto-generated by scripts/sync-registry.mjs. Do not edit manually.',
    "import type { ComponentType } from 'react';",
    "import type { WebMeta } from './types';",
    '',
    'export interface WebRegistryEntry {',
    '  meta: WebMeta;',
    '  load?: () => Promise<{ default: ComponentType }>;',
    '}',
    '',
    'export const WEB_REGISTRY: WebRegistryEntry[] = [',
    ...entries.map(({ folder, reactEntry, meta }) => {
      const serialized = JSON.stringify(meta);
      if (reactEntry) {
        const importPath = reactEntry.replace(/\.(tsx|jsx)$/, '');
        return `  {\n    meta: ${serialized},\n    load: () => import('../${folder}/${importPath}'),\n  },`;
      }
      return `  {\n    meta: ${serialized},\n  },`;
    }),
    '];',
    '',
    'export const WEB_MAP = new Map<string, WebRegistryEntry>(',
    '  WEB_REGISTRY.map((entry) => [entry.meta.id, entry])',
    ');',
    '',
    'export const WEB_CATEGORIES = Array.from(',
    '  new Set(WEB_REGISTRY.map((entry) => entry.meta.category))',
    ').sort((a, b) => a.localeCompare(b, "es"));',
    '',
    `export const REGISTRY_STATS = ${JSON.stringify({
      total: entries.length,
      active: activeCount,
      wip: wipCount,
      draft: draftCount,
      react: reactCount,
      static: staticCount,
      placeholder: placeholderCount,
    })};`,
    '',
  ];

  fs.mkdirSync(path.dirname(REGISTRY_FILE), { recursive: true });
  fs.writeFileSync(REGISTRY_FILE, lines.join('\n'), 'utf8');
  console.log(
    `[sync] ${entries.length} modules indexed (${reactCount} react, ${staticCount} static, ${placeholderCount} placeholder).`
  );
}

writeRegistry(discoverWebs());
