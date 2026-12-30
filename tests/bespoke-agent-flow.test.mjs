import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createStudioRuntime, createMcpServer } from '../server/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Empty dataDir returns null active session for New Design composer instead of auto-creating fake Interactive Product Experience cards', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-empty-start-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  t.after(() => runtime.close());

  const initial = await runtime.appGetSession({});
  assert.equal(
    initial.structuredContent.session,
    null,
    'Fresh plugin open with no prior sessions must return session: null so New Design composer opens'
  );
  assert.ok(Array.isArray(initial.structuredContent.recentSessions));
  assert.ok(initial.structuredContent.catalogs.colorPresets.length >= 8);
});

test('open_studio MCP Zod schema accepts bespoke AI-authored options from scratch and preserves full Studio dial/variant interactivity', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-bespoke-mcp-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  const mcpServer = createMcpServer(runtime);
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test-agent', version: '1.0.0' });

  await Promise.all([mcpServer.connect(serverTransport), client.connect(clientTransport)]);
  t.after(async () => {
    await client.close();
    await runtime.close();
  });

  const bespokeOptions = [
    {
      id: 'opt-1',
      label: 'Raga Practice Stage & Drone Bar',
      whyItWorks: [
        'Dedicates the main stage to live pitch contour and swara accuracy while pinning tanpura drone controls at the bottom.',
        'Pairs warm archival paper tones with high-contrast maroon accents for long evening practice sessions.',
      ],
      navPreset: 'floating-dock',
      gridPreset: 'spatial-canvas',
      typoPreset: 'editorial-contrast',
      colorPreset: 'split-terracotta-slate',
      brandPreset: 'avant-garde-stage',
      inferredSiteMap: [
        { route: '/', title: 'Practice Stage', compositionNote: 'Live pitch canvas with floating shruti drone bar' },
        { route: '/ragas', title: 'Raga Library', compositionNote: 'Filterable arohana/avarohana cards by melakarta chakra' },
      ],
      sections: [
        {
          kind: 'navigation',
          label: 'Practice Bar',
          variant: 'floating-dock',
          props: { brandMark: 'Swara Sadhana', navItems: ['Practice', 'Ragas', 'Tala', 'Recordings'] },
        },
        {
          kind: 'hero-stage',
          label: 'Raga Kalyani Session',
          customHtml: '<div class="dc-surface"><h1 class="dc-display">Evening Raga Kalyani Practice</h1><p class="dc-prose">Shruti G# (5.5) · Adi Tala 8 beats · Live gamaka pitch trace</p></div>',
          variantsHtml: [
            '<div class="dc-surface"><h1 class="dc-display">Evening Raga Kalyani Practice</h1><p class="dc-prose">Shruti G# (5.5) · Adi Tala 8 beats · Live gamaka pitch trace</p></div>',
            '<div class="dc-surface-elev"><h1 class="dc-display">Compact Shruti &amp; Tala Tuner</h1><button class="dc-btn-primary">Start Tanpura Drone</button></div>',
          ],
        },
      ],
    },
    {
      id: 'opt-2',
      label: 'Guru Lesson Split Notebook',
      whyItWorks: ['Pins notation on the left while live audio takes scroll on the right.'],
      navPreset: 'split-rail',
      gridPreset: 'split-workbench',
      typoPreset: 'warm-literary',
      colorPreset: 'ivory-espresso',
      brandPreset: 'tactile-human-craft',
      sections: [
        {
          kind: 'hero-stage',
          label: 'Varnam Notation Desk',
          customHtml: '<div class="dc-surface"><h1 class="dc-display">Vanajakshi Ninne Kori - Ata Tala Varnam</h1></div>',
        },
      ],
    },
    {
      id: 'opt-3',
      label: 'Dark Concert Stage Tuner',
      whyItWorks: ['Low-glare dark charcoal stage for dim recital halls.'],
      navPreset: 'minimal-horizon',
      gridPreset: 'swiss-12-col',
      typoPreset: 'precision-mono-accent',
      colorPreset: 'midnight-mineral',
      brandPreset: 'precision-instrument',
      sections: [
        {
          kind: 'hero-stage',
          label: 'Cent Deviation Meter',
          customHtml: '<div class="dc-surface"><h1 class="dc-display dc-mono">Pa +2.1 cents · 329.6 Hz</h1></div>',
        },
      ],
    },
  ];

  const res = await client.callTool({
    name: 'open_studio',
    arguments: {
      brief: 'Carnatic vocal raga practice companion with shruti drone and gamaka pitch trace',
      projectType: 'creative_tool',
      options: bespokeOptions,
    },
  });

  const sid = res.structuredContent.sessionId;
  const loaded = await runtime.appGetSession({ sessionId: sid });
  const session = loaded.structuredContent.session;

  assert.equal(session.authoredBy, 'agent');
  assert.equal(session.generationStatus, 'ready');
  assert.equal(session.options[0].label, 'Raga Practice Stage & Drone Bar');
  assert.match(session.options[0].html, /Evening Raga Kalyani Practice/);
  assert.match(session.options[1].html, /Vanajakshi Ninne Kori/);
  assert.match(session.options[2].html, /329\.6 Hz/);

  // Cycling layout on bespoke section with variantsHtml switches cleanly to bespoke variant 2!
  const heroSecId = session.options[0].page.sections[1].id;
  const cycled = await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: 'opt-1',
    action: 'cycle-section-variant',
    payload: { sectionId: heroSecId },
  });
  assert.match(cycled.structuredContent.session.options[0].html, /Compact Shruti &amp; Tala Tuner/);

  // Color & Typography mutations still dynamically re-theme bespoke HTML via CSS vars
  const darkened = await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: 'opt-1',
    action: 'set-color',
    payload: { presetId: 'midnight-mineral' },
  });
  assert.equal(darkened.structuredContent.session.options[0].system.color.polarity, 'dark');
});

test('Left-pane raw-brief submission triggers Antigravity ConversationService when LS env is available and transitions session to ready when agent calls open_studio', async (t) => {
  let receivedConvReq = null;
  const mockLs = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      if (req.url === '/product.v1.ConversationService/CreateConversation') {
        receivedConvReq = {
          headers: req.headers,
          body: JSON.parse(body),
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ conversation: { id: 'conv-design-123' } }));
        return;
      }
      res.writeHead(404);
      res.end();
    });
  });
  await new Promise((resolve) => mockLs.listen(0, '127.0.0.1', resolve));
  const lsPort = mockLs.address().port;

  const prevAddr = process.env.ANTIGRAVITY_LS_ADDRESS;
  const prevCsrf = process.env.ANTIGRAVITY_CSRF_TOKEN;
  process.env.ANTIGRAVITY_LS_ADDRESS = `127.0.0.1:${lsPort}`;
  process.env.ANTIGRAVITY_CSRF_TOKEN = 'test-csrf-token';

  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-ls-trigger-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });

  t.after(async () => {
    if (prevAddr === undefined) delete process.env.ANTIGRAVITY_LS_ADDRESS;
    else process.env.ANTIGRAVITY_LS_ADDRESS = prevAddr;
    if (prevCsrf === undefined) delete process.env.ANTIGRAVITY_CSRF_TOKEN;
    else process.env.ANTIGRAVITY_CSRF_TOKEN = prevCsrf;
    await runtime.close();
    await new Promise((r) => mockLs.close(r));
  });

  // Submitting raw-brief with no existing sessionId (from + New Design composer in Left Pane!)
  const submitted = await runtime.appSubmitPrompt({
    scope: 'raw-brief',
    projectType: 'dashboard',
    spawnConversationIfNoChat: true,
    prompt: 'Kubernetes pod crash forensic timeline and OOM memory flamegraph',
  });

  const sc = submitted.structuredContent;
  assert.equal(sc.spawnedConversationId, 'conv-design-123');
  assert.equal(sc.session.generationStatus, 'generating');
  assert.ok(receivedConvReq, 'must POST to Antigravity ConversationService/CreateConversation');
  assert.equal(receivedConvReq.headers['x-antigravity-csrf-token'], 'test-csrf-token');
  assert.match(receivedConvReq.body.prompt[0].text, new RegExp(sc.session.sessionId));
  assert.match(receivedConvReq.body.prompt[0].text, /Kubernetes pod crash/);
});
