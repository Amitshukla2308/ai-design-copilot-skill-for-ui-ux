export interface StudioTransport {
  isMcpApp: boolean;
  canSendMessage: boolean;
  getSession(sessionId?: string): Promise<any>;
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

export function createStudioController(root: HTMLElement, transport: StudioTransport) {
  let state: any = {
    viewMode: 'compare', // starts on Compare 3 from raw input; clicking any card enters Focus Stage!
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
    session: null,
    catalogs: null,
    hardVetoes: [],
    cssVars: {},
    contrast: null,
    scalePx: null,
    previewUrl: '',
    pendingVeto: null,
    pendingLockChatText: '',
    statusNote: '',
    busy: false,
  };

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

  window.addEventListener('message', (ev) => {
    if (!ev.data || ev.data.source !== 'dc-preview') return;
    if (ev.data.type === 'select-section' && ev.data.sectionId) {
      state.selectedSectionId = ev.data.sectionId;
      renderDrawerOnly();
    }
  });

  async function applyMutation(action: string, payload: any = {}, keepView = true) {
    if (!state.session) return;
    const opt = activeOption();
    const targetOptionId =
      action === 'select-option' && payload?.optionId ? payload.optionId : opt?.id;
    if (action === 'select-option' && payload?.optionId) {
      state.session.selectedOptionId = payload.optionId;
      state.selectedSectionId = null;
    }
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
    }
    if (!keepView) state.viewMode = 'focus';
    render();
  }

  async function submitRawBrief(briefText: string) {
    if (!state.session || !briefText.trim()) return;
    state.busy = true;
    state.statusNote = 'Synthesizing 3 wireframe, navigation, typography & color directions...';
    renderDrawerOnly();
    const res = await transport.submitPrompt({
      sessionId: state.session.sessionId,
      scope: 'raw-brief',
      prompt: briefText.trim(),
    });
    state.busy = false;
    if (res?.session) {
      state.session = res.session;
      state.cssVars = res.cssVars || state.cssVars;
      state.contrast = res.contrast || state.contrast;
      state.viewMode = 'compare';
      state.statusNote = 'Generated 3 fresh full-styled directions.';
    }
    render();
  }

  async function submitSectionPrompt(promptText: string) {
    const opt = activeOption();
    const sec = ensureSelectedSection();
    if (!state.session || !opt || !sec || !promptText.trim()) return;
    state.busy = true;
    state.statusNote = `Reshaping "${sec.label}"...`;
    renderDrawerOnly();

    const res = await transport.submitPrompt({
      sessionId: state.session.sessionId,
      optionId: opt.id,
      scope: 'section',
      sectionId: sec.id,
      prompt: promptText.trim(),
    });
    state.busy = false;
    if (res?.session) {
      state.session = res.session;
      state.cssVars = res.cssVars || state.cssVars;
      state.contrast = res.contrast || state.contrast;
    }
    if (!res?.handledByLocalLlm && res?.agentPrompt && transport.canSendMessage) {
      await transport.sendChatMessage(res.agentPrompt);
      state.statusNote = `Applied instant update & sent section prompt to coding agent.`;
    } else {
      state.statusNote = `Updated section "${sec.label}".`;
    }
    render();
  }

  async function handleLock() {
    if (!state.session || state.busy) return;
    state.busy = true;
    state.statusNote = 'Exporting creative methodology DESIGN.md and tokens.css...';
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
    if (sent) {
      state.statusNote = 'Locked methodology & sent multi-page build mandate to chat.';
    } else {
      state.pendingLockChatText = chatInstruction;
      state.statusNote = `Locked to ${designMdPath || 'DESIGN.md'}. Copy prompt below to build.`;
    }
    renderDrawerOnly();
  }

  function render() {
    if (!state.session || !state.catalogs) {
      root.innerHTML = `<div style="padding:24px;color:var(--dc-host-fg-2);">Loading Design Copilot Studio...</div>`;
      return;
    }

    const opt = activeOption();
    ensureSelectedSection();
    const pages = opt.pages || [opt.page];
    const existingRoutes = new Set(pages.map((p: any) => p.route));
    const suggestedNextPages = (opt.inferredSiteMap || []).filter((r: any) => !existingRoutes.has(r.route));

    const shell = document.createElement('div');
    shell.className = 'studio-shell';
    shell.innerHTML = `
      <header class="studio-topbar">
        <form class="brief-form" id="dc-brief-form">
          <input class="text-input" id="dc-brief-input" type="text" value="${esc(state.session.brief)}" placeholder="Enter raw product or page idea..." aria-label="Raw product brief" />
          <button class="btn" type="submit">Generate 3</button>
        </form>
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
          <button class="btn" id="btn-compare" data-active="${state.viewMode === 'compare'}">Compare 3</button>
          <button class="btn" id="btn-focus" data-active="${state.viewMode === 'focus'}">Focus Stage</button>
          <button class="btn" id="btn-wireframe" data-active="${Boolean(opt.page.grid.showWireframeOverlay)}">Wireframe Grid</button>
          ${state.previewUrl ? `<button class="btn" id="btn-popout">Pop Out</button>` : ''}
          <button class="btn" id="btn-drawer" data-active="${state.drawerOpen}">Studio</button>
        </div>
      </header>
      <div class="page-subbar">
        <div class="page-tabs">
          <span class="studio-badge">Site Pages (Shared Methodology, Distinct Layouts):</span>
          ${pages
            .map(
              (pg: any) => `<button class="btn" data-switch-page="${esc(pg.pageId)}" data-active="${pg.pageId === opt.page.pageId}">${esc(pg.route)} · ${esc(pg.title)}</button>`
            )
            .join('')}
          ${suggestedNextPages
            .slice(0, 2)
            .map(
              (sp: any) => `<button class="btn" data-add-page-route="${esc(sp.route)}" data-add-page-title="${esc(sp.title || sp.role)}" title="${esc(sp.compositionNote)}">+ ${esc(sp.route)}</button>`
            )
            .join('')}
        </div>
        ${
          state.contrast
            ? `<span class="studio-badge">Contrast ${state.contrast.bodyRatio}:1 · CTA ${state.contrast.ctaRatio}:1 (${esc(state.contrast.grade)})</span>`
            : ''
        }
      </div>
      <div class="studio-workspace" data-drawer="${state.drawerOpen ? 'open' : 'closed'}">
        <div class="studio-stage-col">
          <div class="stage-viewport" id="dc-stage-vp"></div>
          <div class="mentor-bar" id="dc-mentor-bar"></div>
        </div>
        <aside class="studio-drawer" id="dc-drawer"></aside>
      </div>
    `;

    root.innerHTML = '';
    root.appendChild(shell);

    shell.querySelector('#dc-brief-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (shell.querySelector('#dc-brief-input') as HTMLInputElement).value;
      submitRawBrief(val);
    });
    shell.querySelector('#btn-compare')?.addEventListener('click', () => {
      state.viewMode = 'compare';
      render();
    });
    shell.querySelector('#btn-focus')?.addEventListener('click', () => {
      state.viewMode = 'focus';
      render();
    });
    shell.querySelector('#btn-wireframe')?.addEventListener('click', () => {
      applyMutation('set-grid', { showWireframeOverlay: !opt.page.grid.showWireframeOverlay });
    });
    shell.querySelector('#btn-popout')?.addEventListener('click', () => {
      if (state.previewUrl) transport.openExternalPreview(state.previewUrl);
    });
    shell.querySelector('#btn-drawer')?.addEventListener('click', () => {
      state.drawerOpen = !state.drawerOpen;
      render();
    });
    shell.querySelectorAll<HTMLElement>('[data-switch-page]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('switch-page', { pageId: b.getAttribute('data-switch-page') })
      );
    });
    shell.querySelectorAll<HTMLElement>('[data-add-page-route]').forEach((b) => {
      b.addEventListener('click', () => {
        state.viewMode = 'focus';
        applyMutation('add-page', {
          route: b.getAttribute('data-add-page-route'),
          title: b.getAttribute('data-add-page-title'),
        });
      });
    });

    renderStage();
    renderMentor();
    renderDrawerOnly();
  }

  function renderStage() {
    const vp = root.querySelector<HTMLElement>('#dc-stage-vp');
    if (!vp) return;
    const opt = activeOption();

    if (state.viewMode === 'compare') {
      const grid = document.createElement('div');
      grid.className = 'compare-grid';
      state.session.options.forEach((o: any, idx: number) => {
        const card = document.createElement('div');
        card.className = 'compare-card';
        card.setAttribute('data-selected', String(o.id === opt.id));
        card.innerHTML = `
          <div class="compare-card-head">
            <strong style="font-size:12px;">${idx + 1}. ${esc(o.label)}</strong>
            <span class="studio-badge">Nav: ${esc(o.system.navigation.style)}</span>
          </div>
          <div class="compare-iframe-box"><iframe sandbox="allow-scripts"></iframe></div>
          <div class="compare-card-foot">
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <span class="studio-badge">Grid: ${esc(o.page.grid.pattern)}</span>
              <span class="studio-badge">${esc(o.system.typography.name)}</span>
              <span class="studio-badge">${esc(o.system.color.harmonyRule)}</span>
            </div>
            <div>${esc(o.whyItWorks?.[0] || '')}</div>
          </div>
        `;
        card.querySelector('iframe')!.srcdoc = o.html;
        card.addEventListener('click', () => {
          state.viewMode = 'focus';
          applyMutation('select-option', { optionId: o.id }, false);
        });
        grid.appendChild(card);
      });
      vp.innerHTML = '';
      vp.appendChild(grid);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'preview-frame-wrap';
    const ifr = document.createElement('iframe');
    ifr.className = 'preview-iframe';
    ifr.setAttribute('sandbox', 'allow-scripts');
    ifr.srcdoc = opt.html;
    ifr.addEventListener('load', () => {
      if (state.selectedSectionId && ifr.contentWindow) {
        ifr.contentWindow.postMessage(
          { source: 'dc-studio', selectedSectionId: state.selectedSectionId },
          '*'
        );
      }
    });
    wrap.appendChild(ifr);

    const picker = document.createElement('nav');
    picker.className = 'proto-picker';
    state.session.options.forEach((o: any, idx: number) => {
      const b = document.createElement('button');
      b.className = 'proto-picker-item';
      b.setAttribute('data-active', String(o.id === opt.id));
      b.textContent = `${idx + 1}. ${o.label}`;
      b.addEventListener('click', () => applyMutation('select-option', { optionId: o.id }));
      picker.appendChild(b);
    });
    wrap.appendChild(picker);

    vp.innerHTML = '';
    vp.appendChild(wrap);
  }

  function renderMentor() {
    const bar = root.querySelector<HTMLElement>('#dc-mentor-bar');
    if (!bar) return;
    const opt = activeOption();
    bar.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <strong style="font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:var(--dc-host-fg-3);">
          Methodology · Nav: ${esc(opt.system.navigation.name)} · Grid: ${esc(opt.page.grid.pattern)} · Latitude: ${esc(opt.system.brandStory.artisticLatitude)}
        </strong>
        <span class="studio-badge">Click any section on the canvas to edit or prompt it</span>
      </div>
      <div style="color:var(--dc-host-fg-2);font-size:12px;">
        ${(opt.whyItWorks || []).map((l: string) => `<div>• ${esc(l)}</div>`).join('')}
      </div>
    `;
  }

  function renderDrawerOnly() {
    const drawer = root.querySelector<HTMLElement>('#dc-drawer');
    if (!drawer || !state.session || !state.catalogs) return;

    const opt = activeOption();
    const sec = ensureSelectedSection();
    const cats = state.catalogs;
    const pKey: PillarKey = state.activePillar;
    const subMode: SubMode = state.pillarModes[pKey];

    let html = '';

    // Always-available Selected Section + Prompt Inspector
    if (sec) {
      html += `
        <div class="section-inspector-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:11.5px;">Section: ${esc(sec.label)}</strong>
            <span class="studio-badge">${esc(sec.variant)}</span>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button class="btn" id="sec-variant">Swap Variant</button>
            <button class="btn" id="sec-up" title="Move section up">↑</button>
            <button class="btn" id="sec-down" title="Move section down">↓</button>
            <button class="btn" id="sec-del" title="Remove section">Delete</button>
          </div>
          <form id="sec-prompt-form" style="display:flex;gap:5px;">
            <input class="text-input" id="sec-prompt-input" type="text" placeholder="Prompt this section (e.g. floating dock, add comparison)..." aria-label="Prompt this section" />
            <button class="btn" type="submit">Prompt</button>
          </form>
        </div>
      `;
    }

    // 4 Discipline Pillars
    html += `
      <div class="pillar-tabs" role="tablist">
        <button class="seg-btn" data-pillar="layout" data-selected="${pKey === 'layout'}">1. Wireframe</button>
        <button class="seg-btn" data-pillar="typography" data-selected="${pKey === 'typography'}">2. Typography</button>
        <button class="seg-btn" data-pillar="color" data-selected="${pKey === 'color'}">3. Color Theory</button>
        <button class="seg-btn" data-pillar="brand" data-selected="${pKey === 'brand'}">4. Brand & Story</button>
      </div>
      <div class="mode-switch">
        <button class="seg-btn" data-submode="preset" data-selected="${subMode === 'preset'}">Preset</button>
        <button class="seg-btn" data-submode="customise" data-selected="${subMode === 'customise'}">Customise</button>
      </div>
    `;

    if (pKey === 'layout') {
      if (subMode === 'preset') {
        html += `
          <div class="field-label"><span>Navigation Choreography (No Static Top-Tab Rut)</span></div>
          <div class="preset-scroll" style="max-height:150px;">
            ${cats.navigationPresets
              .map(
                (n: any) => `
              <button class="preset-card" data-nav-preset="${esc(n.id)}" data-selected="${opt.system.navigation.style === n.style}">
                <div style="display:flex;justify-content:space-between;"><strong>${esc(n.name)}</strong><span class="studio-badge">${esc(n.placement)}</span></div>
                <div class="preset-note">${esc(n.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
          <div class="field-label"><span>Page Grid & Spatial Wireframe</span></div>
          <div class="preset-scroll" style="max-height:145px;">
            ${cats.gridPresets
              .map(
                (g: any) => `
              <button class="preset-card" data-grid-preset="${esc(g.id)}" data-selected="${opt.page.grid.pattern === g.pattern}">
                <div style="display:flex;justify-content:space-between;"><strong>${esc(g.name)}</strong><span class="studio-badge">${esc(g.spacingRhythm)}</span></div>
                <div class="preset-note">${esc(g.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
        `;
      } else {
        html += `
          <div class="field-row">
            <div class="field-label"><span>Page Sections (Click to Focus)</span><span>${opt.page.sections.length} blocks</span></div>
            <div class="preset-scroll" style="max-height:155px;">
              ${opt.page.sections
                .map(
                  (s: any, i: number) => `
                <div class="sec-stack-item" data-pick-sec="${esc(s.id)}" data-selected="${s.id === sec?.id}">
                  <span>${i + 1}. ${esc(s.label)}</span>
                  <span class="studio-badge">${esc(s.variant)}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Add Functional Section After Selected</span></div>
            <div style="display:flex;gap:5px;">
              <select class="select-input" id="sel-add-sec">
                ${cats.sectionCatalog
                  .filter((c: any) => c.kind !== 'navigation')
                  .map(
                    (c: any) => `<option value="${esc(c.kind)}" ${c.kind === state.addSectionKind ? 'selected' : ''}>${esc(c.label)}</option>`
                  )
                  .join('')}
              </select>
              <button class="btn" id="btn-add-sec">+ Add</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Spacing Rhythm</span><span>${esc(opt.page.grid.spacingRhythm)}</span></div>
            <div class="pillar-tabs">
              ${['compact', 'balanced', 'airy', 'gallery']
                .map(
                  (r) => `<button class="seg-btn" data-grid-rhythm="${r}" data-selected="${opt.page.grid.spacingRhythm === r}">${r}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Gutter Width</span><span>${opt.page.grid.gutterPx}px</span></div>
            <input type="range" min="0" max="40" step="4" value="${opt.page.grid.gutterPx}" id="rng-gutter" />
          </div>
        `;
      }
    } else if (pKey === 'typography') {
      const t = opt.system.typography;
      if (subMode === 'preset') {
        html += `
          <div class="preset-scroll">
            ${cats.typographyPresets
              .map(
                (tp: any) => `
              <button class="preset-card" data-typo-preset="${esc(tp.id)}" data-selected="${t.presetId === tp.id}">
                <div style="display:flex;justify-content:space-between;align-items:baseline;">
                  <strong style="font-family:${esc(tp.fontDisplay)};font-size:15px;">${esc(tp.name)}</strong>
                  <span class="studio-badge">×${tp.scaleRatio} · ${tp.measureCh}ch</span>
                </div>
                <div class="preset-note">${esc(tp.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
        `;
      } else {
        html += `
          <div class="field-row">
            <div class="field-label"><span>Display / Heading Font</span></div>
            <select class="select-input" id="sel-font-display">
              ${cats.displayFonts
                .map(
                  (f: any) => `<option value="${esc(f.stack)}" ${t.fontDisplay === f.stack ? 'selected' : ''}>${esc(f.label)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Body Font</span></div>
            <select class="select-input" id="sel-font-body">
              ${cats.bodyFonts
                .map(
                  (f: any) => `<option value="${esc(f.stack)}" ${t.fontBody === f.stack ? 'selected' : ''}>${esc(f.label)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Modular Scale Ratio</span><span>×${t.scaleRatio}</span></div>
            <select class="select-input" id="sel-scale-ratio">
              ${cats.scaleRatios
                .map(
                  (sr: any) => `<option value="${sr.ratio}" ${Math.abs(Number(t.scaleRatio) - sr.ratio) < 0.03 ? 'selected' : ''}>${esc(sr.label)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Body Line-Height (Leading)</span><span>${t.leadingBody}</span></div>
            <input type="range" min="1.35" max="1.75" step="0.05" value="${t.leadingBody}" id="rng-leading" />
          </div>
          <div class="field-row">
            <div class="field-label"><span>Reading Measure</span><span>${t.measureCh}ch</span></div>
            <input type="range" min="48" max="76" step="2" value="${t.measureCh}" id="rng-measure" />
          </div>
        `;
      }
    } else if (pKey === 'color') {
      const c = opt.system.color;
      if (subMode === 'preset') {
        html += `
          <div class="preset-scroll">
            ${cats.colorPresets
              .map(
                (cp: any) => `
              <button class="preset-card" data-color-preset="${esc(cp.id)}" data-selected="${c.presetId === cp.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${esc(cp.name)}</strong>
                  <span class="studio-badge">${esc(cp.polarity)} · ${esc(cp.harmonyRule)}</span>
                </div>
                <div class="preset-note">${esc(cp.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
        `;
      } else {
        html += `
          <div class="swatch-strip">
            <span class="swatch-chip" style="background:${esc(state.cssVars['--dc-canvas'])}" title="60% Dominant Canvas"></span>
            <span class="swatch-chip" style="background:${esc(state.cssVars['--dc-surface-1'])}" title="30% Secondary Surface"></span>
            <span class="swatch-chip" style="background:${esc(state.cssVars['--dc-accent'])}" title="10% Primary Accent"></span>
            <span class="swatch-chip" style="background:${esc(state.cssVars['--dc-accent-2'])}" title="Harmony Secondary"></span>
            <span class="studio-badge">${state.contrast ? `${state.contrast.bodyRatio}:1 Body · ${state.contrast.ctaRatio}:1 CTA` : 'WCAG AA'}</span>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Polarity</span></div>
            <div class="mode-switch">
              <button class="seg-btn" data-polarity="light" data-selected="${c.polarity === 'light'}">Light Surface</button>
              <button class="seg-btn" data-polarity="dark" data-selected="${c.polarity === 'dark'}">Dark Surface</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Color Harmony Rule</span></div>
            <select class="select-input" id="sel-harmony">
              ${cats.harmonyRules
                .map(
                  (hr: any) => `<option value="${esc(hr.id)}" ${c.harmonyRule === hr.id ? 'selected' : ''}>${esc(hr.label)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Primary Hue Angle</span><span>${c.primaryHue} deg</span></div>
            <input type="range" min="0" max="359" step="3" value="${c.primaryHue}" id="rng-hue" />
          </div>
          <div class="field-row">
            <div class="field-label"><span>Chroma Saturation</span><span>${c.primaryChroma}</span></div>
            <input type="range" min="0.03" max="0.24" step="0.01" value="${c.primaryChroma}" id="rng-chroma" />
          </div>
          <div class="field-row">
            <div class="field-label"><span>60% Neutral Surface Warmth</span></div>
            <select class="select-input" id="sel-neutral">
              ${cats.neutralTints
                .map(
                  (nt: string) => `<option value="${esc(nt)}" ${c.neutralTint === nt ? 'selected' : ''}>${esc(nt)}</option>`
                )
                .join('')}
            </select>
          </div>
        `;
      }
    } else if (pKey === 'brand') {
      const b = opt.system.brandStory;
      if (subMode === 'preset') {
        html += `
          <div class="preset-scroll" style="max-height:205px;">
            ${cats.brandStoryPresets
              .map(
                (bp: any) => `
              <button class="preset-card" data-brand-preset="${esc(bp.id)}" data-selected="${b.presetId === bp.id}">
                <div style="display:flex;justify-content:space-between;">
                  <strong>${esc(bp.name)}</strong>
                  <span class="studio-badge">${esc(bp.artisticLatitude)}</span>
                </div>
                <div class="preset-note">${esc(bp.whyItWorks)}</div>
              </button>`
              )
              .join('')}
          </div>
          <div class="section-inspector-box">
            <strong style="font-size:11px;">Autonomous Multi-Page Blueprint (AI extrapolates distinct page layouts):</strong>
            ${(opt.inferredSiteMap || [])
              .map(
                (r: any) => `<div class="preset-note"><strong>${esc(r.route)}</strong>: ${esc(r.compositionNote)}</div>`
              )
              .join('')}
          </div>
        `;
      } else {
        html += `
          <div class="field-row">
            <div class="field-label"><span>Artistic Latitude (AI Creative Freedom)</span></div>
            <select class="select-input" id="sel-latitude">
              <option value="structured-craft" ${b.artisticLatitude === 'structured-craft' ? 'selected' : ''}>Structured Operational Craft</option>
              <option value="expressive-asymmetric" ${b.artisticLatitude === 'expressive-asymmetric' ? 'selected' : ''}>Expressive Asymmetric Editorial</option>
              <option value="avant-garde-artistic" ${b.artisticLatitude === 'avant-garde-artistic' ? 'selected' : ''}>Avant-Garde Rule-Breaking Art</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Surface Materiality</span></div>
            <select class="select-input" id="sel-material">
              <option value="hairline-ink" ${b.surfaceMaterial === 'hairline-ink' ? 'selected' : ''}>1px Architectural Hairlines</option>
              <option value="tonal-ground" ${b.surfaceMaterial === 'tonal-ground' ? 'selected' : ''}>Borderless Tonal Ground Shifts</option>
              <option value="ambient-depth" ${b.surfaceMaterial === 'ambient-depth' ? 'selected' : ''}>Soft Ambient Elevation</option>
              <option value="paper-grain" ${b.surfaceMaterial === 'paper-grain' ? 'selected' : ''}>Editorial Paper Texture</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Voice & Copy Posture</span></div>
            <select class="select-input" id="sel-voice">
              <option value="bold-poetic" ${b.voiceTone === 'bold-poetic' ? 'selected' : ''}>Bold & Poetic</option>
              <option value="candid-crafted" ${b.voiceTone === 'candid-crafted' ? 'selected' : ''}>Candid & Crafted</option>
              <option value="warm-human" ${b.voiceTone === 'warm-human' ? 'selected' : ''}>Warm & Human</option>
              <option value="technical-exact" ${b.voiceTone === 'technical-exact' ? 'selected' : ''}>Technical & Exact</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field-label"><span>Corner Geometry</span><span>${b.cornerRadiusPx}px</span></div>
            <input type="range" min="0" max="22" step="2" value="${b.cornerRadiusPx}" id="rng-radius" />
          </div>
        `;
      }
    }

    if (state.pendingVeto) {
      html += `
        <div class="section-inspector-box" style="border-color:var(--dc-host-accent);">
          <strong style="font-size:11.5px;">Repeated instinct (3x): ${esc(state.pendingVeto.label)}</strong>
          <div class="preset-note">${esc(state.pendingVeto.rule)}</div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-primary" id="btn-veto-yes" style="flex:1;height:27px;">Ban Globally</button>
            <button class="btn" id="btn-veto-no" style="flex:1;">This Project Only</button>
          </div>
        </div>
      `;
    }

    html += `
      <div class="lock-footer">
        <button class="btn btn-primary" id="btn-lock" ${state.busy ? 'disabled' : ''}>
          ${state.busy ? 'Working...' : 'Lock & Build Website Methodology'}
        </button>
        ${
          !transport.canSendMessage && state.pendingLockChatText
            ? `<button class="btn" id="btn-copy-lock">Copy Multi-Page Build Mandate</button>`
            : ''
        }
        ${state.statusNote ? `<div class="status-note">${esc(state.statusNote)}</div>` : ''}
      </div>
    `;

    drawer.innerHTML = html;
    bindDrawerEvents(drawer, sec);
  }

  function bindDrawerEvents(drawer: HTMLElement, sec: any) {
    drawer.querySelector('#sec-variant')?.addEventListener('click', () => {
      if (sec) applyMutation('cycle-section-variant', { sectionId: sec.id });
    });
    drawer.querySelector('#sec-up')?.addEventListener('click', () => {
      if (sec) applyMutation('move-section', { sectionId: sec.id, direction: 'up' });
    });
    drawer.querySelector('#sec-down')?.addEventListener('click', () => {
      if (sec) applyMutation('move-section', { sectionId: sec.id, direction: 'down' });
    });
    drawer.querySelector('#sec-del')?.addEventListener('click', () => {
      if (sec) applyMutation('delete-section', { sectionId: sec.id });
    });
    drawer.querySelector('#sec-prompt-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (drawer.querySelector('#sec-prompt-input') as HTMLInputElement).value;
      submitSectionPrompt(val);
    });

    drawer.querySelectorAll<HTMLElement>('[data-pillar]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activePillar = b.getAttribute('data-pillar') as PillarKey;
        renderDrawerOnly();
      });
    });
    drawer.querySelectorAll<HTMLElement>('[data-submode]').forEach((b) => {
      b.addEventListener('click', () => {
        state.pillarModes[state.activePillar] = b.getAttribute('data-submode') as SubMode;
        renderDrawerOnly();
      });
    });

    drawer.querySelectorAll<HTMLElement>('[data-nav-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('set-navigation', { presetId: b.getAttribute('data-nav-preset') }, false)
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-grid-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('set-grid', { presetId: b.getAttribute('data-grid-preset') }, false)
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-pick-sec]').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedSectionId = el.getAttribute('data-pick-sec');
        state.viewMode = 'focus';
        render();
      });
    });
    drawer.querySelector('#sel-add-sec')?.addEventListener('change', (e) => {
      state.addSectionKind = (e.target as HTMLSelectElement).value;
    });
    drawer.querySelector('#btn-add-sec')?.addEventListener('click', () => {
      applyMutation('add-section', {
        kind: state.addSectionKind,
        afterSectionId: sec?.id,
      }, false);
    });
    drawer.querySelectorAll<HTMLElement>('[data-grid-rhythm]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('set-grid', { spacingRhythm: b.getAttribute('data-grid-rhythm') })
      );
    });
    drawer.querySelector('#rng-gutter')?.addEventListener('change', (e) => {
      applyMutation('set-grid', { gutterPx: Number((e.target as HTMLInputElement).value) });
    });

    drawer.querySelectorAll<HTMLElement>('[data-typo-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('set-typography', { presetId: b.getAttribute('data-typo-preset') }, false)
      );
    });
    drawer.querySelector('#sel-font-display')?.addEventListener('change', (e) => {
      applyMutation('set-typography', { fontDisplay: (e.target as HTMLSelectElement).value });
    });
    drawer.querySelector('#sel-font-body')?.addEventListener('change', (e) => {
      applyMutation('set-typography', { fontBody: (e.target as HTMLSelectElement).value });
    });
    drawer.querySelector('#sel-scale-ratio')?.addEventListener('change', (e) => {
      applyMutation('set-typography', { scaleRatio: Number((e.target as HTMLSelectElement).value) });
    });
    drawer.querySelector('#rng-leading')?.addEventListener('change', (e) => {
      applyMutation('set-typography', { leadingBody: Number((e.target as HTMLInputElement).value) });
    });
    drawer.querySelector('#rng-measure')?.addEventListener('change', (e) => {
      applyMutation('set-typography', { measureCh: Number((e.target as HTMLInputElement).value) });
    });

    drawer.querySelectorAll<HTMLElement>('[data-color-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('set-color', { presetId: b.getAttribute('data-color-preset') }, false)
      );
    });
    drawer.querySelectorAll<HTMLElement>('[data-polarity]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('set-color', { polarity: b.getAttribute('data-polarity') })
      );
    });
    drawer.querySelector('#sel-harmony')?.addEventListener('change', (e) => {
      applyMutation('set-color', { harmonyRule: (e.target as HTMLSelectElement).value });
    });
    drawer.querySelector('#rng-hue')?.addEventListener('change', (e) => {
      applyMutation('set-color', { primaryHue: Number((e.target as HTMLInputElement).value) });
    });
    drawer.querySelector('#rng-chroma')?.addEventListener('change', (e) => {
      applyMutation('set-color', { primaryChroma: Number((e.target as HTMLInputElement).value) });
    });
    drawer.querySelector('#sel-neutral')?.addEventListener('change', (e) => {
      applyMutation('set-color', { neutralTint: (e.target as HTMLSelectElement).value });
    });

    drawer.querySelectorAll<HTMLElement>('[data-brand-preset]').forEach((b) => {
      b.addEventListener('click', () =>
        applyMutation('set-brand', { presetId: b.getAttribute('data-brand-preset') }, false)
      );
    });
    drawer.querySelector('#sel-latitude')?.addEventListener('change', (e) => {
      applyMutation('set-brand', { artisticLatitude: (e.target as HTMLSelectElement).value });
    });
    drawer.querySelector('#sel-material')?.addEventListener('change', (e) => {
      applyMutation('set-brand', { surfaceMaterial: (e.target as HTMLSelectElement).value });
    });
    drawer.querySelector('#sel-voice')?.addEventListener('change', (e) => {
      applyMutation('set-brand', { voiceTone: (e.target as HTMLSelectElement).value });
    });
    drawer.querySelector('#rng-radius')?.addEventListener('change', (e) => {
      applyMutation('set-brand', { cornerRadiusPx: Number((e.target as HTMLInputElement).value) });
    });

    drawer.querySelector('#btn-veto-yes')?.addEventListener('click', async () => {
      if (!state.pendingVeto) return;
      const ruleId = state.pendingVeto.ruleId;
      const chatText = state.pendingLockChatText;
      state.pendingVeto = null;
      await transport.confirmVeto(ruleId, true);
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
        state.statusNote = 'Copied Multi-Page Build Mandate to clipboard.';
        renderDrawerOnly();
      }
    });
  }

  return {
    async load(sessionId?: string) {
      const payload = await transport.getSession(sessionId);
      if (payload) {
        state.session = payload.session;
        state.catalogs = payload.catalogs;
        state.hardVetoes = payload.hardVetoes || [];
        state.cssVars = payload.cssVars || {};
        state.contrast = payload.contrast || null;
        state.scalePx = payload.scalePx || null;
        state.previewUrl = payload.previewUrl || '';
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
