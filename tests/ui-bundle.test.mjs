import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_HTML = path.join(ROOT, 'ui/dist/studio.html');

test('build-ui produces a single self-contained HTML bundle under 10 MiB with zero external CDN URLs', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-ui.mjs')], { cwd: ROOT });
  assert.ok(fs.existsSync(DIST_HTML));

  const stat = fs.statSync(DIST_HTML);
  assert.ok(stat.size > 5000 && stat.size < 10 * 1024 * 1024);

  const html = fs.readFileSync(DIST_HTML, 'utf8');
  assert.ok(!/<script[^>]+src=["']https?:\/\//i.test(html), 'must not load external scripts');
  assert.ok(!/<link[^>]+href=["']https?:\/\//i.test(html), 'must not load external stylesheets');
  assert.match(html, /proto-picker/, 'includes floating dark-glass variant picker chrome');
  assert.match(html, /Breathing Room/, 'includes plain-English macro dials');
  assert.match(html, /Lock & Build/, 'includes Stage 3 lock action');
});
