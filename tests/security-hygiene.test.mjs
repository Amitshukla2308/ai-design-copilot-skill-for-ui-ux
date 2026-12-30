import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const BANNED_EXTERNAL_NAMES = new RegExp(
  [
    '\\bfigma\\b',
    'refactoring\\s+ui',
    'emil\\s*kowalski',
    'emilkowal',
    'voltagent',
    'awesome-design-md',
    'getdesign\\.md',
    'impeccable\\.style',
    'pbakaus',
    'tyfarrago',
    'ui-ux-pro-max',
    'google-labs-code',
    'google\\s+labs',
    'shitui',
    'rareui',
    '@central-icons-react',
    'linear\\.app',
    '\\bstripe\\b',
    '\\bairbnb\\b',
    '\\braycast\\b',
    '\\bnotion\\b',
    '\\brunwayml\\b',
  ].join('|'),
  'i'
);

test('repo passes strict clean-room hygiene: zero external blog/brand mentions, zero PII, zero bidi, zero em-dashes', () => {
  const skillPath = path.join(ROOT, 'skills/design-copilot/SKILL.md');
  assert.ok(fs.existsSync(skillPath), 'skills/design-copilot/SKILL.md must exist');
  const skillLines = fs.readFileSync(skillPath, 'utf8').split(/\r?\n/);
  assert.ok(skillLines.length <= 145, `SKILL.md too long: ${skillLines.length} lines`);

  for (const ref of [
    'design-principles.md',
    'functional-blueprints.md',
    'craft-floor.md',
    'picker-harness.md',
  ]) {
    assert.ok(
      fs.existsSync(path.join(ROOT, 'skills/design-copilot/references', ref)),
      `missing reference ${ref}`
    );
  }

  assert.ok(fs.existsSync(path.join(ROOT, 'server/dist/mcp-entry.mjs')));
  assert.ok(fs.existsSync(path.join(ROOT, 'ui/dist/studio.html')));

  const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);

  for (const rel of tracked) {
    if (rel === 'package-lock.json' || rel.endsWith('.png') || rel.endsWith('.webp')) continue;
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const content = fs.readFileSync(full, 'utf8');

    assert.ok(!/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/.test(content), `bidi/zero-width char in ${rel}`);

    if (rel !== 'tests/security-hygiene.test.mjs') {
      assert.ok(
        !/[A-Za-z]:[\\/]Users[\\/][A-Za-z0-9._-]+|\/Users\/[A-Za-z0-9._-]+\//i.test(content),
        `hardcoded user home path leaked in ${rel}`
      );
      const hit = content.match(BANNED_EXTERNAL_NAMES);
      assert.equal(hit, null, `banned external source/brand mention "${hit?.[0]}" found in ${rel}`);
    }

    if (rel.endsWith('.md')) {
      assert.ok(!/[\u2013\u2014]/.test(content), `en/em dash found in ${rel}`);
    }
  }
});
