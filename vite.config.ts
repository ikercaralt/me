import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const APPS_DIR = path.join(ROOT, 'apps');
const DIST_DIR = path.join(ROOT, 'dist');
const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};
function getAppBuckets() {
  const viteInputs: Record<string, string> = { main: path.resolve(ROOT, "index.html") };
  const staticSlugs: string[] = [];
  if (fs.existsSync(APPS_DIR)) {
    for (const d of fs.readdirSync(APPS_DIR, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const htmlPath = path.join(APPS_DIR, d.name, 'index.html');
      if (!fs.existsSync(htmlPath)) continue;
      if (fs.existsSync(path.join(APPS_DIR, d.name, 'src', 'main.tsx'))) viteInputs[d.name] = htmlPath;
      else staticSlugs.push(d.name);
    }
  }
  return { viteInputs, staticSlugs };
}
function copyDirFiltered(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.DS_Store') continue;
    const from = path.join(src, entry.name); const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirFiltered(from, to);
    else if (entry.isFile()) fs.copyFileSync(from, to);
  }
}
function staticAppsPlugin(staticSlugs: string[]): Plugin {
  return {
    name: 'megahub-static-apps',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = (req.url || '').split('?')[0];
        const match = rawUrl.match(/^\/apps\/([^/]+)(\/.*)?$/);
        if (!match || !staticSlugs.includes(match[1])) return next();
        const appRoot = path.resolve(APPS_DIR, match[1]);
        const rel = !match[2] || match[2] === '/' ? 'index.html' : match[2].replace(/^\/+/, '');
        const resolved = path.resolve(appRoot, rel);
        if (resolved !== appRoot && !resolved.startsWith(appRoot + path.sep)) { res.statusCode = 403; res.end("Forbidden"); return; }
        const finalFile = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory() ? path.join(resolved, 'index.html') : resolved;
        if (!fs.existsSync(finalFile) || !fs.statSync(finalFile).isFile()) return next();
        res.setHeader('Content-Type', MIME_TYPES[path.extname(finalFile).toLowerCase()] || 'application/octet-stream');
        fs.createReadStream(finalFile).pipe(res);
      });
    },
    closeBundle() {
      const pubDl = path.join(ROOT, "public", "downloads");
      if (fs.existsSync(pubDl) && fs.existsSync(DIST_DIR)) copyDirFiltered(pubDl, path.join(DIST_DIR, "downloads"));
      if (!fs.existsSync(DIST_DIR)) return;
      for (const slug of staticSlugs) copyDirFiltered(path.join(APPS_DIR, slug), path.join(DIST_DIR, 'apps', slug));
    },
  };
}
const { viteInputs, staticSlugs } = getAppBuckets();
export default defineConfig({
  base: './',
  publicDir: 'public',
  plugins: [react(), staticAppsPlugin(staticSlugs)],
  server: { port: 5173, host: true },
  build: { target: 'es2020', sourcemap: false, rollupOptions: { input: viteInputs } },
});
