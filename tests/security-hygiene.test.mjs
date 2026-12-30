import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('SKILL.md, references, and zero-dep server bundle exist and pass zero-egress / zero-PII / no-em-dash scan', () => {
  const skillPath = path.join(ROOT, 'skills/design-copilot/SKILL.md');
  assert.ok(fs.existsSync(skillPath), 'skills/design-copilot/SKILL.md must exist');
  const skillLines = fs.readFileSync(skillPath, 'utf8').split(/\r?\n/);
  assert.ok(skillLines.length <= 145, `SKILL.md too long: ${skillLines.length} lines`);

  for (const ref of ['craft-floor.md', 'topologies.md', 'picker-harness.md']) {
    assert.ok(fs.existsSync(path.join(ROOT, 'skills/design-copilot/references', ref)), `missing ${ref}`);
  }

  assert.ok(fs.existsSync(path.join(ROOT, 'server/dist/mcp-entry.mjs')), 'zero-dep server bundle must exist');
  assert.ok(fs.existsSync(path.join(ROOT, 'ui/dist/studio.html')), 'single-file UI bundle must exist');

  const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);

  for (const rel of tracked) {
    if (rel.endsWith('.png') || rel.endsWith('.webp')) continue;
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const content = fs.readFileSync(full, 'utf8');
    assert.ok(!/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/.test(content), `bidi/zero-width char in ${rel}`);
    if (rel !== 'tests/security-hygiene.test.mjs') {
      assert.ok(
        !/[A-Za-z]:[\\/]Users[\\/][A-Za-z0-9._-]+|\/Users\/[A-Za-z0-9._-]+\//i.test(content),
        `hardcoded user home path leaked in ${rel}`
      );
    }
    if (!rel.startsWith('docs/') && rel !== 'tests/security-hygiene.test.mjs') {
      assert.ok(
        !/impeccable\.style\/api\/roll|ShitUI|RareUI|@central-icons-react|getdesign\.md License/i.test(content),
        `banned upstream ref in ${rel}`
      );
    }
    if (rel.endsWith('.md')) {
      assert.ok(!/[\u2013\u2014]/.test(content), `en/em dash found in ${rel}`);
    }
  }
});
