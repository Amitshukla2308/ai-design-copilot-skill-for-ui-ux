import fs from 'node:fs';
import path from 'node:path';

const UI_EXTENSIONS = new Set(['.tsx', '.jsx', '.html', '.vue', '.svelte', '.css']);
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage', 'prototypes']);

function collectUiFiles(targetPath) {
  if (!fs.existsSync(targetPath)) return [];
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    return UI_EXTENSIONS.has(path.extname(targetPath).toLowerCase()) ? [targetPath] : [];
  }
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) {
          walk(path.join(dir, entry.name));
        }
      } else if (UI_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        results.push(path.join(dir, entry.name));
      }
    }
  }
  walk(targetPath);
  return results;
}

function hasTokensCssNearby(targetPath, designMdPath) {
  const baseDir = fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()
    ? targetPath
    : path.dirname(targetPath);
  if (fs.existsSync(path.join(baseDir, 'tokens.css'))) return true;
  if (designMdPath && fs.existsSync(path.join(path.dirname(designMdPath), 'tokens.css'))) return true;
  return false;
}

export function checkSlop({ targetPath, designMdPath, hardVetoes = [] } = {}) {
  const files = collectUiFiles(targetPath);
  const hasTokens = hasTokensCssNearby(targetPath, designMdPath);
  const designMdText =
    designMdPath && fs.existsSync(designMdPath) ? fs.readFileSync(designMdPath, 'utf8') : '';

  const vetoIds = new Set(
    (hardVetoes || []).map((v) => (typeof v === 'string' ? v : v.id)).filter(Boolean)
  );
  if (/No drop shadows/i.test(designMdText)) vetoIds.add('no-drop-shadows');
  if (/No oversized rounded/i.test(designMdText)) vetoIds.add('no-large-radii');

  const findings = [];
  const seenFontFamilies = new Set();

  for (const filePath of files) {
    const baseName = path.basename(filePath).toLowerCase();
    const isTokenFile = baseName === 'tokens.css' || baseName.endsWith('.tokens.css');
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      const lineNo = idx + 1;

      if (/\blorem\s+ipsum\b|\bdolor\s+sit\s+amet\b/i.test(line)) {
        findings.push({
          ruleId: 'lorem-ipsum-placeholder',
          severity: 'P0',
          file: filePath,
          line: lineNo,
          message: 'Placeholder Lorem Ipsum text detected; use real domain content.',
        });
      }

      if (!isTokenFile && !/^\s*(\/\/|\/\*|\*)/.test(line)) {
        if (
          /\b(empowering|seamlessly|seamless\s+digital|elevate\s+your|unleash\s+the|revolutionize|next-gen|next-generation|cutting-edge|delve\s+into|rich\s+tapestry|stands\s+as\s+a\s+testament)\b/i.test(
            line
          )
        ) {
          findings.push({
            ruleId: 'ai-copy-buzzwords',
            severity: 'P1',
            file: filePath,
            line: lineNo,
            message: 'AI marketing buzzwords detected; rewrite with concrete domain facts and plain human verbs.',
          });
        }

        if (/>[\s]*(Click\s+Here|Learn\s+More|Submit)[\s]*<\//i.test(line)) {
          findings.push({
            ruleId: 'vague-cta-label',
            severity: 'P1',
            file: filePath,
            line: lineNo,
            message: 'Vague button/link label detected; name the concrete action (e.g. "Save changes", "Book Tuesday slot").',
          });
        }

        if (/>[\s]*(0[1-9]|SYS\.0\d)\s*\/\/\s*[A-Z]/.test(line)) {
          findings.push({
            ruleId: 'robotic-slash-kicker',
            severity: 'P2',
            file: filePath,
            line: lineNo,
            message: 'Robotic "01 //" slash-kicker detected; use plain sentence-case labels instead.',
          });
        }
      }

      if (
        /from-(purple|violet|indigo|fuchsia)-\d+.*to-(blue|cyan|pink|purple|indigo)-\d+/i.test(line) ||
        /linear-gradient\([^)]*(#8b5cf6|#7c3aed|#6366f1|purple|violet)[^)]*(#3b82f6|#06b6d4|blue|cyan)/i.test(line)
      ) {
        findings.push({
          ruleId: 'ai-purple-gradient',
          severity: 'P1',
          file: filePath,
          line: lineNo,
          message: 'Generic purple-to-blue AI gradient detected; use semantic surface and accent tokens.',
        });
      }

      if (/\bease-in\b(?!-out)/.test(line)) {
        findings.push({
          ruleId: 'ease-in-transition',
          severity: 'P1',
          file: filePath,
          line: lineNo,
          message: 'Interactive UI transitions should use ease-out (not ease-in) so entrances feel responsive.',
        });
      }

      if (/\btransition-all\b.*\bduration-(500|700|1000)\b/.test(line)) {
        findings.push({
          ruleId: 'slow-ui-transition',
          severity: 'P2',
          file: filePath,
          line: lineNo,
          message: 'transition-all with >=500ms duration feels sluggish; animate transform/opacity under 250ms.',
        });
      }

      const shadowMatches = line.match(/\bshadow-(md|lg|xl|2xl)\b/g);
      const cssBoxShadowMatch = line.match(/box-shadow:\s*([^;\}]+)/i);
      const hasRealCssShadow =
        cssBoxShadowMatch &&
        !/^\s*(none|0(\s+0){2,3}\b|inset\b|var\(--dc-shadow)/i.test(cssBoxShadowMatch[1].trim());

      if (shadowMatches) {
        if (shadowMatches.length >= 2 || /\bshadow-2xl\b/.test(line)) {
          findings.push({
            ruleId: 'nested-shadow-cards',
            severity: 'P1',
            file: filePath,
            line: lineNo,
            message: 'Stacked or excessive heavy drop-shadow utilities detected; flatten hierarchy with hairlines or spacing.',
          });
        }
      }
      if ((shadowMatches || hasRealCssShadow) && !isTokenFile && vetoIds.has('no-drop-shadows')) {
        findings.push({
          ruleId: 'veto-no-drop-shadows',
          severity: 'P1',
          file: filePath,
          line: lineNo,
          message: 'Violates active hard veto (no-drop-shadows): replace drop shadow with 1px hairline border.',
        });
      }

      if (
        vetoIds.has('no-large-radii') &&
        (/\brounded-(2xl|3xl)\b/.test(line) || /border-radius:\s*(1[4-9]|[2-9]\d)px/i.test(line))
      ) {
        findings.push({
          ruleId: 'veto-no-large-radii',
          severity: 'P1',
          file: filePath,
          line: lineNo,
          message: 'Violates active hard veto (no-large-radii): keep card radii <= 8px.',
        });
      }

      if (hasTokens && !isTokenFile) {
        const hexMatch = line.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/);
        if (hexMatch && !/^\s*(\/\/|\/\*|\*)/.test(line)) {
          findings.push({
            ruleId: 'hardcoded-color-bypass',
            severity: 'P1',
            file: filePath,
            line: lineNo,
            message: `Hardcoded color ${hexMatch[0]} bypasses tokens.css; reference var(--dc-*) instead.`,
          });
        }
      }

      const fontFamMatch = line.match(/font-family:\s*([^;\}]+)/i);
      if (fontFamMatch && !isTokenFile) {
        const normalized = fontFamMatch[1].trim().toLowerCase();
        if (!normalized.includes('mono') && !normalized.includes('var(')) {
          seenFontFamilies.add(normalized);
        }
      }
    });
  }

  if (seenFontFamilies.size > 2) {
    findings.push({
      ruleId: 'excessive-font-families',
      severity: 'P1',
      file: files[0] || targetPath,
      line: 1,
      message: `Found ${seenFontFamilies.size} non-monospace font-family stacks; cap typography at 2 families.`,
    });
  }

  const summary = {
    p0: findings.filter((f) => f.severity === 'P0').length,
    p1: findings.filter((f) => f.severity === 'P1').length,
    p2: findings.filter((f) => f.severity === 'P2').length,
  };

  return {
    passed: summary.p0 === 0 && summary.p1 === 0,
    scannedFiles: files.length,
    summary,
    findings,
  };
}
