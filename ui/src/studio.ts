export interface StudioTransport {
  isMcpApp: boolean;
  canSendMessage: boolean;
  getSession(sessionId?: string): Promise<any>;
  newSession(): Promise<any>;
  mutateBlueprint(payload: any): Promise<any>;
  submitPrompt(payload: any): Promise<any>;
  lockDesign(sessionId: string): Promise<any>;
  confirmVeto(ruleId: string, accept: boolean): Promise<any>;
  removeVeto(ruleId: string): Promise<any>;
  sendChatMessage(text: string): Promise<boolean>;
  openExternalPreview(url: string): Promise<void>;
}

type PillarKey = 'layout' | 'typography' | 'color' | 'brand';
type SubMode = 'preset' | 'customise';

// Fast client-side OKLCH preview helper for <16ms 60fps Hue/Chroma slider dragging
function clientOklchToHex(L: number, C: number, H: number): string {
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const l = clamp(L, 0, 1);
  const c = Math.max(0, C);
  const modH = ((H % 360) + 360) % 360;
  const rad = (modH * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;
  const lin = (x: number) => {
    const v = clamp(x, 0, 1);
    return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  };
  const r = Math.round(lin(+4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3) * 255);
  const g = Math.round(lin(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3) * 255);
  const bl = Math.round(lin(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3) * 255);
  const hex = (n: number) => clamp(n, 0, 255).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(bl)}`;
}

const HUMAN_VARIANT_NAMES: Record<string, string> = {
  'floating-dock': 'Bottom bar',
  'editorial-spine': 'Left chapters',
  'curtain-monogram': 'Corner menu',
  'command-portal': 'Search bar',
  'contextual-morph': 'Top pills',
  'split-rail': 'Left sidebar',
  'minimal-horizon': 'Simple top bar',
  'asymmetric-sculpture': 'Two-column split',
  'poster-manifesto': 'Large magazine title',
  'compact-operational': 'Compact top banner',
  'slider-xray': 'Single slider',
  'dual-dial-sandbox': 'Two sliders',
  'regime-scrubber': 'Size buttons',
  'hairline-strip': 'Three-column strip',
  'asymmetric-callouts': 'Featured stat + pair',
  'ticker-capsule': 'Compact pill bar',
  'segmented-chips': 'Filter pills',
  'command-filter': 'Search box',
  'facet-strip': 'Tag strip',
  'split-xray-table': 'List + side notes',
  'dense-ledger': 'Compact table',
  'card-mosaic': 'Three cards',
  'offset-7-5': 'Two unequal cards',
  'numbered-monograph': 'Numbered rows',
  'interactive-tabs': 'Tabbed view',
  'diff-highlight': 'Two-card compare',
  'basis-toggle': 'Price basis toggle',
  'compact-spec': 'Compact rows',
  'editorial-pullquote': 'Customer quote',
  'provenance-timeline': 'Three-step story',
  'before-after-stage': 'Old way vs our way',
  'split-receipt': 'Form + summary card',
  'progressive-fieldgroup': 'Two-step form',
  'inline-configurator': 'Single-line bar',
  'guided-starter': 'Three-step starter',
  'sample-data-loader': 'Sample items button',
  'next-chapter-portal': 'Next page banner',
  'minimal-colophon': 'Simple footer links',
};

const HUMAN_NEUTRAL_NAMES: Record<string, string> = {
  'pure-neutral': 'Crisp neutral gray',
  'warm-stone': 'Warm paper stone',
  'cool-zinc': 'Cool slate gray',
  'organic-olive': 'Soft sage tint',
  'sand-taupe': 'Warm sand tint',
};

function friendlyVariant(slug: string): string {
  return HUMAN_VARIANT_NAMES[slug] || slug;
}

export function createStudioController(root: HTMLElement, transport: StudioTransport) {
  let state: any = {
    viewMode: 'compare',
    drawerOpen: true,
    activePillar: 'layout' as PillarKey,
    pillarModes: {
      layout: 'preset' as SubMode,
      typography: 'preset' as SubMode,
      color: 'preset' as SubMode,
      brand: 'preset' as SubMode,
    },
    selectedSectionId: null as string | null,
    addSectionKind: 'interactive-simulator',
    draftBrief: null as string | null,
    newProjectBrief: '',
    newProjectType: 'general',
    draftSectionPrompt: '',
    previewScrollY: 0,
    pendingScrollToSection: false,
    liveToast: '',
    session: null,
    recentSessions: [] as any[],
    catalogs: null,
    hardVetoes: [],
    cssVars: {},
    contrast: null,
    scalePx: null,
    previewUrl: '',
    pendingVeto: null,
    pendingAgentBriefPrompt: '',
    agentDispatchedAutomatically: false,
    pendingLockChatText: '',
    statusNote: '',
    busy: false,
  };

  let pollTimer: any = null;

  function stopGenerationPoller() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function syncGenerationPoller() {
    if (state.session?.generationStatus !== 'generating') {
      stopGenerationPoller();
      return;
    }
    if (pollTimer) return;
    let ticks = 0;
    const watchingSid = state.session.sessionId;
    pollTimer = setInterval(async () => {
      ticks++;
      if (ticks > 100 || state.session?.sessionId !== watchingSid) {
        stopGenerationPoller();
        return;
      }
      try {
        const latest = await transport.getSession(watchingSid);
        if (
          latest?.session &&
          (latest.session.authoredBy === 'agent' || latest.session.generationStatus === 'ready')
        ) {
          stopGenerationPoller();
          state.session = latest.session;
          state.recentSessions = latest.recentSessions || state.recentSessions;
          state.cssVars = latest.cssVars || state.cssVars;
          state.contrast = latest.contrast || state.contrast;
          state.scalePx = latest.scalePx || state.scalePx;
          state.pendingAgentBriefPrompt = '';
          state.viewMode = 'compare';
          state.liveToast = '3 bespoke AI designs ready';
          render();
        }
      } catch {}
    }, 1800);
  }

  function activeOption() {
    if (!state.session) return null;
    return (
      state.session.options.find((o: any) => o.id === state.session.selectedOptionId) ||
      state.session.options[0]
    );
  }

  function ensureSelectedSection() {
    const opt = activeOption();
    if (!opt?.page?.sections?.length) return null;
    const found = opt.page.sections.find((s: any) => s.id === state.selectedSectionId);
    if (found) return found;
    state.selectedSectionId = opt.page.sections[1]?.id || opt.page.sections[0].id;
    return opt.page.sections.find((s: any) => s.id === state.selectedSectionId);
  }

  function postToPreviewIframe(message: Record<string, any>) {
    const ifr = root.querySelector<HTMLIFrameElement>('.preview-iframe');
    if (ifr?.contentWindow) {
      ifr.contentWindow.postMessage({ source: 'dc-studio', ...message }, '*');
    }
  }

  window.addEventListener('message', (ev) => {
    if (!ev.data || ev.data.source !== 'dc-preview') return;
    if (ev.data.type === 'select-section' && ev.data.sectionId) {
      state.selectedSectionId = ev.data.sectionId;
      state.liveToast = `Selected section: ${ev.data.label || ev.data.sectionId}`;
      renderDrawerOnly();
    } else if (ev.data.type === 'scroll' && typeof ev.data.scrollY === 'number') {
      state.previewScrollY = ev.data.scrollY;
    }
  });

  async function applyMutation(
    action: string,
    payload: any = {},
    opts: { keepCompareView?: boolean; toast?: string; scrollToSection?: boolean } = {}
  ) {
    if (!state.session) return;
    const opt = activeOption();
    const targetOptionId =
      action === 'select-option' && payload?.optionId ? payload.optionId : opt?.id;

    if (action === 'select-option' && payload?.optionId) {
      state.session.selectedOptionId = payload.optionId;
      state.selectedSectionId = null;
      state.previewScrollY = 0;
    }
    if (action === 'switch-page' || action === 'add-page') {
      state.selectedSectionId = null;
      state.previewScrollY = 0;
    }

    try {
      const res = await transport.mutateBlueprint({
        sessionId: state.session.sessionId,
        optionId: targetOptionId,
        action,
        payload,
      });
      if (res?.session) {
        state.session = res.session;
        state.cssVars = res.cssVars || state.cssVars;
        state.contrast = res.contrast || state.contrast;
        state.scalePx = res.scalePx || state.scalePx;
        if (res.addedSectionId) {
          state.selectedSectionId = res.addedSectionId;
          state.pendingScrollToSection = true;
        }
      }
      if (opts.scrollToSection) {
        state.pendingScrollToSection = true;
      }
      if (!opts.keepCompareView && action !== 'toggle-wireframe') {
        state.viewMode = 'focus';
        state.drawerOpen = true;
      }
      if (opts.toast) {
        state.liveToast = opts.toast;
      }
      render();
    } catch (err: any) {
      state.statusNote = `Update failed: ${err?.message || String(err)}`;
      renderDrawerOnly();
    }
  }

  async function startFreshComposer() {
    stopGenerationPoller();
    try {
      const payload = await transport.newSession();
      state.session = null;
      state.recentSessions = payload?.recentSessions || state.recentSessions;
      state.pendingAgentBriefPrompt = '';
      state.pendingLockChatText = '';
      state.pendingVeto = null;
      state.draftBrief = null;
      state.liveToast = '';
      state.statusNote = '';
      render();
    } catch (err: any) {
      state.statusNote = `Reset error: ${err?.message || String(err)}`;
      render();
    }
  }

  async function submitRawBrief(briefText: string, projectTypeOverride?: string, createFreshId = false) {
    if (!briefText.trim()) return;
    state.busy = true;
    state.statusNote = 'Sending brief to your Antigravity agent...';
    render();
    try {
      const res = await transport.submitPrompt({
        sessionId: createFreshId ? undefined : state.session?.sessionId,
        scope: 'raw-brief',
        projectType: projectTypeOverride || state.session?.projectType || state.newProjectType || 'general',
        prompt: briefText.trim(),
        spawnConversationIfNoChat: !transport.canSendMessage,
      });
      if (res?.session) {
        state.session = res.session;
        state.recentSessions = res.recentSessions || state.recentSessions;
        state.cssVars = res.cssVars || state.cssVars;
        state.contrast = res.contrast || state.contrast;
        state.draftBrief = null;
        state.newProjectBrief = '';
        state.selectedSectionId = null;
        state.previewScrollY = 0;
        state.pendingVeto = null;
        state.pendingLockChatText = '';
        state.viewMode = 'compare';
        state.statusNote = '';
      }

      let dispatched = Boolean(res?.spawnedConversationId);
      if (!dispatched && res?.agentPrompt) {
        dispatched = await transport.sendChatMessage(res.agentPrompt);
      }
      state.agentDispatchedAutomatically = dispatched;
      state.pendingAgentBriefPrompt = res?.agentPrompt || '';
      state.liveToast = dispatched
        ? 'Antigravity agent is crafting 3 bespoke options...'
        : 'Copy prompt below into chat to generate bespoke AI options';
      syncGenerationPoller();
    } catch (err: any) {
      state.statusNote = `Brief error: ${err?.message || String(err)}`;
    } finally {
      state.busy = false;
      render();
    }
  }

  async function submitSectionPrompt(promptText: string) {
    const opt = activeOption();
    const sec = ensureSelectedSection();
    if (!state.session || !opt || !sec || !promptText.trim()) return;
    state.busy = true;
    state.statusNote = `Updating "${sec.label}"...`;
    renderDrawerOnly();

    try {
      const res = await transport.submitPrompt({
        sessionId: state.session.sessionId,
        optionId: opt.id,
        scope: 'section',
        sectionId: sec.id,
        prompt: promptText.trim(),
      });
      if (res?.session) {
        state.session = res.session;
        state.cssVars = res.cssVars || state.cssVars;
        state.contrast = res.contrast || state.contrast;
      }
      state.draftSectionPrompt = '';
      state.viewMode = 'focus';
      state.pendingScrollToSection = true;
      if (!res?.handledByLocalLlm && res?.agentPrompt && transport.canSendMessage) {
        await transport.sendChatMessage(res.agentPrompt);
        state.liveToast = `Updated "${sec.label}" & notified coding agent`;
      } else {
        state.liveToast = `Updated "${sec.label}"`;
      }
      state.statusNote = '';
    } catch (err: any) {
      state.statusNote = `Prompt error: ${err?.message || String(err)}`;
    } finally {
      state.busy = false;
      render();
    }
  }

  async function handleLock() {
    if (!state.session || state.busy) return;
    state.busy = true;
    state.statusNote = 'Exporting DESIGN.md and tokens.css...';
    renderDrawerOnly();

    try {
      const locked = await transport.lockDesign(state.session.sessionId);
      state.hardVetoes = locked.hardVetoes || state.hardVetoes;
      state.busy = false;
      if (locked.pendingVetoCandidate) {
        state.pendingVeto = locked.pendingVetoCandidate;
        state.pendingLockChatText = locked.chatInstruction;
        state.statusNote = 'Saved DESIGN.md & tokens.css. Confirm your 3x preference below.';
        renderDrawerOnly();
        return;
      }
      await finalizeLockHandoff(locked.chatInstruction, locked.designMdPath);
    } catch (err: any) {
      state.busy = false;
      state.statusNote = `Lock error: ${err?.message || String(err)}`;
      renderDrawerOnly();
    }
  }

  async function finalizeLockHandoff(chatInstruction: string, designMdPath?: string) {
    const sent = await transport.sendChatMessage(chatInstruction);
    state.liveToast = 'Methodology locked & exported';
    if (sent) {
      state.statusNote = 'Locked methodology & sent multi-page build mandate to chat.';
    } else {
      state.pendingLockChatText = chatInstruction;
      state.statusNote = `Saved ${designMdPath || 'DESIGN.md'} & tokens.css. Copy build prompt below.`;
    }
    renderDrawerOnly();
  }

  function extractFrameInner(fullHtml: string): string | null {
    const startTag = '<!--DC_FRAME_START-->';
    const endTag = '<!--DC_FRAME_END-->';
    const s = fullHtml.indexOf(startTag);
    const e = fullHtml.indexOf(endTag);
    if (s < 0 || e <= s) return null;
    return fullHtml.slice(s + startTag.length, e);
  }

  function ensureShellMounted() {
    let shell = root.querySelector<HTMLElement>('.studio-shell[data-shell-kind="workspace"]');
    if (!shell) {
      root.innerHTML = '';
      shell = document.createElement('div');
      shell.className = 'studio-shell';
      shell.setAttribute('data-shell-kind', 'workspace');
      shell.innerHTML = `
        <header class="studio-topbar" id="dc-topbar"></header>
        <div class="studio-workspace" id="dc-workspace">
          <div class="studio-stage-col">
            <div id="dc-focus-bar-slot"></div>
            <div class="stage-viewport" id="dc-stage-vp"></div>
          </div>
          <aside class="studio-drawer" id="dc-drawer"></aside>
        </div>
      `;
      root.appendChild(shell);
    }
    return shell;
  }

  function renderNewDesignComposer() {
    root.innerHTML = '';
    const shell = document.createElement('div');
    shell.className = 'studio-shell';
    shell.setAttribute('data-shell-kind', 'composer');
    const domainTypes = [
      { id: 'general', label: 'Web App / Product' },
      { id: 'consumer_web', label: 'Store / Brand Site' },
      { id: 'dashboard', label: 'Analytics / Dashboard' },
      { id: 'ai_workspace', label: 'Developer / AI Tool' },
      { id: 'creative_web', label: 'Editorial / Docs' },
    ];

    shell.innerHTML = `
      <header class="studio-topbar">
        <div style="display:flex;align-items:center;gap:8px;">
          <strong style="font-size:13.5px;">Design Copilot Studio</strong>
          <span class="studio-badge">New Design</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${
            transport.isMcpApp && state.previewUrl
              ? `<button class="btn" id="btn-popout-new">Pop Out</button>`
              : ''
          }
        </div>
      </header>
      <main class="new-design-stage">
        <form class="new-design-card" id="dc-new-design-form">
          <div>
            <h1 style="font-size:19px;font-weight:600;margin-bottom:4px;">What are you building?</h1>
            <p style="color:var(--dc-host-fg-2);font-size:12.5px;">
              Describe your app, audience, and what people need to do on this screen. Your Antigravity agent will design 3 bespoke options from scratch.
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${domainTypes
              .map(
                (dt) =>
                  `<button type="button" class="btn" data-new-ptype="${esc(dt.id)}" data-active="${state.newProjectType === dt.id}">${esc(dt.label)}</button>`
              )
              .join('')}
          </div>
          <textarea class="brief-textarea" id="dc-new-brief-area" placeholder="Example: A neighborhood bicycle repair workshop with upfront tune-up pricing, turnaround times, and same-week slot booking..." aria-label="Describe what you are building">${esc(state.newProjectBrief)}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="font-size:11.5px;color:var(--dc-host-fg-3);">Uses your active Antigravity chat model with zero extra API keys.</span>
            <button class="btn btn-accent" type="submit" style="height:34px;padding:0 16px;" ${state.busy ? 'disabled' : ''}>
              ${state.busy ? 'Starting...' : 'Design 3 Options with AI →'}
            </button>
          </div>
          ${state.statusNote ? `<div class="status-note">${esc(state.statusNote)}</div>` : ''}
        </form>
        ${
          state.recentSessions?.length > 0
            ? `<div class="recent-sessions-box">
                <div class="kicker-label">Or resume a recent local session</div>
                ${state.recentSessions
                  .map(
                    (rs: any) => `
                  <button type="button" class="recent-session-row" data-resume-sid="${esc(rs.sessionId)}">
                    <div style="min-width:0;">
                      <div style="font-weight:600;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(rs.brief || rs.title)}</div>
                      <div style="font-size:11px;color:var(--dc-host-fg-3);">${esc(rs.projectType)}</div>
                    </div>
                    <span class="studio-badge">${rs.authoredBy === 'agent' ? 'AI Bespoke' : 'Starter'}</span>
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </main>
    `;

    root.appendChild(shell);

    const area = shell.querySelector<HTMLTextAreaElement>('#dc-new-brief-area');
    area?.addEventListener('input', () => {
      state.newProjectBrief = area.value;
    });
    shell.querySelectorAll<HTMLElement>('[data-new-ptype]').forEach((b) => {
      b.addEventListener('click', () => {
        state.newProjectType = b.getAttribute('data-new-ptype') || 'general';
        renderNewDesignComposer();
      });
    });
    shell.querySelector('#dc-new-design-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      submitRawBrief(area?.value || state.newProjectBrief, state.newProjectType, true);
    });
    shell.querySelectorAll<HTMLElement>('[data-resume-sid]').forEach((b) => {
      b.addEventListener('click', async () => {
        const sid = b.getAttribute('data-resume-sid') || undefined;
        if (!sid) return;
        const loaded = await transport.getSession(sid);
        if (loaded?.session) {
          state.session = loaded.session;
          state.recentSessions = loaded.recentSessions || state.recentSessions;
          state.cssVars = loaded.cssVars || {};
          state.contrast = loaded.contrast || null;
          state.scalePx = loaded.scalePx || null;
          state.viewMode = 'compare';
          syncGenerationPoller();
          render();
        }
      });
    });
    shell.querySelector('#btn-popout-new')?.addEventListener('click', () => {
      if (state.previewUrl) transport.openExternalPreview(state.previewUrl);
    });
  }

  function render() {
    if (!state.catalogs) {
      root.innerHTML = `<div style="padding:24px;color:var(--dc-host-fg-2);">Loading Design Copilot Studio...</div>`;
      return;
    }

    if (!state.session) {
      renderNewDesignComposer();
      return;
    }

    const shell = ensureShellMounted();
    const prevDrawer = shell.querySelector<HTMLElement>('#dc-drawer');
    const savedDrawerScroll = prevDrawer ? prevDrawer.scrollTop : 0;

    const opt = activeOption();
    ensureSelectedSection();
    const isCompare = state.viewMode === 'compare';
    const effectiveDrawerOpen = !isCompare && state.drawerOpen;
    const pages = opt.pages || [opt.page];
    const existingRoutes = new Set(pages.map((p: any) => p.route));
    const suggestedNextPages = (opt.inferredSiteMap || []).filter(
      (r: any) => !existingRoutes.has(r.route)
    );
    const briefVal = state.draftBrief !== null ? state.draftBrief : state.session.brief;

    const topbar = shell.querySelector<HTMLElement>('#dc-topbar')!;
    topbar.innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;flex:1;min-width:260px;max-width:650px;">
        <button class="btn" id="btn-new-design" type="button" title="Start a fresh design from scratch">+ New Design</button>
        <form class="brief-form" id="dc-brief-form" style="max-width:none;">
          <input class="text-input" id="dc-brief-input" type="text" value="${esc(briefVal)}" placeholder="Describe your app or website idea..." aria-label="Raw product brief" />
          <button class="btn btn-accent" type="submit">Generate 3</button>
        </form>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span class="studio-badge" title="Generation provenance">${state.session.authoredBy === 'agent' ? 'AI Bespoke' : state.session.generationStatus === 'generating' ? 'Waiting for AI...' : 'Starter Wireframe'}</span>
        ${
          state.liveToast
            ? `<span class="live-toast-pill" title="${esc(state.liveToast)}">${esc(state.liveToast)}</span>`
            : ''
        }
        ${
          isCompare
            ? `<button class="btn" id="btn-focus">Customise Selected →</button>`
            : `<button class="btn" id="btn-compare">← Compare All 3</button>`
        }
        <button class="btn" id="btn-wireframe" data-active="${Boolean(opt.page.grid.showWireframeOverlay)}">Wireframe Grid</button>
        ${
          transport.isMcpApp && state.previewUrl
            ? `<button class="btn" id="btn-popout">Pop Out</button>`
            : ''
        }
        ${
          !isCompare
            ? `<button class="btn" id="btn-drawer" data-active="${state.drawerOpen}">${state.drawerOpen ? 'Hide Panel' : 'Customise'}</button>`
            : ''
        }
      </div>
    `;

    const workspace = shell.querySelector<HTMLElement>('#dc-workspace')!;
    workspace.setAttribute('data-drawer', effectiveDrawerOpen ? 'open' : 'closed');

    const focusSlot = shell.querySelector<HTMLElement>('#dc-focus-bar-slot')!;
    const syncBannerHtml =
      state.session.generationStatus === 'generating'
        ? `<div class="agent-sync-banner">
            <div>
              <strong>${
                state.agentDispatchedAutomatically
                  ? 'Your Antigravity agent is crafting 3 bespoke options from scratch...'
                  : 'Ready for your Antigravity chat agent to design 3 bespoke options'
              }</strong>
              <span style="color:var(--dc-host-fg-2);margin-left:6px;">
                ${
                  state.agentDispatchedAutomatically
                    ? 'Starter layout shown meanwhile. This window updates live automatically as soon as open_studio runs.'
                    : 'Paste the prompt into an Antigravity chat tab. This window watches live and auto-updates when open_studio runs.'
                }
              </span>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              ${
                state.pendingAgentBriefPrompt
                  ? `<button class="btn btn-accent" type="button" id="btn-copy-agent-brief" style="height:26px;">Copy Prompt for Chat</button>`
                  : ''
              }
            </div>
          </div>`
        : '';

    focusSlot.innerHTML =
      syncBannerHtml +
      (!isCompare
        ? `<div class="focus-canvas-bar">
          <nav class="proto-picker" aria-label="Switch direction">
            ${state.session.options
              .map(
                (o: any, idx: number) =>
                  `<button class="proto-picker-item" data-pick-opt="${esc(o.id)}" data-active="${o.id === opt.id}">${idx + 1}. ${esc(o.label)}</button>`
              )
              .join('')}
          </nav>
          <div class="page-tabs">
            ${pages
              .map(
                (pg: any) =>
                  `<button class="btn" style="height:26px;font-size:11.5px;" data-switch-page="${esc(pg.pageId)}" data-switch-route="${esc(pg.route)}" data-active="${pg.pageId === opt.page.pageId}">${esc(pg.route)} · ${esc(pg.title)}</button>`
              )
              .join('')}
            ${suggestedNextPages
              .slice(0, 2)
              .map(
                (sp: any) =>
                  `<button class="btn" style="height:26px;font-size:11.5px;" data-add-page-route="${esc(sp.route)}" data-add-page-title="${esc(sp.title || sp.role)}" title="${esc(sp.compositionNote)}">+ ${esc(sp.route)}</button>`
              )
              .join('')}
            ${
              state.contrast
                ? `<span class="studio-badge" title="Live WCAG Contrast">Contrast ${state.contrast.bodyRatio}:1 (${esc(state.contrast.grade)})</span>`
                : ''
            }
          </div>
        </div>`
        : '');

    shell.querySelector('#btn-new-design')?.addEventListener('click', () => {
      startFreshComposer();
    });
    shell.querySelector('#btn-copy-agent-brief')?.addEventListener('click', async () => {
      if (state.pendingAgentBriefPrompt && navigator.clipboard) {
        await navigator.clipboard.writeText(state.pendingAgentBriefPrompt);
        state.liveToast = 'Copied prompt. Paste in chat; Studio will auto-update.';
        render();
      }
    });

    const briefInput = shell.querySelector<HTMLInputElement>('#dc-brief-input');
    briefInput?.addEventListener('input', () => {
      state.draftBrief = briefInput.value;
    });
    shell.querySelector('#dc-brief-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      submitRawBrief(briefInput?.value || '');
    });
    shell.querySelector('#btn-compare')?.addEventListener('click', () => {
      state.viewMode = 'compare';
      state.liveToast = 'Comparing all 3 directions';
      render();
    });
    shell.querySelector('#btn-focus')?.addEventListener('click', () => {
      state.viewMode = 'focus';
      state.drawerOpen = true;
      state.liveToast = `Customizing ${opt.label}`;
      render();
    });
    shell.querySelector('#btn-wireframe')?.addEventListener('click', () => {
      const nextWf = !opt.page.grid.showWireframeOverlay;
      applyMutation(
        'toggle-wireframe',
        { showWireframeOverlay: nextWf },
        {
          keepCompareView: isCompare,
          toast: nextWf ? 'Wireframe column guides ON' : 'Wireframe column guides OFF',
        }
      );
    });
    shell.querySelector('#btn-popout')?.addEventListener('click', () => {
      if (state.previewUrl) transport.openExternalPreview(state.previewUrl);
    });
    shell.querySelector('#btn-drawer')?.addEventListener('click', () => {
      state.drawerOpen = !state.drawerOpen;
      render();
    });

    shell.querySelectorAll<HTMLElement>('[data-pick-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        const oid = b.getAttribute('data-pick-opt');
        const picked = state.session.options.find((x: any) => x.id === oid);
        applyMutation(
          'select-option',
          { optionId: oid },
          { toast: `Switched to ${picked?.label || oid}` }
        );
      });
    });
    shell.querySelectorAll<HTMLElement>('[data-switch-page]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation(
          'switch-page',
          { pageId: b.getAttribute('data-switch-page') },
          { toast: `Page: ${b.getAttribute('data-switch-route') || b.textContent?.trim()}` }
        )
      );
    });
    shell.querySelectorAll<HTMLElement>('[data-add-page-route]').forEach((b) => {
      b.addEventListener('click', () => {
        const route = b.getAttribute('data-add-page-route');
        applyMutation(
          'add-page',
          { route, title: b.getAttribute('data-add-page-title') },
          { toast: `Composed companion page ${route} with distinct layout` }
        );
      });
    });

    renderStage();
    renderDrawerOnly(savedDrawerScroll);
  }

  function renderStage() {
    const vp = root.querySelector<HTMLElement>('#dc-stage-vp');
    if (!vp) return;
    const opt = activeOption();

    if (state.viewMode === 'compare') {
      const intro = document.createElement('div');
      intro.className = 'compare-intro';
      intro.innerHTML = `
        <div>
          <strong style="font-size:14px;">Pick a starting look that fits what you're building</strong>
          <span style="color:var(--dc-host-fg-2);margin-left:8px;">Each option pairs a different menu placement, page layout, font pairing, and color palette.</span>
        </div>
        <span class="studio-badge">Click any option to make it yours</span>
      `;

      const grid = document.createElement('div');
      grid.className = 'compare-grid';
      state.session.options.forEach((o: any, idx: number) => {
        const card = document.createElement('div');
        card.className = 'compare-card';
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('data-selected', String(o.id === opt.id));
        card.innerHTML = `
          <div class="compare-card-head">
            <div>
              <span class="kicker-label">Option ${idx + 1}</span>
              <div style="font-weight:600;font-size:13px;">${esc(o.label)}</div>
            </div>
            <span class="btn btn-accent" style="height:26px;font-size:11.5px;pointer-events:none;">Customise →</span>
          </div>
          <div class="compare-iframe-box"><iframe sandbox="allow-scripts" title="Preview ${idx + 1}"></iframe></div>
          <div class="compare-card-foot">
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <span class="studio-badge">${esc(o.system.navigation.name)}</span>
              <span class="studio-badge">${esc(o.page.grid.name || o.page.grid.pattern)}</span>
              <span class="studio-badge">${esc(o.system.typography.name)}</span>
            </div>
            <div>${esc(o.whyItWorks?.[0] || '')}</div>
          </div>
        `;
        card.querySelector('iframe')!.srcdoc = o.html;
        const choose = () => {
          state.viewMode = 'focus';
          state.drawerOpen = true;
          applyMutation(
            'select-option',
            { optionId: o.id },
            { toast: `Option ${idx + 1}: ${o.label}` }
          );
        };
        card.addEventListener('click', choose);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            choose();
          }
        });
        grid.appendChild(card);
      });

      vp.innerHTML = '';
      vp.appendChild(intro);
      vp.appendChild(grid);
      return;
    }

    const shouldScrollSec = state.pendingScrollToSection;
    state.pendingScrollToSection = false;

    const alreadyMountedIframe = vp.querySelector<HTMLIFrameElement>('.preview-iframe');
    const frameInnerHtml = extractFrameInner(opt.html);
    if (alreadyMountedIframe?.contentWindow && frameInnerHtml !== null) {
      alreadyMountedIframe.contentWindow.postMessage(
        {
          source: 'dc-studio',
          cssVars: state.cssVars,
          wireframe: Boolean(opt.page.grid.showWireframeOverlay),
          material: opt.system.brandStory.surfaceMaterial,
          hasDock: opt.system.navigation.style === 'floating-dock',
          gridPattern: opt.page.grid.pattern,
          navStyle: opt.system.navigation.style,
          latitude: opt.system.brandStory.artisticLatitude,
          bleed: opt.page.grid.bleed,
          frameInnerHtml,
          selectedSectionId: state.selectedSectionId,
          scrollIntoView: shouldScrollSec,
        },
        '*'
      );
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'preview-frame-wrap';
    wrap.style.background = state.cssVars['--dc-canvas'] || 'var(--dc-host-bg)';
    const ifr = document.createElement('iframe');
    ifr.className = 'preview-iframe';
    ifr.setAttribute('sandbox', 'allow-scripts');
    ifr.title = 'Live Interactive Design Canvas';
    const scrollTarget = state.previewScrollY;

    ifr.srcdoc = opt.html;
    ifr.addEventListener('load', () => {
      if (ifr.contentWindow) {
        ifr.contentWindow.postMessage(
          {
            source: 'dc-studio',
            scrollY: shouldScrollSec ? 0 : scrollTarget,
            selectedSectionId: state.selectedSectionId,
            scrollIntoView: shouldScrollSec,
          },
          '*'
        );
      }
    });
    wrap.appendChild(ifr);

    vp.innerHTML = '';
    vp.appendChild(wrap);
  }

  function renderDrawerOnly(restoreScrollTop?: number) {
    const drawer = root.querySelector<HTMLElement>('#dc-drawer');
    if (!drawer || !state.session || !state.catalogs || state.viewMode === 'compare') return;

    const scrollToRestore =
      typeof restoreScrollTop === 'number' ? restoreScrollTop : drawer.scrollTop;

    const opt = activeOption();
    const sec = ensureSelectedSection();
    const cats = state.catalogs;
    const pKey: PillarKey = state.activePillar;
    const subMode: SubMode = state.pillarModes[pKey];

    let html = '';

    // 1. Selected Section Contextual Editor (Click any block on the canvas!)
    if (sec) {
      const sections = opt.page.sections || [];
      const secIdx = sections.findIndex((s: any) => s.id === sec.id);
      const spec = cats.sectionCatalog.find((c: any) => c.kind === sec.kind);
      const hasBespokeVars = Array.isArray(sec.variantsHtml) && sec.variantsHtml.length > 1;
      const totalVars = hasBespokeVars ? sec.variantsHtml.length : (spec?.variants || [sec.variant]).length;
      const varPos = hasBespokeVars
        ? ((sec.variantIdx || 0) % sec.variantsHtml.length) + 1
        : Math.max(0, (spec?.variants || [sec.variant]).indexOf(sec.variant)) + 1;

      html += `
        <div class="section-inspector-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div>
              <div class="kicker-label">Editing section (${secIdx + 1} of ${sections.length})</div>
              <strong style="font-size:12.5px;">${esc(sec.label)}</strong>
            </div>
            <span class="studio-badge">${esc(friendlyVariant(sec.variant))}</span>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button class="btn btn-accent" id="sec-variant" style="flex:1;" title="Switch between layouts for this section">Try layout ${varPos}/${totalVars} ↻</button>
            <button class="btn" id="sec-up" title="Move section up" ${secIdx <= 0 ? 'disabled' : ''}>↑</button>
            <button class="btn" id="sec-down" title="Move section down" ${secIdx >= sections.length - 1 ? 'disabled' : ''}>↓</button>
            <button class="btn" id="sec-del" title="Remove section" ${sections.length <= 1 ? 'disabled' : ''}>Remove</button>
          </div>
          <form id="sec-prompt-form" style="display:flex;gap:5px;">
            <input class="text-input" id="sec-prompt-input" type="text" value="${esc(state.draftSectionPrompt)}" placeholder="Ask for a change in this section..." aria-label="Prompt this section" />
            <button class="btn" type="submit">Update</button>
          </form>
        </div>
      `;
    }

    // 2. Four Progressive Design Steps + Presets / Customise Switch
    html += `
      <div>
        <div class="pillar-tabs" role="tablist">
          <button class="seg-btn" data-pillar="layout" data-selected="${pKey === 'layout'}">1. Layout</button>
          <button class="seg-btn" data-pillar="typography" data-selected="${pKey === 'typography'}">2. Type</button>
          <button class="seg-btn" data-pillar="color" data-selected="${pKey === 'color'}">3. Color</button>
          <button class="seg-btn" data-pillar="brand" data-selected="${pKey === 'brand'}">4. Voice</button>
        </div>
      </div>
      <div class="mode-switch">
        <button class="seg-btn" data-submode="preset" data-selected="${subMode === 'preset'}">Preset</button>
        <button class="seg-btn" data-submode="customise" data-selected="${subMode === 'customise'}">Customise</button>
      </div>
    `;

    if (pKey === 'layout') {
      if (subMode === 'preset') {
        html += `
          <div class="field-label"><span>Menu style</span><span class="kicker-label">7 options</span></div>
          <div class="preset-list">
            ${cats.navigationPresets
              .map(
                (n: any) => `
              <button class="preset-card" data-nav-preset="${esc(n.id)}" data-nav-name="${esc(n.name)}" data-selected="${opt.system.navigation.style === n.style}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong>${esc(n.name)}</strong>
                  <span class="studio-badge">${esc(n.placement)}</span>
                </div>
                <div class="preset-note">${esc(n.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
          <div class="field-label" style="margin-top:4px;"><span>Page layout</span><span class="kicker-label">6 options</span></div>
          <div class="preset-list">
            ${cats.gridPresets
              .map(
                (g: any) => `
              <button class="preset-card" data-grid-preset="${esc(g.id)}" data-grid-name="${esc(g.name)}" data-selected="${opt.page.grid.presetId === g.id || (opt.page.grid.presetId !== 'custom' && opt.page.grid.pattern === g.pattern)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong>${esc(g.name)}</strong>
                  <span class="studio-badge">${esc(g.spacingRhythm)}</span>
                </div>
                <div class="preset-note">${esc(g.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
        `;
      } else {
        html += `
          <div class="field-row">
            <div class="field-label"><span>Sections on this page (click to jump)</span><span>${opt.page.sections.length} sections</span></div>
            <div class="preset-list">
              ${opt.page.sections
                .map(
                  (s: any, i: number) => `
                <div class="sec-stack-item" data-pick-sec="${esc(s.id)}" data-selected="${s.id === sec?.id}">
                  <span>${i + 1}. ${esc(s.label)}</span>
                  <span class="studio-badge">${esc(friendlyVariant(s.variant))}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Add a section below selected</span></div>
            <div style="display:flex;gap:6px;">
              <select class="select-input" id="sel-add-sec">
                ${cats.sectionCatalog
                  .filter((c: any) => c.kind !== 'navigation')
                  .map(
                    (c: any) =>
                      `<option value="${esc(c.kind)}" ${c.kind === state.addSectionKind ? 'selected' : ''}>${esc(c.label)}</option>`
                  )
                  .join('')}
              </select>
              <button class="btn btn-accent" id="btn-add-sec">+ Add</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Breathing Room (Whitespace)</span><span>${esc(opt.page.grid.spacingRhythm)}</span></div>
            <div class="pillar-tabs">
              ${['compact', 'balanced', 'airy', 'gallery']
                .map(
                  (r) =>
                    `<button class="seg-btn" data-grid-rhythm="${r}" data-selected="${opt.page.grid.spacingRhythm === r}">${r}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Column Gutter Spacing</span><span id="lbl-gutter">${opt.page.grid.gutterPx}px</span></div>
            <input type="range" min="0" max="44" step="4" value="${opt.page.grid.gutterPx}" id="rng-gutter" />
          </div>
        `;
      }
    } else if (pKey === 'typography') {
      const t = opt.system.typography;
      html += `<div class="field-label"><span>Typography & Reading Scale</span><span>${esc(t.name)}</span></div>`;
      if (subMode === 'preset') {
        html += `
          <div class="preset-list">
            ${cats.typographyPresets
              .map(
                (tp: any) => `
              <button class="preset-card" data-typo-preset="${esc(tp.id)}" data-typo-name="${esc(tp.name)}" data-selected="${t.presetId === tp.id}">
                <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">
                  <div style="display:flex;align-items:baseline;gap:8px;">
                    <span style="font-family:${esc(tp.fontDisplay)};font-size:20px;font-weight:${esc(tp.headingWeight)};line-height:1;">Aa</span>
                    <strong style="font-family:${esc(tp.fontDisplay)};font-size:14.5px;">${esc(tp.name)}</strong>
                  </div>
                  <span class="studio-badge">×${tp.scaleRatio}</span>
                </div>
                <div class="preset-note">${esc(tp.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
        `;
      } else {
        const closestScale = cats.scaleRatios.reduce((best: any, cur: any) =>
          Math.abs(cur.ratio - Number(t.scaleRatio)) < Math.abs(best.ratio - Number(t.scaleRatio))
            ? cur
            : best
        );
        html += `
          <div class="field-row">
            <div class="field-label"><span>Heading / Display Font</span></div>
            <select class="select-input" id="sel-font-display">
              ${cats.displayFonts
                .map(
                  (f: any) =>
                    `<option value="${esc(f.stack)}" ${t.fontDisplay === f.stack ? 'selected' : ''}>${esc(f.label)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Body Reading Font</span></div>
            <select class="select-input" id="sel-font-body">
              ${cats.bodyFonts
                .map(
                  (f: any) =>
                    `<option value="${esc(f.stack)}" ${t.fontBody === f.stack ? 'selected' : ''}>${esc(f.label)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Headline Size Jump (Scale Ratio)</span><span>×${t.scaleRatio}</span></div>
            <select class="select-input" id="sel-scale-ratio">
              ${cats.scaleRatios
                .map(
                  (sr: any) =>
                    `<option value="${sr.ratio}" ${sr.ratio === closestScale.ratio ? 'selected' : ''}>${esc(sr.label)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Paragraph Line Spacing</span><span id="lbl-leading">${t.leadingBody}</span></div>
            <input type="range" min="1.35" max="1.8" step="0.05" value="${t.leadingBody}" id="rng-leading" />
          </div>
          <div class="field-row">
            <div class="field-label"><span>Paragraph Width (Measure)</span><span id="lbl-measure">${t.measureCh}ch</span></div>
            <input type="range" min="46" max="78" step="2" value="${t.measureCh}" id="rng-measure" />
          </div>
        `;
      }
    } else if (pKey === 'color') {
      const c = opt.system.color;
      html += `<div class="field-label"><span>Color Theory & 60-30-10 Balance</span><span>${esc(c.harmonyRule)}</span></div>`;
      if (subMode === 'preset') {
        html += `
          <div class="preset-list">
            ${cats.colorPresets
              .map(
                (cp: any) => `
              <button class="preset-card" data-color-preset="${esc(cp.id)}" data-color-name="${esc(cp.name)}" data-selected="${c.presetId === cp.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="swatch-strip">
                      ${(cp.swatches || [])
                        .map((hex: string) => `<span class="swatch-chip" style="background:${esc(hex)};"></span>`)
                        .join('')}
                    </span>
                    <strong>${esc(cp.name)}</strong>
                  </div>
                  <span class="studio-badge">${esc(cp.polarity)}</span>
                </div>
                <div class="preset-note">${esc(cp.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
        `;
      } else {
        const accentPct = Number(c.accentWeightPct ?? 10);
        html += `
          <div class="color-budget-bar" title="60-30-10 Perceptual Color Balance">
            <div style="flex:6;background:${esc(state.cssVars['--dc-canvas'])};color:${esc(state.cssVars['--dc-ink'])};display:flex;align-items:center;padding-left:8px;">60% Canvas</div>
            <div style="flex:3;background:${esc(state.cssVars['--dc-surface-1'])};color:${esc(state.cssVars['--dc-ink'])};display:flex;align-items:center;padding-left:6px;">30% Card</div>
            <div style="flex:1.4;background:${esc(state.cssVars['--dc-accent'])};color:${esc(state.cssVars['--dc-accent-fg'])};display:flex;align-items:center;justify-content:center;">${accentPct}%</div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Surface Mode</span><span>${state.contrast ? `${state.contrast.bodyRatio}:1 · CTA ${state.contrast.ctaRatio}:1` : ''}</span></div>
            <div class="mode-switch">
              <button class="seg-btn" data-polarity="light" data-selected="${c.polarity === 'light'}">Light Mode</button>
              <button class="seg-btn" data-polarity="dark" data-selected="${c.polarity === 'dark'}">Dark Mode</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Color Wheel Harmony</span></div>
            <select class="select-input" id="sel-harmony">
              ${cats.harmonyRules
                .map(
                  (hr: any) =>
                    `<option value="${esc(hr.id)}" ${c.harmonyRule === hr.id ? 'selected' : ''}>${esc(hr.label)} - ${esc(hr.note)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Accent Color Hue</span><span id="lbl-hue">${c.primaryHue} deg</span></div>
            <input type="range" class="hue-slider" min="0" max="359" step="2" value="${c.primaryHue}" id="rng-hue" />
          </div>
          <div class="field-row">
            <div class="field-label"><span>Color Vibrancy (Chroma)</span><span id="lbl-chroma">${c.primaryChroma}</span></div>
            <input type="range" min="0.02" max="0.24" step="0.01" value="${c.primaryChroma}" id="rng-chroma" />
          </div>
          <div class="field-row">
            <div class="field-label"><span>Background tint</span></div>
            <select class="select-input" id="sel-neutral">
              ${cats.neutralTints
                .map(
                  (nt: string) =>
                    `<option value="${esc(nt)}" ${c.neutralTint === nt ? 'selected' : ''}>${esc(HUMAN_NEUTRAL_NAMES[nt] || nt)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>How much accent color</span></div>
            <div class="pillar-tabs" style="grid-template-columns:repeat(3,1fr);">
              <button class="seg-btn" data-accent-pct="6" data-selected="${accentPct <= 8}">Quiet (6%)</button>
              <button class="seg-btn" data-accent-pct="10" data-selected="${accentPct > 8 && accentPct < 14}">Balanced (10%)</button>
              <button class="seg-btn" data-accent-pct="16" data-selected="${accentPct >= 14}">Bold (16%)</button>
            </div>
          </div>
        `;
      }
    } else if (pKey === 'brand') {
      const b = opt.system.brandStory;
      const normTone =
        b.voiceTone === 'bold-poetic'
          ? 'story-editorial'
          : b.voiceTone === 'technical-exact'
            ? 'technical-crisp'
            : b.voiceTone === 'candid-crafted'
              ? 'plain-direct'
              : b.voiceTone;
      html += `<div class="field-label"><span>Brand & Story</span><span>${esc(b.name || 'Custom')}</span></div>`;
      if (subMode === 'preset') {
        html += `
          <div class="preset-list">
            ${cats.brandStoryPresets
              .map(
                (bp: any) => `
              <button class="preset-card" data-brand-preset="${esc(bp.id)}" data-brand-name="${esc(bp.name)}" data-selected="${b.presetId === bp.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong>${esc(bp.name)}</strong>
                </div>
                <div class="preset-note">${esc(bp.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
          <div class="section-inspector-box">
            <div class="kicker-label">Other pages planned for this site</div>
            ${(opt.inferredSiteMap || [])
              .map(
                (r: any) =>
                  `<div class="preset-note"><strong>${esc(r.title)} (${esc(r.route)})</strong>: ${esc(r.compositionNote)}</div>`
              )
              .join('')}
          </div>
        `;
      } else {
        html += `
          <div class="field-row">
            <div class="field-label"><span>Writing voice (updates preview copy)</span></div>
            <select class="select-input" id="sel-voice">
              <option value="plain-direct" ${normTone === 'plain-direct' ? 'selected' : ''}>Plain & direct (facts first)</option>
              <option value="warm-human" ${normTone === 'warm-human' ? 'selected' : ''}>Warm & conversational</option>
              <option value="story-editorial" ${normTone === 'story-editorial' ? 'selected' : ''}>Story & craft (magazine feel)</option>
              <option value="technical-crisp" ${normTone === 'technical-crisp' ? 'selected' : ''}>Exact specs & numbers</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Layout personality</span></div>
            <select class="select-input" id="sel-latitude">
              <option value="structured-craft" ${b.artisticLatitude === 'structured-craft' ? 'selected' : ''}>Clean & structured</option>
              <option value="expressive-asymmetric" ${b.artisticLatitude === 'expressive-asymmetric' ? 'selected' : ''}>Editorial & asymmetric</option>
              <option value="avant-garde-artistic" ${b.artisticLatitude === 'avant-garde-artistic' ? 'selected' : ''}>Bold & expressive</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Card surface feel</span></div>
            <select class="select-input" id="sel-material">
              <option value="hairline-ink" ${b.surfaceMaterial === 'hairline-ink' ? 'selected' : ''}>Crisp 1px borders</option>
              <option value="tonal-ground" ${b.surfaceMaterial === 'tonal-ground' ? 'selected' : ''}>Soft shaded cards (no borders)</option>
              <option value="ambient-depth" ${b.surfaceMaterial === 'ambient-depth' ? 'selected' : ''}>Gentle floating shadows</option>
              <option value="paper-grain" ${b.surfaceMaterial === 'paper-grain' ? 'selected' : ''}>Subtle paper grain</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Corner roundness</span><span id="lbl-radius">${b.cornerRadiusPx}px</span></div>
            <input type="range" min="0" max="24" step="2" value="${b.cornerRadiusPx}" id="rng-radius" />
          </div>
        `;
      }

      if (state.hardVetoes?.length > 0) {
        html += `
          <div class="section-inspector-box">
            <div class="kicker-label">Learned Global Rules (Applied Across Projects)</div>
            ${state.hardVetoes
              .map(
                (v: any) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;">
                <span>${esc(v.label || v.rule || v.id)}</span>
                <button class="btn" style="height:22px;padding:0 7px;font-size:10.5px;" data-remove-veto="${esc(v.id)}">Remove</button>
              </div>`
              )
              .join('')}
          </div>
        `;
      }
    }

    if (state.pendingVeto) {
      html += `
        <div class="section-inspector-box" style="border-color:var(--dc-host-accent);">
          <strong style="font-size:12px;">Repeated preference (3x): ${esc(state.pendingVeto.label)}</strong>
          <div class="preset-note">${esc(state.pendingVeto.rule)}</div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-accent" id="btn-veto-yes" style="flex:1;">Remember Globally</button>
            <button class="btn" id="btn-veto-no" style="flex:1;">This Project Only</button>
          </div>
        </div>
      `;
    }

    html += `
      <div class="lock-footer">
        <button class="btn btn-primary" id="btn-lock" ${state.busy ? 'disabled' : ''}>
          ${state.busy ? 'Saving...' : 'Lock & Build This Design'}
        </button>
        ${
          !transport.canSendMessage && state.pendingLockChatText
            ? `<button class="btn btn-accent" id="btn-copy-lock">Copy prompt for coding agent</button>`
            : ''
        }
        ${state.statusNote ? `<div class="status-note">${esc(state.statusNote)}</div>` : ''}
      </div>
    `;

    drawer.innerHTML = html;
    drawer.scrollTop = scrollToRestore;
    bindDrawerEvents(drawer, sec, opt);
  }

  function bindDrawerEvents(drawer: HTMLElement, sec: any, opt: any) {
    drawer.querySelector('#sec-variant')?.addEventListener('click', () => {
      if (sec) {
        applyMutation(
          'cycle-section-variant',
          { sectionId: sec.id },
          { toast: `Switched layout for ${sec.label}`, scrollToSection: true }
        );
      }
    });
    drawer.querySelector('#sec-up')?.addEventListener('click', () => {
      if (sec) {
        applyMutation(
          'move-section',
          { sectionId: sec.id, direction: 'up' },
          { toast: `Moved ${sec.label} up`, scrollToSection: true }
        );
      }
    });
    drawer.querySelector('#sec-down')?.addEventListener('click', () => {
      if (sec) {
        applyMutation(
          'move-section',
          { sectionId: sec.id, direction: 'down' },
          { toast: `Moved ${sec.label} down`, scrollToSection: true }
        );
      }
    });
    drawer.querySelector('#sec-del')?.addEventListener('click', () => {
      if (sec) {
        const sections = opt.page.sections || [];
        const idx = sections.findIndex((s: any) => s.id === sec.id);
        const neighbor = sections[idx + 1] || sections[idx - 1];
        state.selectedSectionId = neighbor?.id || null;
        applyMutation('delete-section', { sectionId: sec.id }, { toast: `Removed ${sec.label}` });
      }
    });

    const secPromptInput = drawer.querySelector<HTMLInputElement>('#sec-prompt-input');
    secPromptInput?.addEventListener('input', () => {
      state.draftSectionPrompt = secPromptInput.value;
    });
    drawer.querySelector('#sec-prompt-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      submitSectionPrompt(secPromptInput?.value || '');
    });

    drawer.querySelectorAll<HTMLElement>('[data-pillar]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activePillar = b.getAttribute('data-pillar') as PillarKey;
        renderDrawerOnly(0);
      });
    });
    drawer.querySelectorAll<HTMLElement>('[data-submode]').forEach((b) => {
      b.addEventListener('click', () => {
        state.pillarModes[state.activePillar] = b.getAttribute('data-submode') as SubMode;
        renderDrawerOnly(0);
      });
    });

    // 1. Layout events
    drawer.querySelectorAll<HTMLElement>('[data-nav-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation(
          'set-navigation',
          { presetId: b.getAttribute('data-nav-preset') },
          { toast: `Navigation: ${b.getAttribute('data-nav-name')}` }
        )
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-grid-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation(
          'set-grid',
          { presetId: b.getAttribute('data-grid-preset') },
          { toast: `Page Grid: ${b.getAttribute('data-grid-name')}` }
        )
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-pick-sec]').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedSectionId = el.getAttribute('data-pick-sec');
        postToPreviewIframe({ selectedSectionId: state.selectedSectionId, scrollIntoView: true });
        renderDrawerOnly();
      });
    });
    drawer.querySelector('#sel-add-sec')?.addEventListener('change', (e) => {
      state.addSectionKind = (e.target as HTMLSelectElement).value;
    });
    drawer.querySelector('#btn-add-sec')?.addEventListener('click', () => {
      applyMutation(
        'add-section',
        { kind: state.addSectionKind, afterSectionId: sec?.id },
        { toast: `Added new block to page`, scrollToSection: true }
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-grid-rhythm]').forEach((b) => {
      b.addEventListener('click', () => {
        const rhythm = b.getAttribute('data-grid-rhythm');
        applyMutation('set-grid', { spacingRhythm: rhythm }, { toast: `Breathing room: ${rhythm}` });
      });
    });

    const rngGutter = drawer.querySelector<HTMLInputElement>('#rng-gutter');
    rngGutter?.addEventListener('input', () => {
      const val = Number(rngGutter.value);
      const lbl = drawer.querySelector('#lbl-gutter');
      if (lbl) lbl.textContent = `${val}px`;
      postToPreviewIframe({ cssVars: { ...state.cssVars, '--dc-gutter': `${val}px` } });
    });
    rngGutter?.addEventListener('change', () => {
      const val = Number(rngGutter.value);
      applyMutation('set-grid', { gutterPx: val }, { toast: `Column gutter: ${val}px` });
    });

    // 2. Typography events
    drawer.querySelectorAll<HTMLElement>('[data-typo-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation(
          'set-typography',
          { presetId: b.getAttribute('data-typo-preset') },
          { toast: `Typography: ${b.getAttribute('data-typo-name')}` }
        )
      );
    });
    drawer.querySelector('#sel-font-display')?.addEventListener('change', (e) => {
      const sel = e.target as HTMLSelectElement;
      const label = sel.options[sel.selectedIndex]?.text || 'Custom Display';
      applyMutation('set-typography', { fontDisplay: sel.value }, { toast: `Heading font: ${label}` });
    });
    drawer.querySelector('#sel-font-body')?.addEventListener('change', (e) => {
      const sel = e.target as HTMLSelectElement;
      const label = sel.options[sel.selectedIndex]?.text || 'Custom Body';
      applyMutation('set-typography', { fontBody: sel.value }, { toast: `Body font: ${label}` });
    });
    drawer.querySelector('#sel-scale-ratio')?.addEventListener('change', (e) => {
      const val = Number((e.target as HTMLSelectElement).value);
      applyMutation('set-typography', { scaleRatio: val }, { toast: `Type scale jump: x${val}` });
    });

    const rngLeading = drawer.querySelector<HTMLInputElement>('#rng-leading');
    rngLeading?.addEventListener('input', () => {
      const val = rngLeading.value;
      const lbl = drawer.querySelector('#lbl-leading');
      if (lbl) lbl.textContent = val;
      postToPreviewIframe({
        cssVars: { ...state.cssVars, '--dc-leading-body': val, '--typeset-leading': val },
      });
    });
    rngLeading?.addEventListener('change', () => {
      const val = Number(rngLeading.value);
      applyMutation('set-typography', { leadingBody: val }, { toast: `Line spacing: ${val}` });
    });

    const rngMeasure = drawer.querySelector<HTMLInputElement>('#rng-measure');
    rngMeasure?.addEventListener('input', () => {
      const val = rngMeasure.value;
      const lbl = drawer.querySelector('#lbl-measure');
      if (lbl) lbl.textContent = `${val}ch`;
      postToPreviewIframe({ cssVars: { ...state.cssVars, '--typeset-measure': `${val}ch` } });
    });
    rngMeasure?.addEventListener('change', () => {
      const val = Number(rngMeasure.value);
      applyMutation('set-typography', { measureCh: val }, { toast: `Reading width: ${val}ch` });
    });

    // 3. Color Theory events
    drawer.querySelectorAll<HTMLElement>('[data-color-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation(
          'set-color',
          { presetId: b.getAttribute('data-color-preset') },
          { toast: `Palette: ${b.getAttribute('data-color-name')}` }
        )
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-polarity]').forEach((b) => {
      b.addEventListener('click', () => {
        const pol = b.getAttribute('data-polarity');
        applyMutation('set-color', { polarity: pol }, { toast: `Switched to ${pol} surface mode` });
      });
    });
    drawer.querySelector('#sel-harmony')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      applyMutation('set-color', { harmonyRule: val }, { toast: `Color harmony: ${val}` });
    });

    const rngHue = drawer.querySelector<HTMLInputElement>('#rng-hue');
    const rngChroma = drawer.querySelector<HTMLInputElement>('#rng-chroma');
    const streamLiveAccent = () => {
      const h = Number(rngHue?.value ?? opt.system.color.primaryHue);
      const ch = Number(rngChroma?.value ?? opt.system.color.primaryChroma);
      const isDark = opt.system.color.polarity === 'dark';
      const liveAccent = clientOklchToHex(isDark ? 0.68 : 0.5, ch, h);
      const liveSoft = clientOklchToHex(isDark ? 0.26 : 0.93, Math.min(0.05, ch * 0.35), h);
      postToPreviewIframe({
        cssVars: {
          ...state.cssVars,
          '--dc-accent': liveAccent,
          '--dc-accent-soft': liveSoft,
        },
      });
    };
    rngHue?.addEventListener('input', () => {
      const lbl = drawer.querySelector('#lbl-hue');
      if (lbl) lbl.textContent = `${rngHue.value} deg`;
      streamLiveAccent();
    });
    rngHue?.addEventListener('change', () => {
      const val = Number(rngHue.value);
      applyMutation('set-color', { primaryHue: val }, { toast: `Accent hue: ${val} deg` });
    });
    rngChroma?.addEventListener('input', () => {
      const lbl = drawer.querySelector('#lbl-chroma');
      if (lbl) lbl.textContent = rngChroma.value;
      streamLiveAccent();
    });
    rngChroma?.addEventListener('change', () => {
      const val = Number(rngChroma.value);
      applyMutation('set-color', { primaryChroma: val }, { toast: `Color vibrancy: ${val}` });
    });

    drawer.querySelector('#sel-neutral')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      applyMutation('set-color', { neutralTint: val }, { toast: `Background warmth: ${val}` });
    });
    drawer.querySelectorAll<HTMLElement>('[data-accent-pct]').forEach((b) => {
      b.addEventListener('click', () => {
        const pct = Number(b.getAttribute('data-accent-pct'));
        applyMutation('set-color', { accentWeightPct: pct }, { toast: `Accent budget: ${pct}%` });
      });
    });

    // 4. Brand & Story events
    drawer.querySelectorAll<HTMLElement>('[data-brand-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation(
          'set-brand',
          { presetId: b.getAttribute('data-brand-preset') },
          { toast: `Brand posture: ${b.getAttribute('data-brand-name')}` }
        )
      );
    });
    drawer.querySelector('#sel-latitude')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      applyMutation('set-brand', { artisticLatitude: val }, { toast: `Artistic freedom: ${val}` });
    });
    drawer.querySelector('#sel-material')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      applyMutation('set-brand', { surfaceMaterial: val }, { toast: `Surface material: ${val}` });
    });
    drawer.querySelector('#sel-voice')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      applyMutation('set-brand', { voiceTone: val }, { toast: `Copy voice updated: ${val}` });
    });

    const rngRadius = drawer.querySelector<HTMLInputElement>('#rng-radius');
    rngRadius?.addEventListener('input', () => {
      const rad = Number(rngRadius.value);
      const lbl = drawer.querySelector('#lbl-radius');
      if (lbl) lbl.textContent = `${rad}px`;
      postToPreviewIframe({
        cssVars: {
          ...state.cssVars,
          '--dc-radius-sm': `${Math.max(0, Math.round(rad * 0.65))}px`,
          '--dc-radius-md': `${rad}px`,
          '--dc-radius-lg': `${Math.round(rad * 1.5)}px`,
        },
      });
    });
    rngRadius?.addEventListener('change', () => {
      const rad = Number(rngRadius.value);
      applyMutation('set-brand', { cornerRadiusPx: rad }, { toast: `Corner roundness: ${rad}px` });
    });

    drawer.querySelectorAll<HTMLElement>('[data-remove-veto]').forEach((b) => {
      b.addEventListener('click', async () => {
        const ruleId = b.getAttribute('data-remove-veto');
        if (!ruleId) return;
        const res = await transport.removeVeto(ruleId);
        state.hardVetoes = res?.hardVetoes || [];
        state.liveToast = `Removed global rule: ${ruleId}`;
        renderDrawerOnly();
      });
    });

    drawer.querySelector('#btn-veto-yes')?.addEventListener('click', async () => {
      if (!state.pendingVeto) return;
      const ruleId = state.pendingVeto.ruleId;
      const chatText = state.pendingLockChatText;
      state.pendingVeto = null;
      const res = await transport.confirmVeto(ruleId, true);
      state.hardVetoes = res?.hardVetoes || state.hardVetoes;
      await finalizeLockHandoff(chatText);
    });
    drawer.querySelector('#btn-veto-no')?.addEventListener('click', async () => {
      if (!state.pendingVeto) return;
      const ruleId = state.pendingVeto.ruleId;
      const chatText = state.pendingLockChatText;
      state.pendingVeto = null;
      await transport.confirmVeto(ruleId, false);
      await finalizeLockHandoff(chatText);
    });

    drawer.querySelector('#btn-lock')?.addEventListener('click', () => handleLock());
    drawer.querySelector('#btn-copy-lock')?.addEventListener('click', async () => {
      if (state.pendingLockChatText && navigator.clipboard) {
        await navigator.clipboard.writeText(state.pendingLockChatText);
        state.statusNote = 'Copied build mandate to clipboard.';
        renderDrawerOnly();
      }
    });
  }

  return {
    async load(sessionId?: string) {
      const payload = await transport.getSession(sessionId);
      if (payload) {
        state.session = payload.session || null;
        state.recentSessions = payload.recentSessions || [];
        state.catalogs = payload.catalogs;
        state.hardVetoes = payload.hardVetoes || [];
        state.cssVars = payload.cssVars || {};
        state.contrast = payload.contrast || null;
        state.scalePx = payload.scalePx || null;
        state.previewUrl = payload.previewUrl || '';
        syncGenerationPoller();
        render();
      }
    },
  };
}

function esc(s: any) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
