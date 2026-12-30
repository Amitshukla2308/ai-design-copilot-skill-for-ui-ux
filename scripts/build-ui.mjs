import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = path.join(ROOT, 'ui/src/main.ts');
const CSS_PATH = path.join(ROOT, 'ui/src/styles.css');
const OUT_DIR = path.join(ROOT, 'ui/dist');
const OUT_HTML = path.join(OUT_DIR, 'studio.html');

const bundle = await esbuild.build({
  entryPoints: [ENTRY],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2022'],
  minify: true,
});

const jsCode = bundle.outputFiles[0].text;
const cssCode = fs.readFileSync(CSS_PATH, 'utf8');

// Escape closing script tags inside bundled JS so inline <script> cannot terminate early.
const safeJs = jsCode.replace(/<\/script>/gi, '<\\/script>');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Design Copilot Studio</title>
  <style>${cssCode}</style>
</head>
<body>
  <div id="app"></div>
  <script>${safeJs}</script>
</body>
</html>
`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_HTML, html, 'utf8');
console.log(`Built single-file MCP App UI (${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB) -> ${OUT_HTML}`);
