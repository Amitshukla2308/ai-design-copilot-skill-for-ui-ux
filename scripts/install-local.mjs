import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGINS_ROOT =
  process.env.DESIGN_COPILOT_INSTALL_DIR ||
  path.join(os.homedir(), '.gemini', 'config', 'plugins', 'design-copilot');

const ITEMS_TO_COPY = [
  'plugin.json',
  'mcp_config.json',
  'LICENSE',
  'README.md',
  'assets',
  'server/dist',
  'ui/dist',
  'skills',
];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

for (const rel of ['ui/dist/studio.html', 'server/dist/mcp-entry.mjs']) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    throw new Error(`Missing built artifact ${rel}. Run "npm run build:ui" before installing.`);
  }
}

fs.mkdirSync(PLUGINS_ROOT, { recursive: true });
for (const stale of [
  'THIRD_PARTY_NOTICES.md',
  'skills/design-copilot/references/grammars',
  'skills/design-copilot/references/data',
  'skills/design-copilot/references/topologies.md',
]) {
  const stalePath = path.join(PLUGINS_ROOT, stale);
  if (fs.existsSync(stalePath)) {
    fs.rmSync(stalePath, { recursive: true, force: true });
  }
}

for (const rel of ITEMS_TO_COPY) {
  copyRecursive(path.join(ROOT, rel), path.join(PLUGINS_ROOT, rel));
}

console.log(`Installed Design Copilot v2 plugin to ${PLUGINS_ROOT}`);

const lsAddr = process.env.ANTIGRAVITY_LS_ADDRESS;
const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN;
if (lsAddr && csrf) {
  try {
    const resp = await fetch(
      `http://${lsAddr}/exa.language_server_pb.LanguageServerService/RefreshMcpServers`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-codeium-csrf-token': csrf,
        },
        body: JSON.stringify({ serverName: 'design-copilot_design_copilot' }),
      }
    );
    console.log(`Refreshed Antigravity MCP server (HTTP ${resp.status}).`);
  } catch {
    console.log('Note: Antigravity MCP server will discover the updated plugin automatically.');
  }
}
