export interface StudioTransport {
  isMcpApp: boolean;
  canSendMessage: boolean;
  getSession(sessionId?: string): Promise<any>;
  updateDials(payload: any): Promise<any>;
  lockDesign(sessionId: string): Promise<any>;
  confirmVeto(ruleId: string, accept: boolean): Promise<any>;
  removeVeto(ruleId: string): Promise<any>;
  sendChatLockMessage(text: string): Promise<boolean>;
  openExternalPreview(url: string): Promise<void>;
}

const DIAL_SPECS = [
  {
    key: 'breathingRoom',
    title: 'Breathing Room',
    hint: 'Spacing density',
    stops: [
      { id: 'dense', label: 'Dense' },
      { id: 'balanced', label: 'Balanced' },
      { id: 'airy', label: 'Airy' },
    ],
  },
  {
    key: 'cornerFeel',
    title: 'Corner Feel',
    hint: 'Card & button radius',
    stops: [
      { id: 'sharp', label: 'Sharp' },
      { id: 'crisp', label: 'Crisp' },
      { id: 'soft', label: 'Soft' },
    ],
  },
  {
    key: 'surfaceDepth',
    title: 'Surface Depth',
    hint: 'Borders vs elevation',
    stops: [
      { id: 'flat-hairlines', label: 'Hairlines' },
      { id: 'subtle-contrast', label: 'Contrast' },
      { id: 'soft-shadows', label: 'Shadows' },
    ],
  },
  {
    key: 'typePersonality',
    title: 'Type Personality',
    hint: 'Font voice',
    stops: [
      { id: 'precision-tech', label: 'Tech' },
      { id: 'editorial-serif-sans', label: 'Editorial' },
      { id: 'friendly-humanist', label: 'Human' },
      { id: 'mono-engineered', label: 'Mono' },
    ],
  },
  {
    key: 'accentRestraint',
    title: 'Accent Restraint',
    hint: 'Color budget',
    stops: [
      { id: 'strict-signal', label: '90% Mono' },
      { id: 'balanced', label: 'Balanced' },
      { id: 'expressive', label: 'Expressive' },
    ],
  },
];

const ZONE_LABELS: Record<string, string> = {
  header: 'Header',
  'hero-metric': 'Focal Stage',
  'data-row': 'Data / List',
  'action-bar': 'Primary CTA',
};

function buildPreviewSrcdoc(rawHtml: string, cssVars: Record<string, string>, zoneVariants: Record<string, string>) {
  const varsCss = Object.entries(cssVars || {})
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ');
  const injectStyle = `<style id="dc-live-vars">:root { ${varsCss} }</style>`;
  const injectScript = `<script>
    (function() {
      const variants = ${JSON.stringify(zoneVariants || {})};
      function applyVariants(map) {
        Object.keys(map).forEach(function(zone) {
          const target = map[zone];
          document.querySelectorAll('[data-dc-zone="' + zone + '"] [data-dc-variant-item]').forEach(function(el) {
            if (el.getAttribute('data-dc-variant-item') === target) {
              el.setAttribute('data-active-variant', 'true');
            } else {
              el.removeAttribute('data-active-variant');
            }
          });
        });
      }
      document.addEventListener('DOMContentLoaded', function() { applyVariants(variants); });
      window.addEventListener('message', function(ev) {
        if (!ev.data || ev.data.source !== 'dc-studio') return;
        if (ev.data.cssVars) {
          const st = document.getElementById('dc-live-vars');
          if (st) {
            st.textContent = ':root { ' + Object.entries(ev.data.cssVars).map(function(e){ return e[0] + ': ' + e[1] + ';'; }).join(' ') + ' }';
          }
        }
        if (ev.data.zoneVariants) {
          applyVariants(ev.data.zoneVariants);
        }
      });
    })();
  </script>`;

  if (/<\/head>/i.test(rawHtml)) {
    return rawHtml.replace(/<\/head>/i, `${injectStyle}${injectScript}</head>`);
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${injectStyle}${injectScript}</head><body>${rawHtml}</body></html>`;
}

export function createStudioController(root: HTMLElement, transport: StudioTransport) {
  let state: any = {
    viewMode: 'focus', // 'focus' | 'compare'
    drawerOpen: true,
    showVetoes: false,
    session: null,
    grammars: [],
    hardVetoes: [],
    cssVars: {},
    previewUrl: '',
    pendingVeto: null,
    pendingLockChatText: '',
    statusNote: '',
    locking: false,
  };

  let loadedIframeOptionId: string | null = null;

  function activeOption() {
    if (!state.session) return null;
    return (
      state.session.options.find((o: any) => o.id === state.session.selectedOptionId) ||
      state.session.options[0]
    );
  }

  function pushLiveVarsToIframe() {
    const iframe = root.querySelector<HTMLIFrameElement>('#dc-focus-iframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        {
          source: 'dc-studio',
          cssVars: state.cssVars,
          zoneVariants: state.session?.zoneVariants || {},
        },
        '*'
      );
    }
  }

  async function selectOption(optionId: string) {
    if (!state.session) return;
    state.session.selectedOptionId = optionId;
    loadedIframeOptionId = null;
    const res = await transport.updateDials({
      sessionId: state.session.sessionId,
      selectedOptionId: optionId,
    });
    if (res) {
      state.session.activeGrammarId = res.activeGrammarId;
      state.session.dials = res.dials;
      state.cssVars = res.cssVars;
    }
    render();
  }

  async function selectGrammar(grammarId: string) {
    if (!state.session) return;
    state.session.activeGrammarId = grammarId;
    const res = await transport.updateDials({
      sessionId: state.session.sessionId,
      activeGrammarId: grammarId,
    });
    if (res) {
      state.session.dials = res.dials;
      state.cssVars = res.cssVars;
    }
    render(true);
  }

  async function setDial(dialKey: string, stopId: string) {
    if (!state.session) return;
    const nextDials = { ...(state.session.dials || {}), [dialKey]: stopId };
    state.session.dials = nextDials;
    const res = await transport.updateDials({
      sessionId: state.session.sessionId,
      dials: { [dialKey]: stopId },
    });
    if (res && res.cssVars) {
      state.cssVars = res.cssVars;
    }
    render(true);
  }

  async function cycleZone(zoneId: string) {
    if (!state.session) return;
    const order = ['v1', 'v2', 'v3'];
    const cur = state.session.zoneVariants?.[zoneId] || 'v1';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    state.session.zoneVariants = { ...(state.session.zoneVariants || {}), [zoneId]: next };
    await transport.updateDials({
      sessionId: state.session.sessionId,
      zoneVariants: { [zoneId]: next },
    });
    render(true);
  }

  async function handleLock() {
    if (!state.session || state.locking) return;
    state.locking = true;
    state.statusNote = 'Exporting DESIGN.md and tokens.css...';
    render(true);

    try {
      const locked = await transport.lockDesign(state.session.sessionId);
      state.hardVetoes = locked.hardVetoes || state.hardVetoes;
      if (locked.pendingVetoCandidate) {
        state.pendingVeto = locked.pendingVetoCandidate;
        state.pendingLockChatText = locked.chatInstruction;
        state.statusNote = `Saved DESIGN.md & tokens.css. Confirm your 3x preference rule below to finish.`;
        state.locking = false;
        render(true);
        return;
      }
      await finalizeLockHandoff(locked.chatInstruction, locked.designMdPath);
    } catch (err: any) {
      state.statusNote = `Lock failed: ${err?.message || String(err)}`;
      state.locking = false;
      render(true);
    }
  }

  async function finalizeLockHandoff(chatInstruction: string, designMdPath?: string) {
    state.locking = false;
    const sent = await transport.sendChatLockMessage(chatInstruction);
    if (sent) {
      state.statusNote = 'Locked and sent instructions to chat. Building Stage 3 production UI...';
    } else {
      state.statusNote = `Locked to ${designMdPath || 'DESIGN.md'}. Click "Copy Prompt" to paste into your coding agent.`;
      state.pendingLockChatText = chatInstruction;
    }
    render(true);
  }

  async function resolveVetoPrompt(accept: boolean) {
    if (!state.pendingVeto) return;
    const ruleId = state.pendingVeto.ruleId;
    const chatText = state.pendingLockChatText;
    const res = await transport.confirmVeto(ruleId, accept);
    state.hardVetoes = res?.hardVetoes || state.hardVetoes;
    state.pendingVeto = null;
    await finalizeLockHandoff(chatText);
  }

  window.addEventListener('keydown', (e) => {
    if (!state.session || ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName || '')) return;
    if (e.key === '1' && state.session.options[0]) selectOption(state.session.options[0].id);
    if (e.key === '2' && state.session.options[1]) selectOption(state.session.options[1].id);
    if (e.key === '3' && state.session.options[2]) selectOption(state.session.options[2].id);
    if (e.key.toLowerCase() === 'r') {
      loadedIframeOptionId = null;
      render();
    }
  });

  function render(preserveFocusIframe = false) {
    if (!state.session) {
      root.innerHTML = `<div style="padding:24px;color:var(--dc-host-fg-2);">Loading Design Copilot Studio...</div>`;
      return;
    }

    const opt = activeOption();
    const existingFocusIframe = preserveFocusIframe
      ? root.querySelector<HTMLIFrameElement>('#dc-focus-iframe')
      : null;

    if (preserveFocusIframe && existingFocusIframe && state.viewMode === 'focus' && loadedIframeOptionId === opt.id) {
      pushLiveVarsToIframe();
      renderControlsOnly();
      renderMentorOnly();
      return;
    }

    const shell = document.createElement('div');
    shell.className = 'studio-shell';

    shell.innerHTML = `
      <header class="studio-topbar">
        <div class="studio-title-group">
          <span class="studio-title">${escapeHtml(state.session.title)}</span>
          <span class="studio-badge">${escapeHtml(state.session.mode === 'existing-repo' ? 'Existing Repo' : 'Greenfield')} · ${escapeHtml(state.session.projectType)}</span>
        </div>
        <div class="studio-actions">
          <button class="btn" id="btn-view-compare" data-active="${state.viewMode === 'compare'}">Compare 3</button>
          <button class="btn" id="btn-view-focus" data-active="${state.viewMode === 'focus'}">Focus Stage</button>
          <button class="btn" id="btn-vetoes" data-active="${state.showVetoes}">Vetoes (${state.hardVetoes.length})</button>
          ${state.previewUrl ? `<button class="btn" id="btn-popout">Pop Out</button>` : ''}
          <button class="btn" id="btn-toggle-drawer" data-active="${state.drawerOpen}">Dials</button>
        </div>
      </header>
      <div class="studio-workspace" data-drawer="${state.drawerOpen ? 'open' : 'closed'}">
        <div class="studio-stage-col">
          <div class="stage-viewport" id="dc-stage-viewport"></div>
          <div class="mentor-bar" id="dc-mentor-bar"></div>
        </div>
        <aside class="studio-drawer" id="dc-controls-drawer"></aside>
      </div>
    `;

    root.innerHTML = '';
    root.appendChild(shell);

    bindTopbarEvents();
    renderStageViewport();
    renderMentorOnly();
    renderControlsOnly();
  }

  function bindTopbarEvents() {
    root.querySelector('#btn-view-compare')?.addEventListener('click', () => {
      state.viewMode = 'compare';
      loadedIframeOptionId = null;
      render();
    });
    root.querySelector('#btn-view-focus')?.addEventListener('click', () => {
      state.viewMode = 'focus';
      loadedIframeOptionId = null;
      render();
    });
    root.querySelector('#btn-vetoes')?.addEventListener('click', () => {
      state.showVetoes = !state.showVetoes;
      renderControlsOnly();
    });
    root.querySelector('#btn-toggle-drawer')?.addEventListener('click', () => {
      state.drawerOpen = !state.drawerOpen;
      const ws = root.querySelector('.studio-workspace');
      ws?.setAttribute('data-drawer', state.drawerOpen ? 'open' : 'closed');
      root.querySelector('#btn-toggle-drawer')?.setAttribute('data-active', String(state.drawerOpen));
    });
    root.querySelector('#btn-popout')?.addEventListener('click', () => {
      if (state.previewUrl) transport.openExternalPreview(state.previewUrl);
    });
  }

  function renderStageViewport() {
    const vp = root.querySelector<HTMLElement>('#dc-stage-viewport');
    if (!vp || !state.session) return;
    const opt = activeOption();

    if (state.viewMode === 'compare') {
      const grid = document.createElement('div');
      grid.className = 'compare-grid';
      state.session.options.forEach((o: any, idx: number) => {
        const g = state.grammars.find((x: any) => x.id === o.grammarId) || state.grammars[0];
        const card = document.createElement('div');
        card.className = 'compare-card';
        card.setAttribute('data-selected', String(o.id === opt.id));
        card.innerHTML = `
          <div class="compare-card-head">
            <strong style="font-size:12px;">${idx + 1}. ${escapeHtml(o.label)}</strong>
            <span class="studio-badge">${escapeHtml(g ? g.name : o.grammarId)}</span>
          </div>
          <div class="compare-iframe-box"><iframe sandbox="allow-scripts"></iframe></div>
          <div class="compare-card-foot">
            <div style="color:var(--dc-host-fg);font-weight:500;">${escapeHtml(o.signatureHook)}</div>
            <div>${escapeHtml((o.whyItWorks && o.whyItWorks[0]) || '')}</div>
          </div>
        `;
        const ifr = card.querySelector('iframe')!;
        const optVars = o.id === opt.id ? state.cssVars : buildQuickGrammarVars(g);
        ifr.srcdoc = buildPreviewSrcdoc(o.html || '', optVars, state.session.zoneVariants);
        card.addEventListener('click', () => {
          state.viewMode = 'focus';
          selectOption(o.id);
        });
        grid.appendChild(card);
      });
      vp.innerHTML = '';
      vp.appendChild(grid);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'preview-frame-wrap';
    const iframe = document.createElement('iframe');
    iframe.id = 'dc-focus-iframe';
    iframe.className = 'preview-iframe';
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.srcdoc = buildPreviewSrcdoc(opt.html || '', state.cssVars, state.session.zoneVariants);
    loadedIframeOptionId = opt.id;
    wrap.appendChild(iframe);

    const picker = document.createElement('nav');
    picker.className = 'proto-picker';
    picker.setAttribute('aria-label', 'Prototype variants');
    state.session.options.forEach((o: any, i: number) => {
      const btn = document.createElement('button');
      btn.className = 'proto-picker-item';
      btn.setAttribute('data-active', String(o.id === opt.id));
      btn.textContent = `${i + 1}. ${o.label}`;
      btn.addEventListener('click', () => selectOption(o.id));
      picker.appendChild(btn);
    });
    const div = document.createElement('span');
    div.className = 'proto-picker-divider';
    picker.appendChild(div);
    const replay = document.createElement('button');
    replay.className = 'proto-picker-item proto-picker-replay';
    replay.title = 'Replay interactions (R)';
    replay.textContent = '↻';
    replay.addEventListener('click', () => {
      loadedIframeOptionId = null;
      render();
    });
    picker.appendChild(replay);
    wrap.appendChild(picker);

    vp.innerHTML = '';
    vp.appendChild(wrap);
  }

  function renderMentorOnly() {
    const bar = root.querySelector<HTMLElement>('#dc-mentor-bar');
    if (!bar || !state.session) return;
    const opt = activeOption();
    const activeG = state.grammars.find((g: any) => g.id === state.session.activeGrammarId);
    const lines =
      activeG && activeG.id !== opt.grammarId ? activeG.whyItWorks : opt.whyItWorks || [];

    bar.innerHTML = `
      <div class="mentor-head">
        <span class="mentor-label">Why This Works · ${escapeHtml(opt.topology)} + ${escapeHtml(activeG ? activeG.name : state.session.activeGrammarId)}</span>
        <span class="studio-badge">Hook: ${escapeHtml(opt.signatureHook)}</span>
      </div>
      <div class="mentor-lines">
        ${(lines || []).slice(0, 2).map((l: string) => `<div>• ${escapeHtml(l)}</div>`).join('')}
      </div>
    `;
  }

  function renderControlsOnly() {
    const drawer = root.querySelector<HTMLElement>('#dc-controls-drawer');
    if (!drawer || !state.session) return;

    const dials = state.session.dials || {};
    const zones = activeOption()?.zones || ['header', 'hero-metric', 'data-row', 'action-bar'];

    let html = '';

    if (state.showVetoes) {
      html += `<div class="control-group">
        <div class="control-header"><span class="control-title">Global Hard Vetoes</span><span class="control-hint">Applies everywhere</span></div>
        ${
          state.hardVetoes.length === 0
            ? `<div class="status-note">No permanent vetoes yet. Dial out any pattern 3 sessions in a row to promote one.</div>`
            : state.hardVetoes
                .map(
                  (v: any) => `<div class="zone-btn"><span>${escapeHtml(v.label || v.id)}</span><button class="btn" data-remove-veto="${escapeHtml(v.id)}" style="height:22px;padding:0 6px;">Remove</button></div>`
                )
                .join('')
        }
      </div>`;
    }

    html += `
      <div class="control-group">
        <div class="control-header">
          <span class="control-title">Design Grammar</span>
          <span class="control-hint">Mix onto layout</span>
        </div>
        <div class="grammar-grid">
          ${state.grammars
            .map(
              (g: any) => `
            <button class="grammar-chip" data-grammar-id="${escapeHtml(g.id)}" data-selected="${g.id === state.session.activeGrammarId}">
              <span class="swatch-dot" style="background:${escapeHtml(g.tokens.canvas)};box-shadow:inset 0 0 0 3px ${escapeHtml(g.tokens.accent)};"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(g.name)}</span>
            </button>`
            )
            .join('')}
        </div>
      </div>
    `;

    for (const spec of DIAL_SPECS) {
      const currentVal = dials[spec.key];
      html += `
        <div class="control-group">
          <div class="control-header">
            <span class="control-title">${escapeHtml(spec.title)}</span>
            <span class="control-hint">${escapeHtml(spec.hint)}</span>
          </div>
          <div class="segmented">
            ${spec.stops
              .map(
                (st) => `
              <button class="seg-btn" data-dial-key="${spec.key}" data-dial-val="${st.id}" data-selected="${currentVal === st.id}">
                ${escapeHtml(st.label)}
              </button>`
              )
              .join('')}
          </div>
        </div>
      `;
    }

    html += `
      <div class="control-group">
        <div class="control-header">
          <span class="control-title">Component Swapper</span>
          <span class="control-hint">Click to cycle v1-v3</span>
        </div>
        <div class="zone-list">
          ${zones
            .map((z: string) => {
              const cur = state.session.zoneVariants?.[z] || 'v1';
              return `<button class="zone-btn" data-zone-id="${escapeHtml(z)}">
                <span>${escapeHtml(ZONE_LABELS[z] || z)}</span>
                <span class="studio-badge">${escapeHtml(cur)}</span>
              </button>`;
            })
            .join('')}
        </div>
      </div>
    `;

    if (state.pendingVeto) {
      html += `
        <div class="veto-banner">
          <strong style="font-size:12px;">Repeated preference (3x): ${escapeHtml(state.pendingVeto.label)}</strong>
          <div class="status-note">${escapeHtml(state.pendingVeto.rule)}</div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-primary" id="btn-veto-yes" style="flex:1;height:28px;">Ban Globally</button>
            <button class="btn" id="btn-veto-no" style="flex:1;">This Project Only</button>
          </div>
        </div>
      `;
    }

    html += `
      <div class="lock-footer">
        <button class="btn btn-primary" id="btn-lock-design" ${state.locking ? 'disabled' : ''}>
          ${state.locking ? 'Locking...' : 'Lock & Build'}
        </button>
        ${
          !transport.canSendMessage && state.pendingLockChatText
            ? `<button class="btn" id="btn-copy-prompt">Copy Stage-3 Build Prompt</button>`
            : ''
        }
        ${state.statusNote ? `<div class="status-note">${escapeHtml(state.statusNote)}</div>` : ''}
      </div>
    `;

    drawer.innerHTML = html;

    drawer.querySelectorAll<HTMLElement>('[data-grammar-id]').forEach((el) => {
      el.addEventListener('click', () => selectGrammar(el.getAttribute('data-grammar-id')!));
    });
    drawer.querySelectorAll<HTMLElement>('[data-dial-key]').forEach((el) => {
      el.addEventListener('click', () =>
        setDial(el.getAttribute('data-dial-key')!, el.getAttribute('data-dial-val')!)
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-zone-id]').forEach((el) => {
      el.addEventListener('click', () => cycleZone(el.getAttribute('data-zone-id')!));
    });
    drawer.querySelectorAll<HTMLElement>('[data-remove-veto]').forEach((el) => {
      el.addEventListener('click', async () => {
        const id = el.getAttribute('data-remove-veto')!;
        const res = await transport.removeVeto(id);
        state.hardVetoes = res?.hardVetoes || [];
        renderControlsOnly();
      });
    });
    drawer.querySelector('#btn-veto-yes')?.addEventListener('click', () => resolveVetoPrompt(true));
    drawer.querySelector('#btn-veto-no')?.addEventListener('click', () => resolveVetoPrompt(false));
    drawer.querySelector('#btn-lock-design')?.addEventListener('click', () => handleLock());
    drawer.querySelector('#btn-copy-prompt')?.addEventListener('click', async () => {
      if (state.pendingLockChatText && navigator.clipboard) {
        await navigator.clipboard.writeText(state.pendingLockChatText);
        state.statusNote = 'Copied Stage-3 prompt to clipboard.';
        renderControlsOnly();
      }
    });
  }

  function buildQuickGrammarVars(g: any): Record<string, string> {
    if (!g || !g.tokens) return state.cssVars;
    const t = g.tokens;
    return {
      ...state.cssVars,
      '--dc-canvas': t.canvas,
      '--dc-surface-1': t.surface1,
      '--dc-surface-2': t.surface2,
      '--dc-surface-3': t.surface3,
      '--dc-ink': t.ink,
      '--dc-ink-secondary': t.inkSecondary,
      '--dc-ink-muted': t.inkMuted,
      '--dc-hairline': t.hairline,
      '--dc-accent': t.accent,
      '--dc-accent-fg': t.accentForeground,
      '--dc-font-display': t.fontDisplay,
      '--dc-font-body': t.fontBody,
      '--dc-radius-sm': t.radiusSm,
      '--dc-radius-md': t.radiusMd,
      '--dc-shadow-md': t.shadowMd || 'none',
    };
  }

  return {
    async load(sessionId?: string) {
      const payload = await transport.getSession(sessionId);
      if (payload) {
        state.session = payload.session;
        state.grammars = payload.grammars || [];
        state.hardVetoes = payload.hardVetoes || [];
        state.cssVars = payload.cssVars || {};
        state.previewUrl = payload.previewUrl || '';
        loadedIframeOptionId = null;
        render();
      }
    },
  };
}

function escapeHtml(s: any) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
