import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';

import { COLOR_PRESETS, HARMONY_RULES, NEUTRAL_TINTS, computeColorSystem } from './color-theory.mjs';
import {
  TYPOGRAPHY_PRESETS,
  DISPLAY_FONTS,
  BODY_FONTS,
  MONO_FONTS,
  SCALE_RATIOS,
} from './typography.mjs';
import {
  NAVIGATION_PRESETS,
  GRID_PRESETS,
  BRAND_STORY_PRESETS,
  SECTION_CATALOG,
  synthesizeThreeOptionsFromBrief,
  mutateOptionBlueprint,
  applyOfflinePromptIntent,
  computeOptionCssVars,
  renderBlueprintHtml,
} from './blueprints.mjs';
import { exportOptionDesignArtifacts } from './exporter.mjs';
import {
  loadLedger,
  computeTasteDelta,
  recordLockOutcome,
  confirmVeto,
  removeVeto,
} from './ledger.mjs';
import { checkSlop } from './slop-checker.mjs';
import { learnFromUrl } from './url-learner.mjs';
import { startBridgeServer } from './bridge.mjs';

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

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PLUGIN_ROOT = findPluginRoot(THIS_DIR);
export const APP_URI = 'ui://design-copilot/studio.html';

function detectRepoMode(repoPath) {
  if (!repoPath || !fs.existsSync(repoPath)) {
    return { mode: 'greenfield', detectedFiles: [] };
  }
  const candidates = ['DESIGN.md', 'tokens.css', 'app/globals.css', 'src/index.css'];
  const detectedFiles = candidates.filter((rel) => fs.existsSync(path.join(repoPath, rel)));
  const hasExplicitLock = detectedFiles.includes('DESIGN.md') || detectedFiles.includes('tokens.css');
  return {
    mode: hasExplicitLock ? 'existing-repo' : 'greenfield',
    detectedFiles,
  };
}

async function tryOptionalLocalLlmSection({ prompt, section, brief }) {
  const baseUrl = process.env.DESIGN_COPILOT_LLM_URL;
  if (!baseUrl) return null;
  try {
    const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.DESIGN_COPILOT_LLM_KEY) {
      headers.Authorization = `Bearer ${process.env.DESIGN_COPILOT_LLM_KEY}`;
    }
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: process.env.DESIGN_COPILOT_LLM_MODEL || 'default',
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content:
              'Output ONLY clean self-contained HTML fragment using CSS variables var(--dc-canvas), var(--dc-surface-1), var(--dc-surface-2), var(--dc-ink), var(--dc-ink-secondary), var(--dc-ink-muted), var(--dc-accent), var(--dc-accent-fg), var(--dc-hairline), var(--dc-radius-md), var(--dc-space-4), and classes dc-display, dc-prose, dc-mono, dc-surface, dc-btn-primary, dc-btn-ghost. No markdown fences.',
          },
          {
            role: 'user',
            content: `Product brief: ${brief}\nSection (${section.kind} - ${section.label}): ${prompt}`,
          },
        ],
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const html = data?.choices?.[0]?.message?.content?.trim();
    if (!html) return null;
    return html.replace(/^```html?\s*/i, '').replace(/```$/i, '').trim();
  } catch {
    return null;
  }
}

export async function createStudioRuntime({
  dataDir = process.env.DESIGN_COPILOT_DATA_DIR || path.join(os.homedir(), '.design-copilot'),
  pluginRoot = DEFAULT_PLUGIN_ROOT,
} = {}) {
  fs.mkdirSync(dataDir, { recursive: true });
  const sessionsDir = path.join(dataDir, 'sessions');
  fs.mkdirSync(sessionsDir, { recursive: true });

  let bridge = null;
  let latestSessionId = null;

  const latestPtrPath = path.join(dataDir, 'latest-session.json');
  if (fs.existsSync(latestPtrPath)) {
    try {
      latestSessionId = JSON.parse(fs.readFileSync(latestPtrPath, 'utf8')).sessionId || null;
    } catch {}
  }

  function readSession(sessionId) {
    const id = sessionId || latestSessionId;
    if (!id) return null;
    const p = path.join(sessionsDir, `${id}.json`);
    if (!fs.existsSync(p)) return null;
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  }

  function writeSession(session) {
    const p = path.join(sessionsDir, `${session.sessionId}.json`);
    fs.writeFileSync(p, JSON.stringify(session, null, 2) + '\n', 'utf8');
    latestSessionId = session.sessionId;
    fs.writeFileSync(latestPtrPath, JSON.stringify({ sessionId: session.sessionId }) + '\n', 'utf8');
  }

  function activeOpt(session, optionId) {
    return (
      session.options.find((o) => o.id === (optionId || session.selectedOptionId)) ||
      session.options[0]
    );
  }

  function buildCatalogs() {
    return {
      navigationPresets: NAVIGATION_PRESETS,
      gridPresets: GRID_PRESETS,
      typographyPresets: TYPOGRAPHY_PRESETS,
      displayFonts: DISPLAY_FONTS,
      bodyFonts: BODY_FONTS,
      monoFonts: MONO_FONTS,
      scaleRatios: SCALE_RATIOS,
      colorPresets: COLOR_PRESETS.map((cp) => {
        const { palette, contrast } = computeColorSystem(cp);
        return {
          ...cp,
          swatches: [palette.canvas, palette.surface1, palette.accent, palette.accentSecondary],
          contrastGrade: contrast.grade,
        };
      }),
      harmonyRules: HARMONY_RULES,
      neutralTints: Object.keys(NEUTRAL_TINTS),
      brandStoryPresets: BRAND_STORY_PRESETS,
      sectionCatalog: SECTION_CATALOG,
    };
  }

  function buildBroadcastPayload(session, source = 'ui') {
    const opt = activeOpt(session);
    const { cssVars, colorSys, typoSys } = computeOptionCssVars(opt);
    return {
      type: 'state',
      source,
      sessionId: session.sessionId,
      selectedOptionId: opt.id,
      activePageId: opt.page.pageId,
      cssVars,
      contrast: colorSys.contrast,
      scalePx: typoSys.scalePx,
    };
  }

  const runtime = {
    dataDir,
    pluginRoot,

    getBridgeInfo() {
      return bridge
        ? {
            port: bridge.port,
            key: bridge.key,
            previewUrl: bridge.previewUrl,
            sseUrl: bridge.sseUrl,
          }
        : null;
    },

    async getCurrentBroadcastPayload() {
      let session = readSession();
      if (!session) {
        await runtime.openStudio({});
        session = readSession();
      }
      return buildBroadcastPayload(session);
    },

    async getTasteProfile({ projectType = 'general', repoPath } = {}) {
      const ledger = loadLedger(dataDir);
      const repoInfo = detectRepoMode(repoPath);
      const domainBucket = ledger.contextualAffinities?.[projectType] || {};

      const structuredContent = {
        projectType,
        mode: repoInfo.mode,
        detectedFiles: repoInfo.detectedFiles,
        learnedAffinities: domainBucket,
        hardVetoes: ledger.hardVetoes,
        availableNavigationStyles: NAVIGATION_PRESETS.map((n) => n.id),
        availableHarmonies: HARMONY_RULES.map((h) => h.id),
      };

      return {
        content: [
          {
            type: 'text',
            text: `Design Copilot profile (${repoInfo.mode}) for ${projectType}: ${ledger.hardVetoes.length} global hard vetoes active.`,
          },
        ],
        structuredContent,
      };
    },

    async openStudio({
      sessionId,
      brief,
      title,
      projectType = 'general',
      repoPath,
      mode,
      pageRoute = '/',
      options,
    } = {}) {
      const reopenId = sessionId || latestSessionId;
      if (!brief && !title && !options && reopenId) {
        const existing = readSession(reopenId);
        if (existing && Array.isArray(existing.options) && existing.options[0]?.system) {
          const info = runtime.getBridgeInfo();
          return {
            content: [{ type: 'text', text: `Reopened Design Copilot v2 session ${existing.sessionId}.` }],
            structuredContent: {
              sessionId: existing.sessionId,
              title: existing.title,
              brief: existing.brief,
              mode: existing.mode,
              previewUrl: info?.previewUrl,
              sseUrl: info?.sseUrl,
              options: existing.options.map(({ html, ...meta }) => meta),
            },
          };
        }
      }

      const effectiveBrief = brief || title || 'Interactive Product Experience';
      const repoInfo = detectRepoMode(repoPath);
      const effectiveMode = mode || repoInfo.mode;
      const ledger = loadLedger(dataDir);

      const resolvedOptions =
        Array.isArray(options) && options.length > 0 && options[0].system
          ? options.map((o) => ({ ...o, html: o.html || renderBlueprintHtml(o) }))
          : synthesizeThreeOptionsFromBrief({
              brief: effectiveBrief,
              projectType,
              pageRoute,
              pageTitle: title,
              ledger,
            });

      const sid = sessionId || `dc-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const session = {
        version: 2,
        sessionId: sid,
        createdAt: new Date().toISOString(),
        title: title || effectiveBrief.slice(0, 56),
        brief: effectiveBrief,
        projectType: resolvedOptions[0]?.projectType || projectType,
        repoPath: repoPath || null,
        mode: effectiveMode,
        options: resolvedOptions,
        selectedOptionId: resolvedOptions[0].id,
        initialSnapshot: resolvedOptions[0].initialSnapshot || {
          colorPresetId: resolvedOptions[0].system.color.presetId,
          navStyle: resolvedOptions[0].system.navigation.style,
          cornerRadiusPx: resolvedOptions[0].system.brandStory.cornerRadiusPx,
          surfaceMaterial: resolvedOptions[0].system.brandStory.surfaceMaterial,
          accentWeightPct: resolvedOptions[0].system.color.accentWeightPct,
          spacingRhythm: resolvedOptions[0].page.grid.spacingRhythm,
        },
        locked: false,
      };

      writeSession(session);
      if (bridge) {
        bridge.broadcast(buildBroadcastPayload(session, 'agent'));
      }

      const info = runtime.getBridgeInfo();
      return {
        content: [
          {
            type: 'text',
            text: `Design Copilot v2 Studio opened (${sid}) for "${effectiveBrief}" with 3 distinct wireframe, navigation, typography, and color-harmony directions. Studio URL: ${info?.previewUrl || 'side pane'}. Let the user explore Preset vs Customise tabs or prompt individual sections before locking.`,
          },
        ],
        structuredContent: {
          sessionId: sid,
          title: session.title,
          brief: session.brief,
          mode: session.mode,
          projectType: session.projectType,
          previewUrl: info?.previewUrl,
          sseUrl: info?.sseUrl,
          options: resolvedOptions.map(({ html, ...meta }) => meta),
        },
      };
    },

    async appGetSession({ sessionId } = {}) {
      let session = readSession(sessionId);
      if (!session || !session.options?.[0]?.system) {
        await runtime.openStudio({});
        session = readSession();
      }
      const ledger = loadLedger(dataDir);
      const opt = activeOpt(session);
      const { cssVars, colorSys, typoSys } = computeOptionCssVars(opt);
      const info = runtime.getBridgeInfo();

      return {
        content: [{ type: 'text', text: `Loaded v2 session ${session.sessionId}` }],
        structuredContent: {
          session,
          catalogs: buildCatalogs(),
          hardVetoes: ledger.hardVetoes,
          cssVars,
          contrast: colorSys.contrast,
          scalePx: typoSys.scalePx,
          previewUrl: info?.previewUrl,
          sseUrl: info?.sseUrl,
        },
      };
    },

    async appMutateBlueprint({ sessionId, optionId, action, payload = {} } = {}) {
      const session = readSession(sessionId);
      if (!session) throw new Error(`Session not found: ${sessionId}`);
      let addedSectionId = null;

      if (action === 'select-option') {
        session.selectedOptionId = payload?.optionId || optionId || session.selectedOptionId;
      } else if (action === 'toggle-wireframe') {
        const currentOpt = activeOpt(session, optionId);
        const nextWf =
          typeof payload.showWireframeOverlay === 'boolean'
            ? payload.showWireframeOverlay
            : !currentOpt.page?.grid?.showWireframeOverlay;
        session.options = session.options.map((o) => {
          const copy = JSON.parse(JSON.stringify(o));
          copy.page.grid.showWireframeOverlay = nextWf;
          copy.pages = (copy.pages || [copy.page]).map((pg) => ({
            ...pg,
            grid: { ...pg.grid, showWireframeOverlay: nextWf },
          }));
          copy.html = renderBlueprintHtml(copy);
          return copy;
        });
      } else {
        const targetId = optionId || session.selectedOptionId;
        const idx = session.options.findIndex((o) => o.id === targetId);
        if (idx >= 0) {
          const mutated = mutateOptionBlueprint(session.options[idx], action, payload);
          addedSectionId = mutated.lastAddedSectionId || null;
          delete mutated.lastAddedSectionId;
          session.options[idx] = mutated;
          session.selectedOptionId = session.options[idx].id;
        }
      }

      writeSession(session);
      const broadcastPayload = buildBroadcastPayload(session, 'ui');
      if (bridge) bridge.broadcast(broadcastPayload);

      const opt = activeOpt(session);
      const { cssVars, colorSys, typoSys } = computeOptionCssVars(opt);
      return {
        content: [{ type: 'text', text: `Applied ${action} on ${session.sessionId}` }],
        structuredContent: {
          session,
          addedSectionId,
          cssVars,
          contrast: colorSys.contrast,
          scalePx: typoSys.scalePx,
        },
      };
    },

    async appSubmitPrompt({
      sessionId,
      optionId,
      scope = 'section',
      sectionId,
      prompt = '',
    } = {}) {
      const session = readSession(sessionId);
      if (!session) throw new Error(`Session not found: ${sessionId}`);
      const cleanPrompt = String(prompt || '').trim();
      if (!cleanPrompt) throw new Error('Prompt cannot be empty');

      if (scope === 'raw-brief') {
        const ledger = loadLedger(dataDir);
        session.brief = cleanPrompt;
        session.title = cleanPrompt.slice(0, 56);
        session.options = synthesizeThreeOptionsFromBrief({
          brief: cleanPrompt,
          projectType: 'general',
          ledger,
        });
        session.projectType = session.options[0]?.projectType || 'general';
        session.selectedOptionId = session.options[0].id;
        session.initialSnapshot = session.options[0].initialSnapshot || session.initialSnapshot;
        session.locked = false;
        writeSession(session);
        if (bridge) bridge.broadcast(buildBroadcastPayload(session, 'ui'));

        const agentPrompt = `Regenerate Design Copilot Studio session "${session.sessionId}" for raw brief: "${cleanPrompt}". Compose 3 bespoke, artistic wireframe and navigation options via open_studio.`;
        const opt = activeOpt(session);
        const { cssVars, colorSys } = computeOptionCssVars(opt);
        return {
          content: [{ type: 'text', text: agentPrompt }],
          structuredContent: {
            session,
            cssVars,
            contrast: colorSys.contrast,
            agentPrompt,
            handledByLocalLlm: false,
          },
        };
      }

      const idx = session.options.findIndex((o) => o.id === (optionId || session.selectedOptionId));
      const targetOpt = session.options[idx >= 0 ? idx : 0];
      const sec = targetOpt.page.sections.find((s) => s.id === sectionId) || targetOpt.page.sections[0];

      let updatedOpt = applyOfflinePromptIntent({
        option: targetOpt,
        sectionId: sec?.id,
        prompt: cleanPrompt,
      });

      let handledByLocalLlm = false;
      if (sec) {
        const llmHtml = await tryOptionalLocalLlmSection({
          prompt: cleanPrompt,
          section: sec,
          brief: session.brief,
        });
        if (llmHtml) {
          updatedOpt = mutateOptionBlueprint(updatedOpt, 'update-section-content', {
            sectionId: sec.id,
            customHtml: llmHtml,
          });
          handledByLocalLlm = true;
        }
      }

      session.options[idx >= 0 ? idx : 0] = updatedOpt;
      writeSession(session);
      if (bridge) bridge.broadcast(buildBroadcastPayload(session));

      const agentPrompt = `In Design Copilot session "${session.sessionId}" (option "${updatedOpt.id}"), reshape section "${sec?.id}" (${sec?.label}, kind: ${sec?.kind}) per prompt: "${cleanPrompt}". Call update_studio_section with creative, accessible HTML using var(--dc-*) tokens while keeping all other sections untouched.`;

      const { cssVars, colorSys } = computeOptionCssVars(updatedOpt);
      return {
        content: [{ type: 'text', text: agentPrompt }],
        structuredContent: {
          session,
          cssVars,
          contrast: colorSys.contrast,
          agentPrompt,
          handledByLocalLlm,
        },
      };
    },

    async updateStudioSection({
      sessionId,
      optionId,
      sectionId,
      customHtml,
      label,
      props,
      navStyle,
    } = {}) {
      const session = readSession(sessionId);
      if (!session) throw new Error(`Session not found: ${sessionId}`);
      const idx = session.options.findIndex((o) => o.id === (optionId || session.selectedOptionId));
      const i = idx >= 0 ? idx : 0;

      if (navStyle) {
        session.options[i] = mutateOptionBlueprint(session.options[i], 'set-navigation', {
          presetId: navStyle,
          style: navStyle,
        });
      }
      session.options[i] = mutateOptionBlueprint(session.options[i], 'update-section-content', {
        sectionId,
        customHtml,
        label,
        props,
      });

      writeSession(session);
      const broadcastPayload = buildBroadcastPayload(session, 'agent');
      if (bridge) bridge.broadcast(broadcastPayload);

      return {
        content: [{ type: 'text', text: `Updated section ${sectionId} in ${session.sessionId}.` }],
        structuredContent: {
          sessionId: session.sessionId,
          optionId: session.options[i].id,
          sectionId,
        },
      };
    },

    async appLockDesign({ sessionId } = {}) {
      const session = readSession(sessionId);
      if (!session) throw new Error(`Session not found: ${sessionId}`);
      const selectedOpt = activeOpt(session);
      const ledgerBefore = loadLedger(dataDir);
      const targetDir =
        session.repoPath || path.join(dataDir, 'exports', session.sessionId);

      const exported = exportOptionDesignArtifacts({
        targetDir,
        option: selectedOpt,
        hardVetoes: ledgerBefore.hardVetoes,
      });

      const snap = selectedOpt.initialSnapshot || session.initialSnapshot || {};
      const startSurface =
        snap.surfaceMaterial === 'ambient-depth'
          ? 'soft-shadows'
          : snap.surfaceMaterial === 'hairline-ink'
            ? 'flat-hairlines'
            : 'subtle-contrast';
      const finalSurface =
        selectedOpt.system.brandStory.surfaceMaterial === 'hairline-ink'
          ? 'flat-hairlines'
          : selectedOpt.system.brandStory.surfaceMaterial === 'ambient-depth'
            ? 'soft-shadows'
            : 'subtle-contrast';
      const startCorner =
        (snap.cornerRadiusPx ?? 14) >= 14
          ? 'soft'
          : (snap.cornerRadiusPx ?? 6) <= 4
            ? 'sharp'
            : 'crisp';
      const finalCorner =
        selectedOpt.system.brandStory.cornerRadiusPx <= 4
          ? 'sharp'
          : selectedOpt.system.brandStory.cornerRadiusPx >= 14
            ? 'soft'
            : 'crisp';
      const startAccent =
        (snap.accentWeightPct ?? 10) <= 8
          ? 'strict-signal'
          : (snap.accentWeightPct ?? 10) >= 14
            ? 'expressive'
            : 'balanced';
      const finalAccent =
        selectedOpt.system.color.accentWeightPct <= 8
          ? 'strict-signal'
          : selectedOpt.system.color.accentWeightPct >= 14
            ? 'expressive'
            : 'balanced';
      const startBreathing =
        snap.spacingRhythm === 'compact'
          ? 'dense'
          : snap.spacingRhythm === 'airy' || snap.spacingRhythm === 'gallery'
            ? 'airy'
            : 'balanced';
      const finalBreathing =
        selectedOpt.page.grid.spacingRhythm === 'compact'
          ? 'dense'
          : selectedOpt.page.grid.spacingRhythm === 'airy' ||
              selectedOpt.page.grid.spacingRhythm === 'gallery'
            ? 'airy'
            : 'balanced';

      const delta = computeTasteDelta({
        sessionId: session.sessionId,
        projectType: session.projectType,
        initialGrammar: {
          id: snap.colorPresetId || 'initial',
          dialsDefault: {
            surfaceDepth: startSurface,
            cornerFeel: startCorner,
            accentRestraint: startAccent,
            breathingRoom: startBreathing,
          },
        },
        finalGrammarId: `${selectedOpt.system.color.harmonyRule}:${selectedOpt.system.navigation.style}`,
        finalDials: {
          surfaceDepth: finalSurface,
          cornerFeel: finalCorner,
          accentRestraint: finalAccent,
          breathingRoom: finalBreathing,
        },
        selectedTopology: `${selectedOpt.page.grid.pattern}+${selectedOpt.system.navigation.style}`,
        rejectedGrammars: session.options
          .filter((o) => o.id !== selectedOpt.id)
          .map((o) => `${o.system.color.harmonyRule}:${o.system.navigation.style}`),
      });

      const { ledger, pendingVetoCandidate } = recordLockOutcome({ dataDir, delta });
      session.locked = true;
      session.lockedAt = new Date().toISOString();
      writeSession(session);

      const chatInstruction = `Locked Design Copilot methodology for "${session.brief}": Direction "${selectedOpt.label}" (Navigation: ${selectedOpt.system.navigation.style}, Grid: ${selectedOpt.page.grid.pattern}, Typography: ${selectedOpt.system.typography.name}, Color Harmony: ${selectedOpt.system.color.harmonyRule}, Artistic Latitude: ${selectedOpt.system.brandStory.artisticLatitude}). Exported DESIGN.md to ${exported.designMdPath} and tokens.css to ${exported.tokensCssPath}. Build the locked page sections AND autonomously art-direct any companion pages in the site architecture with distinct page-appropriate compositions following DESIGN.md, then run check_slop.`;

      return {
        content: [{ type: 'text', text: chatInstruction }],
        structuredContent: {
          locked: true,
          sessionId: session.sessionId,
          designMdPath: exported.designMdPath,
          tokensCssPath: exported.tokensCssPath,
          contrast: exported.contrast,
          pendingVetoCandidate,
          hardVetoes: ledger.hardVetoes,
          chatInstruction,
        },
      };
    },

    async appConfirmVeto({ ruleId, accept } = {}) {
      const ledger = confirmVeto({ dataDir, ruleId, accept: Boolean(accept) });
      return {
        content: [{ type: 'text', text: `Veto ${ruleId} confirmed=${Boolean(accept)}` }],
        structuredContent: { hardVetoes: ledger.hardVetoes },
      };
    },

    async appRemoveVeto({ ruleId } = {}) {
      const ledger = removeVeto({ dataDir, ruleId });
      return {
        content: [{ type: 'text', text: `Removed veto ${ruleId}` }],
        structuredContent: { hardVetoes: ledger.hardVetoes },
      };
    },

    async checkSlopTool({ targetPath, designMdPath } = {}) {
      const ledger = loadLedger(dataDir);
      const report = checkSlop({
        targetPath,
        designMdPath,
        hardVetoes: ledger.hardVetoes,
      });
      return {
        content: [
          {
            type: 'text',
            text: report.passed
              ? `Anti-slop check PASSED across ${report.scannedFiles} files.`
              : `Anti-slop check FAILED (${report.summary.p0} P0, ${report.summary.p1} P1):\n` +
                report.findings
                  .map((f) => `- [${f.severity}] ${f.ruleId} at ${f.file}:${f.line} -> ${f.message}`)
                  .join('\n'),
          },
        ],
        structuredContent: report,
      };
    },

    async learnUrlTool({ url, slug, name, projectTypes, surfaceContext } = {}) {
      const res = await learnFromUrl({
        url,
        slug,
        name,
        projectTypes,
        surfaceContext,
        dataDir,
      });
      return {
        content: [
          {
            type: 'text',
            text: res.ok
              ? `Extracted structural tokens "${res.grammar.name}" to ${res.savedPath}.`
              : res.installHint,
          },
        ],
        structuredContent: res,
      };
    },

    async close() {
      if (bridge) {
        await bridge.close();
        bridge = null;
      }
    },
  };

  bridge = await startBridgeServer({ runtime, pluginRoot });
  return runtime;
}

export function createMcpServer(runtime) {
  const server = new McpServer({
    name: 'design_copilot',
    version: '0.2.0',
  });

  registerAppResource(
    server,
    'Design Copilot Studio',
    APP_URI,
    {
      description: 'Visual wireframe, expressive navigation, typography, color theory, and brand storytelling studio.',
      mimeType: RESOURCE_MIME_TYPE,
      _meta: { ui: { prefersBorder: false } },
    },
    async () => {
      const htmlPath =
        process.env.DESIGN_COPILOT_HTML ||
        path.join(runtime.pluginRoot, 'ui/dist/studio.html');
      const text = fs.existsSync(htmlPath)
        ? fs.readFileSync(htmlPath, 'utf8')
        : '<!DOCTYPE html><html><body><p>Run npm run build:ui first.</p></body></html>';
      return {
        contents: [
          {
            uri: APP_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text,
            _meta: { ui: { prefersBorder: false } },
          },
        ],
      };
    }
  );

  server.registerTool(
    'get_taste_profile',
    {
      title: 'Get Design Taste Profile',
      description: 'Read learned creative affinities, active hard vetoes, and existing repo tokens.',
      inputSchema: {
        projectType: z.string().optional(),
        repoPath: z.string().optional(),
      },
    },
    async (args) => runtime.getTasteProfile(args || {})
  );

  registerAppTool(
    server,
    'open_studio',
    {
      title: 'Design Copilot',
      description:
        'Open Design Copilot Studio from a raw product brief with 3 full-styled options differing in wireframe sections, navigation choreography, typography, color harmony, and storytelling posture.',
      inputSchema: {
        sessionId: z.string().optional(),
        brief: z.string().optional().describe('Raw product or page brief'),
        title: z.string().optional(),
        projectType: z.string().optional(),
        repoPath: z.string().optional(),
        pageRoute: z.string().optional(),
        mode: z.enum(['greenfield', 'existing-repo']).optional(),
      },
      _meta: {
        ui: { resourceUri: APP_URI, visibility: ['model', 'app'] },
        'com.google.antigravity/ui': {
          entrypoints: [
            { type: 'aux_pane', title: 'Design Copilot', hideFloatingComposer: true },
            { type: 'global', title: 'Design Copilot' },
          ],
        },
      },
    },
    async (args) => runtime.openStudio(args || {})
  );

  server.registerTool(
    'update_studio_section',
    {
      title: 'Update Prompted Studio Section',
      description:
        'Hot-update a single section inside Design Copilot Studio in response to a user per-section prompt without overwriting neighboring sections.',
      inputSchema: {
        sessionId: z.string(),
        optionId: z.string().optional(),
        sectionId: z.string(),
        customHtml: z.string().optional().describe('Self-contained HTML fragment styled with var(--dc-*) tokens'),
        label: z.string().optional(),
        variant: z.string().optional(),
        props: z.record(z.any()).optional(),
        navStyle: z.string().optional(),
      },
    },
    async (args) => runtime.updateStudioSection(args)
  );

  server.registerTool(
    'check_slop',
    {
      title: 'Check UI for AI Slop',
      description: 'Run deterministic offline anti-slop checks against DESIGN.md, tokens.css, and hard vetoes.',
      inputSchema: {
        targetPath: z.string(),
        designMdPath: z.string().optional(),
      },
    },
    async (args) => runtime.checkSlopTool(args)
  );

  server.registerTool(
    'learn_url',
    {
      title: 'Extract Structural Tokens from URL',
      description: 'Optional local Playwright computed-style extractor.',
      inputSchema: {
        url: z.string(),
        slug: z.string(),
        name: z.string().optional(),
        projectTypes: z.array(z.string()).optional(),
        surfaceContext: z.enum(['app_ui', 'marketing_landing']).optional(),
      },
    },
    async (args) => runtime.learnUrlTool(args)
  );

  const APP_ONLY_META = { ui: { visibility: ['app'] } };

  server.registerTool(
    'app_get_session',
    {
      title: 'Load Studio Session',
      description: 'Internal app tool to load blueprints and first-principles preset catalogs.',
      inputSchema: { sessionId: z.string().optional() },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appGetSession(args || {})
  );

  server.registerTool(
    'app_mutate_blueprint',
    {
      title: 'Mutate Page Blueprint or Pillar',
      description: 'Internal app tool for 0ms Preset/Customise updates across wireframe sections, navigation, typography, color theory, brand, and multi-page tabs.',
      inputSchema: {
        sessionId: z.string(),
        optionId: z.string().optional(),
        action: z.string(),
        payload: z.record(z.any()).optional(),
      },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appMutateBlueprint(args)
  );

  server.registerTool(
    'app_submit_prompt',
    {
      title: 'Submit Raw Brief or Per-Section Prompt',
      description: 'Internal app tool to reshape the page or a selected section from natural language.',
      inputSchema: {
        sessionId: z.string(),
        optionId: z.string().optional(),
        scope: z.enum(['raw-brief', 'section']),
        sectionId: z.string().optional(),
        prompt: z.string(),
      },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appSubmitPrompt(args)
  );

  server.registerTool(
    'app_lock_design',
    {
      title: 'Lock Design Methodology',
      description: 'Internal app tool to export creative methodology DESIGN.md and tokens.css.',
      inputSchema: { sessionId: z.string() },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appLockDesign(args)
  );

  server.registerTool(
    'app_confirm_veto',
    {
      title: 'Confirm Global Hard Veto',
      description: 'Internal app tool to confirm or decline a 3x preference rule.',
      inputSchema: { ruleId: z.string(), accept: z.boolean() },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appConfirmVeto(args)
  );

  server.registerTool(
    'app_remove_veto',
    {
      title: 'Remove Global Hard Veto',
      description: 'Internal app tool to delete a saved hard veto.',
      inputSchema: { ruleId: z.string() },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appRemoveVeto(args)
  );

  return server;
}

function parseCliDataDir(argv) {
  for (const arg of argv) {
    if (arg.startsWith('--data-dir=') || arg.startsWith('--data_dir=')) {
      const val = arg.slice(arg.indexOf('=') + 1).trim();
      if (val && !val.includes('${')) return val;
    }
  }
  return process.env.DESIGN_COPILOT_DATA_DIR || path.join(os.homedir(), '.design-copilot');
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const dataDir = parseCliDataDir(process.argv.slice(2));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: DEFAULT_PLUGIN_ROOT });
  const mcpServer = createMcpServer(runtime);
  const transport = new StdioServerTransport();
  await mcpServer.connect(transport);
}
