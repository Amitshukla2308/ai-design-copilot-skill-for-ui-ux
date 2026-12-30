import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';

import { loadGrammars, loadTypographyPairings } from './grammars.mjs';
import { DIAL_DEFAULTS, resolveTokens, toCssVarsMap, exportDesignArtifacts } from './exporter.mjs';
import {
  loadLedger,
  rankForProject,
  computeTasteDelta,
  recordLockOutcome,
  confirmVeto,
  removeVeto,
} from './ledger.mjs';
import { checkSlop } from './slop-checker.mjs';
import { learnFromUrl } from './url-learner.mjs';
import { buildDefaultOptions } from './demo-templates.mjs';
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
  const candidates = [
    'DESIGN.md',
    'tokens.css',
    'src/styles/tokens.css',
    'app/globals.css',
    'src/index.css',
    'tailwind.config.ts',
    'tailwind.config.js',
  ];
  const detectedFiles = candidates.filter((rel) => fs.existsSync(path.join(repoPath, rel)));
  const hasExplicitDesignLock =
    detectedFiles.includes('DESIGN.md') || detectedFiles.includes('tokens.css');
  return {
    mode: hasExplicitDesignLock ? 'existing-repo' : 'greenfield',
    detectedFiles,
  };
}

export async function createStudioRuntime({
  dataDir = process.env.DESIGN_COPILOT_DATA_DIR || path.join(os.homedir(), '.design-copilot'),
  pluginRoot = DEFAULT_PLUGIN_ROOT,
} = {}) {
  fs.mkdirSync(dataDir, { recursive: true });
  const sessionsDir = path.join(dataDir, 'sessions');
  const customGrammarsDir = path.join(dataDir, 'custom-grammars');
  fs.mkdirSync(sessionsDir, { recursive: true });

  let bridge = null;
  let latestSessionId = null;

  const latestPtrPath = path.join(dataDir, 'latest-session.json');
  if (fs.existsSync(latestPtrPath)) {
    try {
      latestSessionId = JSON.parse(fs.readFileSync(latestPtrPath, 'utf8')).sessionId || null;
    } catch {}
  }

  async function allGrammars() {
    return loadGrammars({
      grammarsDir: path.join(pluginRoot, 'skills/design-copilot/references/grammars'),
      customGrammarsDir,
    });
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

  async function buildBroadcastPayload(session) {
    const grammars = await allGrammars();
    const activeGrammar =
      grammars.find((g) => g.id === session.activeGrammarId) || grammars[0];
    const resolved = resolveTokens({ grammar: activeGrammar, dials: session.dials });
    return {
      type: 'state',
      sessionId: session.sessionId,
      selectedOptionId: session.selectedOptionId,
      activeGrammarId: activeGrammar.id,
      dials: resolved.dials,
      zoneVariants: session.zoneVariants || {},
      cssVars: toCssVarsMap(resolved),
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

    async getTasteProfile({ projectType = 'dashboard', repoPath } = {}) {
      const grammars = await allGrammars();
      const ledger = loadLedger(dataDir);
      const repoInfo = detectRepoMode(repoPath);
      const ranked = rankForProject({ ledger, grammars, projectType });

      const structuredContent = {
        projectType,
        mode: repoInfo.mode,
        detectedFiles: repoInfo.detectedFiles,
        effectiveSurfaceContext: ranked.effectiveContext,
        recommendedGrammars: ranked.recommended.map((g) => ({
          id: g.id,
          name: g.name,
          summary: g.summary,
          whyItWorks: g.whyItWorks,
        })),
        wildcardGrammar: {
          id: ranked.wildcard.id,
          name: ranked.wildcard.name,
          summary: ranked.wildcard.summary,
          whyItWorks: ranked.wildcard.whyItWorks,
        },
        recommendedTopologies: ranked.topTopologies,
        signatureHookIdeas: ranked.signatureHookIdeas,
        preferredDials: ranked.preferredDials,
        hardVetoes: ranked.hardVetoes,
      };

      return {
        content: [
          {
            type: 'text',
            text: `Taste profile (${repoInfo.mode}) for ${projectType}: top grammars ${ranked.recommended.map((g) => g.id).join(', ')} + wildcard ${ranked.wildcard.id}; topologies ${ranked.topTopologies.join(', ')}; active hard vetoes: ${ranked.hardVetoes.length}.`,
          },
        ],
        structuredContent,
      };
    },

    async openStudio({
      sessionId,
      title,
      projectType = 'dashboard',
      repoPath,
      mode,
      livePreviewUrl,
      options,
    } = {}) {
      if (!title && !options && !sessionId && latestSessionId) {
        const existing = readSession(latestSessionId);
        if (existing) {
          const info = runtime.getBridgeInfo();
          return {
            content: [{ type: 'text', text: `Reopened Design Copilot session ${existing.sessionId}.` }],
            structuredContent: {
              sessionId: existing.sessionId,
              title: existing.title,
              mode: existing.mode,
              projectType: existing.projectType,
              previewUrl: info?.previewUrl,
              sseUrl: info?.sseUrl,
              options: existing.options.map(({ html, ...meta }) => meta),
            },
          };
        }
      }

      const grammars = await allGrammars();
      const ledger = loadLedger(dataDir);
      const repoInfo = detectRepoMode(repoPath);
      const effectiveMode = mode || repoInfo.mode;
      const ranked = rankForProject({ ledger, grammars, projectType });
      const threeGrammars = [ranked.recommended[0], ranked.recommended[1], ranked.wildcard];

      const resolvedOptions =
        Array.isArray(options) && options.length > 0
          ? options.map((opt, idx) => ({
              id: opt.id || `opt-${idx + 1}`,
              label: opt.label || `Option ${idx + 1}`,
              topology: opt.topology || ranked.topTopologies[idx % ranked.topTopologies.length],
              grammarId: opt.grammarId || threeGrammars[idx % threeGrammars.length].id,
              signatureHook: opt.signatureHook || 'Interactive domain-data focal element',
              whyItWorks:
                Array.isArray(opt.whyItWorks) && opt.whyItWorks.length >= 2
                  ? opt.whyItWorks.slice(0, 2)
                  : threeGrammars[idx % threeGrammars.length].whyItWorks,
              zones: opt.zones || ['header', 'hero-metric', 'data-row', 'action-bar'],
              html: opt.html || '',
            }))
          : buildDefaultOptions({
              title: title || 'Product Surface Exploration',
              grammars: threeGrammars,
            });

      const firstOpt = resolvedOptions[0];
      const firstGrammar =
        grammars.find((g) => g.id === firstOpt.grammarId) || threeGrammars[0];

      const sid = sessionId || `dc-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const session = {
        sessionId: sid,
        createdAt: new Date().toISOString(),
        title: title || 'Product Surface Exploration',
        projectType,
        repoPath: repoPath || null,
        mode: effectiveMode,
        livePreviewUrl: livePreviewUrl || null,
        options: resolvedOptions,
        selectedOptionId: firstOpt.id,
        initialGrammarId: firstGrammar.id,
        activeGrammarId: firstGrammar.id,
        dials: {
          ...DIAL_DEFAULTS,
          ...(firstGrammar.dialsDefault || {}),
          ...(ranked.preferredDials || {}),
        },
        zoneVariants: {
          header: 'v1',
          'hero-metric': 'v1',
          'data-row': 'v1',
          'action-bar': 'v1',
        },
        locked: false,
      };

      writeSession(session);
      if (bridge) {
        bridge.broadcast(await buildBroadcastPayload(session));
      }

      const info = runtime.getBridgeInfo();
      return {
        content: [
          {
            type: 'text',
            text: `Design Copilot Studio ready (${sid}) with 3 options: ${resolvedOptions.map((o) => `${o.label} [${o.topology} / ${o.grammarId}]`).join('; ')}. Full preview: ${info?.previewUrl || 'side pane'}. Wait for the user to inspect, adjust dials, and click Lock & Build.`,
          },
        ],
        structuredContent: {
          sessionId: sid,
          title: session.title,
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
      if (!session) {
        await runtime.openStudio({});
        session = readSession();
      }
      const grammars = await allGrammars();
      const typographyPairings = loadTypographyPairings();
      const ledger = loadLedger(dataDir);
      const activeGrammar =
        grammars.find((g) => g.id === session.activeGrammarId) || grammars[0];
      const resolved = resolveTokens({ grammar: activeGrammar, dials: session.dials });
      const info = runtime.getBridgeInfo();

      return {
        content: [{ type: 'text', text: `Loaded session ${session.sessionId}` }],
        structuredContent: {
          session,
          grammars,
          typographyPairings,
          hardVetoes: ledger.hardVetoes,
          cssVars: toCssVarsMap(resolved),
          previewUrl: info?.previewUrl,
          sseUrl: info?.sseUrl,
        },
      };
    },

    async appUpdateDials({
      sessionId,
      selectedOptionId,
      activeGrammarId,
      dials,
      zoneVariants,
    } = {}) {
      const session = readSession(sessionId);
      if (!session) {
        throw new Error(`Session not found: ${sessionId}`);
      }
      const grammars = await allGrammars();

      if (selectedOptionId && selectedOptionId !== session.selectedOptionId) {
        session.selectedOptionId = selectedOptionId;
        const pickedOpt = session.options.find((o) => o.id === selectedOptionId);
        if (pickedOpt && !activeGrammarId) {
          session.activeGrammarId = pickedOpt.grammarId;
          const optGrammar = grammars.find((g) => g.id === pickedOpt.grammarId);
          if (optGrammar) {
            session.dials = { ...DIAL_DEFAULTS, ...(optGrammar.dialsDefault || {}) };
          }
        }
      }

      if (activeGrammarId && activeGrammarId !== session.activeGrammarId) {
        session.activeGrammarId = activeGrammarId;
        const g = grammars.find((x) => x.id === activeGrammarId);
        if (g && !dials) {
          session.dials = { ...DIAL_DEFAULTS, ...(g.dialsDefault || {}) };
        }
      }

      if (dials) {
        session.dials = { ...session.dials, ...dials };
      }
      if (zoneVariants) {
        session.zoneVariants = { ...(session.zoneVariants || {}), ...zoneVariants };
      }

      writeSession(session);
      const broadcastPayload = await buildBroadcastPayload(session);
      if (bridge) {
        bridge.broadcast(broadcastPayload);
      }

      return {
        content: [{ type: 'text', text: `Updated dials for ${session.sessionId}` }],
        structuredContent: broadcastPayload,
      };
    },

    async appLockDesign({ sessionId } = {}) {
      const session = readSession(sessionId);
      if (!session) {
        throw new Error(`Session not found: ${sessionId}`);
      }
      const grammars = await allGrammars();
      const activeGrammar =
        grammars.find((g) => g.id === session.activeGrammarId) || grammars[0];
      const initialGrammar =
        grammars.find((g) => g.id === session.initialGrammarId) || activeGrammar;
      const selectedOpt =
        session.options.find((o) => o.id === session.selectedOptionId) || session.options[0];

      const ledgerBefore = loadLedger(dataDir);
      const targetDir =
        session.repoPath || path.join(dataDir, 'exports', session.sessionId);

      const exported = exportDesignArtifacts({
        targetDir,
        grammar: activeGrammar,
        dials: session.dials,
        topology: selectedOpt.topology,
        signatureHook: selectedOpt.signatureHook,
        hardVetoes: ledgerBefore.hardVetoes,
      });

      const rejectedGrammars = session.options
        .filter((o) => o.id !== selectedOpt.id)
        .map((o) => o.grammarId);

      const delta = computeTasteDelta({
        sessionId: session.sessionId,
        projectType: session.projectType,
        initialGrammar,
        finalGrammarId: activeGrammar.id,
        finalDials: session.dials,
        selectedTopology: selectedOpt.topology,
        rejectedGrammars,
      });

      const { ledger, pendingVetoCandidate } = recordLockOutcome({ dataDir, delta });
      session.locked = true;
      session.lockedAt = new Date().toISOString();
      writeSession(session);

      const chatInstruction = `Locked Design Copilot selection for "${session.title}": Option "${selectedOpt.label}" (topology: ${selectedOpt.topology}, grammar: ${activeGrammar.id}, dials: ${JSON.stringify(session.dials)}, zoneVariants: ${JSON.stringify(session.zoneVariants)}). Exported DESIGN.md to ${exported.designMdPath} and tokens.css to ${exported.tokensCssPath}. Proceed with Stage 3 production implementation and run check_slop before finishing.`;

      return {
        content: [{ type: 'text', text: chatInstruction }],
        structuredContent: {
          locked: true,
          sessionId: session.sessionId,
          designMdPath: exported.designMdPath,
          tokensCssPath: exported.tokensCssPath,
          selectedOption: {
            id: selectedOpt.id,
            label: selectedOpt.label,
            topology: selectedOpt.topology,
            signatureHook: selectedOpt.signatureHook,
          },
          activeGrammarId: activeGrammar.id,
          dials: session.dials,
          zoneVariants: session.zoneVariants,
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
              ? `Anti-slop check PASSED across ${report.scannedFiles} files (0 P0/P1 findings, ${report.summary.p2} P2 hints).`
              : `Anti-slop check FAILED (${report.summary.p0} P0, ${report.summary.p1} P1, ${report.summary.p2} P2):\n` +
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
      if (!res.ok) {
        return {
          content: [{ type: 'text', text: res.installHint }],
          structuredContent: res,
        };
      }
      return {
        content: [
          {
            type: 'text',
            text: `Learned brand-stripped grammar "${res.grammar.name}" (${res.grammar.id}) to ${res.savedPath}.\nWhy it works:\n- ${res.grammar.whyItWorks.join('\n- ')}`,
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
    version: '0.1.0',
  });

  registerAppResource(
    server,
    'Design Copilot Studio',
    APP_URI,
    {
      description: 'Interactive UI/UX tournament picker, plain-English macro dials, and taste ledger studio.',
      mimeType: RESOURCE_MIME_TYPE,
      _meta: {
        ui: { prefersBorder: false },
      },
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
            _meta: {
              ui: { prefersBorder: false },
            },
          },
        ],
      };
    }
  );

  server.registerTool(
    'get_taste_profile',
    {
      title: 'Get Design Taste Profile',
      description:
        'Read the user taste ledger, detect existing repo tokens vs greenfield mode, and return 2 top matching Design Grammars + 1 wildcard, recommended layout topologies, and active hard vetoes.',
      inputSchema: {
        projectType: z
          .string()
          .optional()
          .describe('Domain category: dashboard, fintech, marketplace, real_estate, ai_tool, developer_tool, saas_landing, consumer_web, productivity, creative_tool'),
        repoPath: z.string().optional().describe('Optional absolute path to target repository'),
      },
    },
    async (args) => runtime.getTasteProfile(args)
  );

  registerAppTool(
    server,
    'open_studio',
    {
      title: 'Design Copilot',
      description:
        'Open or update Design Copilot Studio in the Antigravity side pane with 3 structurally distinct screen options, plain-English mentor notes, and live customization dials.',
      inputSchema: {
        sessionId: z.string().optional(),
        title: z.string().optional().describe('Screen or feature title'),
        projectType: z.string().optional().describe('Project category for affinity ranking'),
        repoPath: z.string().optional().describe('Target repository root where DESIGN.md and tokens.css will be exported on lock'),
        mode: z.enum(['greenfield', 'existing-repo']).optional(),
        livePreviewUrl: z.string().optional().describe('Optional running React dev server /prototypes/<slug> URL'),
        options: z
          .array(
            z.object({
              id: z.string(),
              label: z.string(),
              topology: z.string(),
              grammarId: z.string(),
              signatureHook: z.string(),
              whyItWorks: z.array(z.string()).optional(),
              zones: z.array(z.string()).optional(),
              html: z.string().optional(),
            })
          )
          .optional(),
      },
      _meta: {
        ui: {
          resourceUri: APP_URI,
          visibility: ['model', 'app'],
        },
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
    'check_slop',
    {
      title: 'Check UI for AI Slop',
      description:
        'Run deterministic offline anti-slop checks on UI source files against DESIGN.md, tokens.css, motion laws, and the user hard-veto list.',
      inputSchema: {
        targetPath: z.string().describe('Absolute file or directory path to scan'),
        designMdPath: z.string().optional().describe('Optional path to project DESIGN.md'),
      },
    },
    async (args) => runtime.checkSlopTool(args)
  );

  server.registerTool(
    'learn_url',
    {
      title: 'Learn Design Grammar from URL',
      description:
        'Extract computed colors, typography, spacing, radii, and elevation from a public website using local Playwright, strip brand assets, and save as a reusable Design Grammar.',
      inputSchema: {
        url: z.string().describe('Public http(s) URL to analyze'),
        slug: z.string().describe('Kebab-case identifier for the new grammar'),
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
      description: 'Internal app tool to fetch full HTML previews, grammars, and dial state.',
      inputSchema: { sessionId: z.string().optional() },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appGetSession(args || {})
  );

  server.registerTool(
    'app_update_dials',
    {
      title: 'Update Studio Dials',
      description: 'Internal app tool to persist and broadcast live dial, grammar, and zone variant updates.',
      inputSchema: {
        sessionId: z.string(),
        selectedOptionId: z.string().optional(),
        activeGrammarId: z.string().optional(),
        dials: z
          .object({
            breathingRoom: z.string().optional(),
            cornerFeel: z.string().optional(),
            surfaceDepth: z.string().optional(),
            typePersonality: z.string().optional(),
            accentRestraint: z.string().optional(),
          })
          .optional(),
        zoneVariants: z.record(z.string()).optional(),
      },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appUpdateDials(args)
  );

  server.registerTool(
    'app_lock_design',
    {
      title: 'Lock Design Selection',
      description: 'Internal app tool to export DESIGN.md and tokens.css and log taste deltas.',
      inputSchema: { sessionId: z.string() },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appLockDesign(args)
  );

  server.registerTool(
    'app_confirm_veto',
    {
      title: 'Confirm Global Hard Veto',
      description: 'Internal app tool to confirm or decline a 3x repeated preference veto.',
      inputSchema: { ruleId: z.string(), accept: z.boolean() },
      _meta: APP_ONLY_META,
    },
    async (args) => runtime.appConfirmVeto(args)
  );

  server.registerTool(
    'app_remove_veto',
    {
      title: 'Remove Global Hard Veto',
      description: 'Internal app tool to delete a previously saved hard veto.',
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
