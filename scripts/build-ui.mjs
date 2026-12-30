import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UI_ENTRY = path.join(ROOT, 'ui/src/main.ts');
const CSS_PATH = path.join(ROOT, 'ui/src/styles.css');
const UI_OUT_DIR = path.join(ROOT, 'ui/dist');
const UI_OUT_HTML = path.join(UI_OUT_DIR, 'studio.html');

const SERVER_ENTRY = path.join(ROOT, 'server/index.mjs');
const SERVER_OUT_DIR = path.join(ROOT, 'server/dist');
const SERVER_OUT_MJS = path.join(SERVER_OUT_DIR, 'mcp-entry.mjs');

const uiBundle = await esbuild.build({
  entryPoints: [UI_ENTRY],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2022'],
  minify: true,
});

const jsCode = uiBundle.outputFiles[0].text;
const cssCode = fs.readFileSync(CSS_PATH, 'utf8');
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

fs.mkdirSync(UI_OUT_DIR, { recursive: true });
fs.writeFileSync(UI_OUT_HTML, html, 'utf8');
console.log(`Built single-file MCP App UI (${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB) -> ${UI_OUT_HTML}`);

fs.mkdirSync(SERVER_OUT_DIR, { recursive: true });
await esbuild.build({
  entryPoints: [SERVER_ENTRY],
  bundle: true,
  outfile: SERVER_OUT_MJS,
  format: 'esm',
  platform: 'node',
  target: ['node20'],
  external: ['playwright'],
  banner: {
    js: "import { createRequire as __dcCreateRequire } from 'node:module'; const require = __dcCreateRequire(import.meta.url);",
  },
});
const serverSize = (fs.statSync(SERVER_OUT_MJS).size / 1024).toFixed(1);
console.log(`Built zero-dependency MCP server entry (${serverSize} KiB) -> ${SERVER_OUT_MJS}`);
