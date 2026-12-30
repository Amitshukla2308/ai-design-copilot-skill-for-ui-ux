function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SHARED_TEMPLATE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--dc-canvas);
    color: var(--dc-ink);
    font-family: var(--dc-font-body);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    padding: var(--dc-space-4);
    transition: background-color 160ms ease-out, color 160ms ease-out;
  }
  h1, h2, h3, .dc-display {
    font-family: var(--dc-font-display);
    font-weight: var(--dc-weight-display);
    letter-spacing: var(--dc-tracking-display);
    line-height: 1.15;
  }
  .dc-mono { font-family: var(--dc-font-mono); font-variant-numeric: tabular-nums; }
  .dc-num { font-variant-numeric: tabular-nums; }
  .dc-panel {
    background: var(--dc-surface-1);
    border: var(--dc-border-width) solid var(--dc-hairline);
    border-radius: var(--dc-radius-md);
    box-shadow: var(--dc-shadow-md);
    padding: var(--dc-space-4);
    transition: transform 160ms ease-out, border-color 160ms ease-out;
  }
  .dc-panel-alt {
    background: var(--dc-surface-2);
    border: var(--dc-border-width) solid var(--dc-hairline);
    border-radius: var(--dc-radius-sm);
    padding: var(--dc-space-3);
  }
  .dc-btn-primary {
    background: var(--dc-accent);
    color: var(--dc-accent-fg);
    border: 1px solid transparent;
    border-radius: var(--dc-radius-sm);
    padding: calc(var(--dc-space-2) * 0.9) var(--dc-space-4);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 150ms ease-out, transform 150ms ease-out;
  }
  .dc-btn-primary:hover { opacity: 0.92; }
  .dc-btn-primary:active { transform: scale(0.98); }
  .dc-btn-primary:focus-visible, .dc-btn-ghost:focus-visible {
    outline: 2px solid var(--dc-accent);
    outline-offset: 2px;
  }
  .dc-btn-ghost {
    background: transparent;
    color: var(--dc-ink-secondary);
    border: 1px solid var(--dc-hairline);
    border-radius: var(--dc-radius-sm);
    padding: calc(var(--dc-space-2) * 0.85) var(--dc-space-3);
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .dc-muted { color: var(--dc-ink-muted); font-size: 12.5px; }
  .dc-secondary { color: var(--dc-ink-secondary); font-size: 13.5px; }
  .dc-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border-radius: var(--dc-radius-sm);
    border: 1px solid var(--dc-hairline);
    background: var(--dc-surface-2);
    font-size: 11.5px;
    color: var(--dc-ink-secondary);
  }
  [data-dc-zone] { position: relative; }
  [data-dc-variant-item] { display: none; }
  [data-dc-variant-item][data-active-variant="true"] { display: block; }
`;

export function buildDefaultOptions({ title = 'Product Surface', grammars = [] }) {
  const safeTitle = escapeHtml(title);
  const gA = grammars[0]?.id || 'precision-dark';
  const gB = grammars[1]?.id || 'clean-fintech';
  const gC = grammars[2]?.id || 'warm-marketplace';

  const optAHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${SHARED_TEMPLATE_CSS}
    .wb-grid { display: grid; grid-template-columns: 250px 1fr; gap: var(--dc-space-4); min-height: 430px; }
    @media (max-width: 680px) { .wb-grid { grid-template-columns: 1fr; } }
    .wb-row { display: flex; justify-content: space-between; align-items: center; padding: var(--dc-space-2) var(--dc-space-3); border-bottom: 1px solid var(--dc-hairline); cursor: pointer; border-radius: var(--dc-radius-sm); }
    .wb-row:hover, .wb-row[data-selected="true"] { background: var(--dc-surface-2); }
  </style></head><body>
    <header data-dc-zone="header" style="margin-bottom: var(--dc-space-4);">
      <div data-dc-variant-item="v1" data-active-variant="true" style="display:flex;justify-content:space-between;align-items:center;">
        <div><span class="dc-muted dc-mono">WORKBENCH / LIVE</span><h2 style="font-size:20px;">${safeTitle}</h2></div>
        <div data-dc-zone="action-bar"><button class="dc-btn-primary">Run Snapshot</button></div>
      </div>
      <div data-dc-variant-item="v2">
        <div class="dc-panel" style="display:flex;justify-content:space-between;align-items:center;padding:var(--dc-space-3);">
          <strong>${safeTitle}</strong>
          <div style="display:flex;gap:8px;"><span class="dc-chip dc-mono">99.98% OK</span><button class="dc-btn-primary">Export Ledger</button></div>
        </div>
      </div>
      <div data-dc-variant-item="v3">
        <div style="border-bottom:1px solid var(--dc-hairline);padding-bottom:var(--dc-space-3);display:flex;justify-content:space-between;align-items:baseline;">
          <h2 style="font-size:24px;">${safeTitle}</h2><span class="dc-muted">Updated 4s ago</span>
        </div>
      </div>
    </header>
    <div class="wb-grid">
      <aside class="dc-panel" data-dc-zone="data-row">
        <div data-dc-variant-item="v1" data-active-variant="true">
          <div class="dc-muted" style="margin-bottom:var(--dc-space-2);">STREAMS (CLICK TO X-RAY)</div>
          <div class="wb-row" data-selected="true" onclick="selectStream('Checkout API','142ms','0.02%','$48,920/hr')"><span>Checkout API</span><span class="dc-mono" style="color:var(--dc-success)">142ms</span></div>
          <div class="wb-row" onclick="selectStream('UPI Relay','188ms','0.09%','$31,400/hr')"><span>UPI Relay</span><span class="dc-mono">188ms</span></div>
          <div class="wb-row" onclick="selectStream('Card Vault','310ms','0.41%','$19,110/hr')"><span>Card Vault</span><span class="dc-mono" style="color:var(--dc-warning)">310ms</span></div>
          <div class="wb-row" onclick="selectStream('Webhook Queue','94ms','0.00%','$12,800/hr')"><span>Webhook Queue</span><span class="dc-mono">94ms</span></div>
        </div>
        <div data-dc-variant-item="v2">
          <div class="dc-muted" style="margin-bottom:var(--dc-space-2);">COMPACT LEDGER</div>
          <div class="wb-row" onclick="selectStream('Checkout API','142ms','0.02%','$48,920/hr')"><span class="dc-mono">01 Checkout</span><span class="dc-chip">OK</span></div>
          <div class="wb-row" onclick="selectStream('Card Vault','310ms','0.41%','$19,110/hr')"><span class="dc-mono">02 Card Vault</span><span class="dc-chip" style="color:var(--dc-warning)">310ms</span></div>
        </div>
        <div data-dc-variant-item="v3">
          <div class="dc-muted" style="margin-bottom:var(--dc-space-2);">FILTERED EXCEPTION RAIL</div>
          <div class="dc-panel-alt" onclick="selectStream('Card Vault','310ms','0.41%','$19,110/hr')" style="cursor:pointer;">
            <strong>Card Vault Spike</strong><p class="dc-muted">p95 climbed +64ms in Mumbai</p>
          </div>
        </div>
      </aside>
      <main class="dc-panel" data-dc-zone="hero-metric">
        <div data-dc-variant-item="v1" data-active-variant="true">
          <span class="dc-chip dc-mono" id="xr-name">Checkout API</span>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);margin-top:var(--dc-space-4);">
            <div class="dc-panel-alt"><span class="dc-muted">p95 Latency</span><div class="dc-display dc-mono" id="xr-lat" style="font-size:28px;margin-top:4px;">142ms</div></div>
            <div class="dc-panel-alt"><span class="dc-muted">Error Rate</span><div class="dc-display dc-mono" id="xr-err" style="font-size:28px;margin-top:4px;">0.02%</div></div>
            <div class="dc-panel-alt"><span class="dc-muted">Throughput</span><div class="dc-display dc-mono" id="xr-vol" style="font-size:28px;margin-top:4px;">$48,920/hr</div></div>
          </div>
          <div class="dc-panel-alt" style="margin-top:var(--dc-space-4);">
            <div class="dc-muted" style="margin-bottom:6px;">LIVE COST &amp; LATENCY X-RAY</div>
            <p class="dc-secondary">TLS handshake: <span class="dc-mono">19ms</span> · Token verify: <span class="dc-mono">24ms</span> · Issuer roundtrip: <span class="dc-mono">99ms</span></p>
          </div>
        </div>
        <div data-dc-variant-item="v2">
          <h3 style="font-size:34px;" class="dc-mono" id="xr-vol-alt">$48,920/hr</h3>
          <p class="dc-muted">Active protected volume across selected rail</p>
        </div>
        <div data-dc-variant-item="v3">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div><div class="dc-muted">ACTIVE SLA HEADROOM</div><h3 style="font-size:28px;" class="dc-mono">+58ms buffer</h3></div>
            <button class="dc-btn-ghost">Inspect Trace</button>
          </div>
        </div>
      </main>
    </div>
    <script>
      function selectStream(name, lat, err, vol) {
        const n = document.getElementById('xr-name'); if (n) n.textContent = name;
        const l = document.getElementById('xr-lat'); if (l) l.textContent = lat;
        const e = document.getElementById('xr-err'); if (e) e.textContent = err;
        const v = document.getElementById('xr-vol'); if (v) v.textContent = vol;
      }
    </script>
  </body></html>`;

  const optBHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${SHARED_TEMPLATE_CSS}
    .ed-wrap { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: var(--dc-space-6); }
    input[type="range"] { width: 100%; accent-color: var(--dc-accent); cursor: pointer; }
  </style></head><body>
    <div class="ed-wrap">
      <header data-dc-zone="header" style="border-bottom:1px solid var(--dc-hairline);padding-bottom:var(--dc-space-4);display:flex;justify-content:space-between;align-items:center;">
        <div data-dc-variant-item="v1" data-active-variant="true"><h1 style="font-size:32px;">${safeTitle}</h1><p class="dc-secondary" style="margin-top:6px;">One calm focal decision up front, progressive detail on demand.</p></div>
        <div data-dc-variant-item="v2"><span class="dc-chip">EDITORIAL BRIEF</span><h1 style="font-size:26px;margin-top:6px;">${safeTitle}</h1></div>
        <div data-dc-variant-item="v3"><h1 style="font-size:36px;">${safeTitle}</h1></div>
        <div data-dc-zone="action-bar"><button class="dc-btn-primary">Approve Plan</button></div>
      </header>
      <section class="dc-panel" data-dc-zone="hero-metric">
        <div data-dc-variant-item="v1" data-active-variant="true">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:var(--dc-space-3);">
            <span class="dc-muted">INTERACTIVE ALL-IN SIMULATOR</span>
            <span class="dc-mono" style="font-size:28px;font-weight:600;" id="sim-out">$14,280 / mo</span>
          </div>
          <input type="range" min="10" max="250" value="85" oninput="updateSim(this.value)" />
          <div style="display:flex;justify-content:space-between;margin-top:8px;" class="dc-muted dc-mono">
            <span>10k events</span><span id="sim-vol">85k events/day</span><span>250k events</span>
          </div>
        </div>
        <div data-dc-variant-item="v2">
          <div class="dc-mono" style="font-size:36px;">99.982%</div>
          <p class="dc-secondary">30-day rolling reliability across all regions</p>
        </div>
        <div data-dc-variant-item="v3">
          <p class="dc-secondary">Drag slider in variant v1 to simulate volume impact before opening line items.</p>
        </div>
      </section>
      <section data-dc-zone="data-row" style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-4);">
        <div class="dc-panel-alt"><span class="dc-muted">Base Platform</span><div class="dc-mono" style="font-size:18px;margin-top:4px;" id="sim-base">$11,900</div></div>
        <div class="dc-panel-alt"><span class="dc-muted">Failover Reserve</span><div class="dc-mono" style="font-size:18px;margin-top:4px;" id="sim-res">$2,380</div></div>
      </section>
    </div>
    <script>
      function updateSim(val) {
        const v = Number(val);
        const total = v * 168;
        const base = Math.round(total * 0.833);
        const res = total - base;
        document.getElementById('sim-vol').textContent = v + 'k events/day';
        document.getElementById('sim-out').textContent = '$' + total.toLocaleString() + ' / mo';
        document.getElementById('sim-base').textContent = '$' + base.toLocaleString();
        document.getElementById('sim-res').textContent = '$' + res.toLocaleString();
      }
    </script>
  </body></html>`;

  const optCHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${SHARED_TEMPLATE_CSS}
    .cv-stage { position: relative; min-height: 440px; display: flex; flex-direction: column; justify-content: space-between; }
    .cv-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--dc-space-3); margin-top: var(--dc-space-4); }
    @media (max-width: 680px) { .cv-cards { grid-template-columns: 1fr; } }
    .cv-card[data-pinned="true"] { border-color: var(--dc-accent); }
  </style></head><body>
    <div class="cv-stage">
      <div>
        <div data-dc-zone="header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div class="dc-panel-alt" style="flex:1;display:flex;justify-content:space-between;align-items:center;">
            <span class="dc-muted">Command Filter: <strong>${safeTitle}</strong></span>
            <span class="dc-chip dc-mono">Ctrl + K</span>
          </div>
          <div data-dc-zone="action-bar"><button class="dc-btn-primary">Deploy Selection</button></div>
        </div>
        <div class="cv-cards" data-dc-zone="data-row">
          <div class="dc-panel cv-card" data-pinned="true" onclick="togglePin(this, 'Mumbai Edge', '18ms', '$0.042')">
            <div style="display:flex;justify-content:space-between;"><strong>Mumbai Edge</strong><span class="dc-chip">Pinned</span></div>
            <div class="dc-mono" style="font-size:24px;margin-top:10px;">18ms</div>
            <p class="dc-muted" style="margin-top:4px;">Cost per 1k: $0.042</p>
          </div>
          <div class="dc-panel cv-card" data-pinned="true" onclick="togglePin(this, 'Singapore Core', '41ms', '$0.031')">
            <div style="display:flex;justify-content:space-between;"><strong>Singapore Core</strong><span class="dc-chip">Pinned</span></div>
            <div class="dc-mono" style="font-size:24px;margin-top:10px;">41ms</div>
            <p class="dc-muted" style="margin-top:4px;">Cost per 1k: $0.031</p>
          </div>
          <div class="dc-panel cv-card" onclick="togglePin(this, 'Frankfurt Relay', '118ms', '$0.029')">
            <div style="display:flex;justify-content:space-between;"><strong>Frankfurt Relay</strong><span class="dc-chip">Click to Pin</span></div>
            <div class="dc-mono" style="font-size:24px;margin-top:10px;">118ms</div>
            <p class="dc-muted" style="margin-top:4px;">Cost per 1k: $0.029</p>
          </div>
        </div>
      </div>
      <footer class="dc-panel" data-dc-zone="hero-metric" style="margin-top:var(--dc-space-4);display:flex;justify-content:space-between;align-items:center;">
        <div>
          <span class="dc-muted dc-mono">INSTANT DIFF TRAY (CLICK CARDS ABOVE)</span>
          <div id="diff-readout" style="font-weight:600;margin-top:2px;">Mumbai Edge saves 23ms over Singapore Core (+$0.011/1k)</div>
        </div>
        <span class="dc-chip dc-mono" id="pin-count">2 pinned</span>
      </footer>
    </div>
    <script>
      function togglePin(el) {
        const cur = el.getAttribute('data-pinned') === 'true';
        el.setAttribute('data-pinned', cur ? 'false' : 'true');
        el.querySelector('.dc-chip').textContent = cur ? 'Click to Pin' : 'Pinned';
        const pinned = document.querySelectorAll('.cv-card[data-pinned="true"]');
        document.getElementById('pin-count').textContent = pinned.length + ' pinned';
      }
    </script>
  </body></html>`;

  return [
    {
      id: 'opt-a',
      label: 'Split Workbench',
      topology: 'split-workbench',
      grammarId: gA,
      signatureHook: 'Click any left-rail stream to x-ray its live latency and cost contributors on the right stage.',
      whyItWorks: [
        'Pins navigation and live health status on the left rail so operators inspect items without losing place.',
        'Separates panels with 1px hairlines and tabular numbers so high data density still feels quiet.'
      ],
      zones: ['header', 'hero-metric', 'data-row', 'action-bar'],
      html: optAHtml,
    },
    {
      id: 'opt-b',
      label: 'Editorial Narrative',
      topology: 'editorial-narrative',
      grammarId: gB,
      signatureHook: 'Drag the live volume slider to recompute true all-in monthly cost and failover reserve immediately.',
      whyItWorks: [
        'Anchors the entire viewport on one interactive calculator so first-time visitors grasp value in 5 seconds.',
        'Tucks secondary breakdowns below a clean horizontal rule so the screen breathes with >40% open space.'
      ],
      zones: ['header', 'hero-metric', 'data-row', 'action-bar'],
      html: optBHtml,
    },
    {
      id: 'opt-c',
      label: 'Canvas Command',
      topology: 'canvas-command',
      grammarId: gC,
      signatureHook: 'Click any two cards on the canvas to update the live bottom comparison diff tray.',
      whyItWorks: [
        'Dedicates over 75% of the screen directly to selectable objects with minimal command-bar chrome.',
        'Surfaces trade-offs in a sticky bottom diff tray only when items are pinned, eliminating permanent clutter.'
      ],
      zones: ['header', 'hero-metric', 'data-row', 'action-bar'],
      html: optCHtml,
    },
  ];
}
