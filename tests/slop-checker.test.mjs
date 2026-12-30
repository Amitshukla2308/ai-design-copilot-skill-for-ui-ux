import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkSlop } from '../server/slop-checker.mjs';

test('checkSlop flags AI gradient tropes, ease-in entrances, raw hex leaks, lorem ipsum, and vetoed shadows', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-slop-'));
  fs.writeFileSync(path.join(tmp, 'tokens.css'), ':root { --dc-canvas: #ffffff; }\n');
  fs.writeFileSync(
    path.join(tmp, 'BadHero.tsx'),
    `export function BadHero() {
      return (
        <div className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 shadow-2xl transition-all ease-in duration-500">
          <p>Lorem ipsum dolor sit amet</p>
          <div className="card shadow-xl"><div className="card shadow-lg" style={{ color: '#ff00ff' }}>Nested</div></div>
        </div>
      );
    }\n`
  );

  const report = checkSlop({
    targetPath: tmp,
    hardVetoes: [{ id: 'no-drop-shadows', rule: 'No drop shadows on cards' }],
  });

  assert.equal(report.passed, false);
  const rules = new Set(report.findings.map((f) => f.ruleId));
  assert.ok(rules.has('ai-purple-gradient'));
  assert.ok(rules.has('ease-in-transition'));
  assert.ok(rules.has('nested-shadow-cards'));
  assert.ok(rules.has('hardcoded-color-bypass'));
  assert.ok(rules.has('lorem-ipsum-placeholder'));
  assert.ok(rules.has('veto-no-drop-shadows'));
});

test('checkSlop passes clean token-driven component', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-clean-'));
  fs.writeFileSync(path.join(tmp, 'tokens.css'), ':root { --dc-canvas: #ffffff; --dc-ink: #0d253d; }\n');
  fs.writeFileSync(
    path.join(tmp, 'CleanCard.tsx'),
    `export function CleanCard() {
      return (
        <section className="border border-[var(--dc-hairline)] bg-[var(--dc-surface-1)] transition-opacity duration-150 ease-out">
          <button className="focus-visible:outline focus-visible:outline-2">Inspect</button>
        </section>
      );
    }\n`
  );

  const report = checkSlop({ targetPath: tmp });
  assert.equal(report.passed, true);
  assert.equal(report.summary.p0, 0);
  assert.equal(report.summary.p1, 0);
});
