import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function findPluginRoot(startDir) {
  let cur = startDir;
  for (let i = 0; i < 4; i++) {
    if (fs.existsSync(path.join(cur, 'plugin.json'))) return cur;
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return path.resolve(startDir, '..');
}

const ROOT = findPluginRoot(path.dirname(fileURLToPath(import.meta.url)));
const DEFAULT_GRAMMARS_DIR = path.join(ROOT, 'skills/design-copilot/references/grammars');
const DEFAULT_DATA_DIR = path.join(ROOT, 'skills/design-copilot/references/data');

function parseSimpleCsv(csvText) {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const headers = splitCsvRow(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = splitCsvRow(line);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
}

function splitCsvRow(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

export async function loadGrammars({ grammarsDir = DEFAULT_GRAMMARS_DIR, customGrammarsDir } = {}) {
  const dirs = [grammarsDir];
  if (customGrammarsDir && fs.existsSync(customGrammarsDir)) {
    dirs.push(customGrammarsDir);
  }
  const byId = new Map();
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
    for (const file of files) {
      const parsed = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      if (parsed && parsed.id) {
        byId.set(parsed.id, parsed);
      }
    }
  }
  return Array.from(byId.values());
}

export function loadTypographyPairings(csvPath = path.join(DEFAULT_DATA_DIR, 'typography.csv')) {
  if (!fs.existsSync(csvPath)) return [];
  return parseSimpleCsv(fs.readFileSync(csvPath, 'utf8'));
}

export function loadPalettes(csvPath = path.join(DEFAULT_DATA_DIR, 'palettes.csv')) {
  if (!fs.existsSync(csvPath)) return [];
  return parseSimpleCsv(fs.readFileSync(csvPath, 'utf8'));
}

export function loadProductMappings(csvPath = path.join(DEFAULT_DATA_DIR, 'products.csv')) {
  if (!fs.existsSync(csvPath)) return [];
  return parseSimpleCsv(fs.readFileSync(csvPath, 'utf8')).map((row) => ({
    ...row,
    primaryGrammars: row.primaryGrammars ? row.primaryGrammars.split('|') : [],
    recommendedTopologies: row.recommendedTopologies ? row.recommendedTopologies.split('|') : [],
    signatureHookIdeas: row.signatureHookIdeas ? row.signatureHookIdeas.split('|') : [],
  }));
}
