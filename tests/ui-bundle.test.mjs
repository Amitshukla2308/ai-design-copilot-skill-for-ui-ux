import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_HTML = path.join(ROOT, 'ui/dist/studio.html');

test('build-ui produces v2 Studio with Preset/Customise tabs across Wireframe/Nav, Typography, Color Theory, Brand & Story, and Section Prompts', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-ui.mjs')], { cwd: ROOT });
  assert.ok(fs.existsSync(DIST_HTML));

  const stat = fs.statSync(DIST_HTML);
  assert.ok(stat.size > 8000 && stat.size < 10 * 1024 * 1024);

  const html = fs.readFileSync(DIST_HTML, 'utf8');
  assert.ok(!/<script[^>]+src=["']https?:\/\//i.test(html), 'must not load external scripts');
  assert.ok(!/<link[^>]+href=["']https?:\/\//i.test(html), 'must not load external stylesheets');
  assert.match(html, /Preset/, 'includes Preset mode tab');
  assert.match(html, /Customise/, 'includes Customise mode tab');
  assert.match(html, /Typography/, 'includes Typography pillar');
  assert.match(html, /Color Theory/, 'includes Color Theory pillar');
  assert.match(html, /Brand & Story/, 'includes Brand & Story pillar');
  assert.match(html, /Prompt this section/i, 'includes per-section prompt input');
  assert.match(html, /Lock & Build/, 'includes Lock & Build button');
});
