/* OrnOps x WeatherOps v17.0.0.30 — Research Analytics & Field Monograph */
(function(){
  'use strict';
  const DIST_KEY = 'ornops_disturbance_v1516';
  const FEED_KEY = 'ornops_feeding_v1700';
  const WX_KEY = 'wo_last_wx_v1516';

  function loadDist(){
    try { const a = JSON.parse(localStorage.getItem(DIST_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch(_){ return []; }
  }
  function loadFeed(){
    try {
      const f = JSON.parse(localStorage.getItem(FEED_KEY) || 'null');
      if (f && typeof f.dusk === 'number' && typeof f.kestrel === 'number') return f;
    } catch(_){}
    return { dusk: 0, kestrel: 0, history: [] };
  }
  function saveFeed(f){ try { localStorage.setItem(FEED_KEY, JSON.stringify(f)); } catch(_){} }

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function incDay(){
    try {
      const fmt = new Intl.DateTimeFormat('en-CA', { timeZone:'Australia/Melbourne', year:'numeric', month:'2-digit', day:'2-digit' });
      const m = {};
      fmt.formatToParts(new Date()).forEach(p => { if (p.type !== 'literal') m[p.type] = Number(p.value); });
      return Math.round((Date.UTC(m.year, m.month - 1, m.day) - Date.UTC(2026, 11, 20)) / 86400000);
    } catch(_){ return 8; }
  }

  function triggerSvg(list){
    const counts = {};
    list.forEach(e => { const k = e.trigger || 'Other'; counts[k] = (counts[k] || 0) + 1; });
    const entries = Object.entries(counts).sort((a,b) => b[1] - a[1]);
    if (!entries.length) return '<div style="font-size:12.5px;color:#8bb4ab">No disturbance events logged yet.</div>';
    const maxV = Math.max(1, ...entries.map(x => x[1]));
    const h = entries.length * 28 + 8;
    const rows = entries.map(([lbl, cnt], i) => {
      const y = i * 28 + 4;
      const bw = Math.max(8, Math.round((cnt / maxV) * 190));
      return `<text x="0" y="${y+15}" fill="#cde4df" font-size="11.5">${esc(lbl)}</text>` +
             `<rect x="132" y="${y+3}" width="${bw}" height="15" rx="7" fill="#6fd1b8" fill-opacity="0.78"/>` +
             `<text x="${138+bw}" y="${y+15}" fill="#e9faf6" font-size="11.5" font-weight="700">${cnt}</text>`;
    }).join('');
    return `<svg viewBox="0 0 360 ${h}" style="width:100%;height:auto;display:block" role="img" aria-label="Trigger breakdown bar chart">${rows}</svg>`;
  }

  function dielSvg(list){
    const hrs = new Array(24).fill(0);
    list.forEach(e => {
      const m = String(e.time || '').match(/^(\d{1,2}):/);
      if (m) { const h = Math.max(0, Math.min(23, Number(m[1]))); hrs[h]++; }
    });
    const maxH = Math.max(1, ...hrs);
    const bars = hrs.map((c, h) => {
      const x = h * 14 + 4;
      const bh = c > 0 ? Math.max(8, Math.round((c / maxH) * 46)) : 4;
      const col = c > 0 ? '#6fd1b8' : ((h >= 21 || h < 6) ? 'rgba(92,130,170,.28)' : 'rgba(111,209,184,.16)');
      const lbl = (h % 6 === 0) ? `<text x="${x+5}" y="68" text-anchor="middle" fill="#8bb4ab" font-size="9">${h}h</text>` : '';
      return `<rect x="${x}" y="${52-bh}" width="10" height="${bh}" rx="3" fill="${col}"><title>${h}:00 AEDT — ${c} event(s)</title></rect>${lbl}`;
    }).join('');
    return `<svg viewBox="0 0 344 74" style="width:100%;height:auto;display:block" role="img" aria-label="24-hour diel activity heatmap">${bars}</svg>`;
  }

  function injectCSS(){
    if (document.getElementById('ra1700-css')) return;
    const st = document.createElement('style');
    st.id = 'ra1700-css';
    st.textContent = [
      '#ra1700Backdrop{position:fixed;inset:0;z-index:10240;background:rgba(4,9,11,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:none;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box}',
      '#ra1700Backdrop.open{display:flex}',
      '#ra1700Modal{width:100%;max-width:740px;max-height:min(90vh,90dvh);display:flex;flex-direction:column;border-radius:18px;border:1px solid rgba(111,209,184,.3);background:rgba(9,20,23,.97);color:#e9f7f3;box-shadow:0 24px 60px rgba(0,0,0,.55);font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}',
      '.ra17-head{padding:14px 18px;border-bottom:1px solid rgba(111,209,184,.18);display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.ra17-body{padding:16px 18px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
      '.ra17-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px}',
      '.ra17-kpi{background:rgba(6,15,18,.75);border:1px solid rgba(111,209,184,.18);border-radius:12px;padding:11px 12px}',
      '.ra17-lbl{font-size:10.5px;text-transform:uppercase;letter-spacing:.1em;color:#8bb4ab;font-weight:700}',
      '.ra17-val{font-size:22px;font-weight:800;color:#e9faf6;margin-top:3px;font-variant-numeric:tabular-nums}',
      '.ra17-card{background:rgba(7,17,20,.72);border:1px solid rgba(111,209,184,.18);border-radius:14px;padding:13px 14px;margin-bottom:12px}',
      '.ra17-card h4{margin:0 0 8px;font-size:13.5px;color:#dff5ef}',
      '.ra17-feed-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}',
      '.ra17-btn{border:1px solid rgba(111,209,184,.42);background:rgba(111,209,184,.16);color:#e9faf6;border-radius:999px;padding:8px 14px;min-height:40px;font:700 12.5px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}',
      '.ra17-btn.ghost{background:transparent;border-color:rgba(255,255,255,.22);color:#c7e2dc}',
      '.ra17-btn.warn{border-color:rgba(232,196,104,.5);background:rgba(232,196,104,.16);color:#f5d887}',
      '@media print{body>*:not(#ra1700Backdrop){display:none!important}#ra1700Backdrop{position:static!important;display:block!important;background:#fff!important}#ra1700Modal{max-height:none!important;background:#fff!important;color:#111!important;border:1px solid #ccc!important;box-shadow:none!important}.ra17-noprint{display:none!important}.ra17-card,.ra17-kpi{background:#fff!important;color:#111!important;border-color:#ccc!important}.ra17-val,.ra17-card h4{color:#000!important}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function render(){
    const bd = document.getElementById('ra1700Backdrop');
    if (!bd) return;
    const list = loadDist();
    const rets = list.filter(x => typeof x.returnMin === 'number' && x.returnMin > 0).map(x => x.returnMin);
    const avg = rets.length ? (rets.reduce((a,b)=>a+b,0) / rets.length).toFixed(1) + 'm' : '—';
    const mx = rets.length ? Math.max(...rets).toFixed(1) + 'm' : '—';
    const feed = loadFeed();
    let wx = null;
    try { wx = JSON.parse(localStorage.getItem(WX_KEY) || 'null'); } catch(_){}

    bd.querySelector('.ra17-body').innerHTML =
      `<div class="ra17-grid">
        <div class="ra17-kpi"><div class="ra17-lbl">Nest #1 Day</div><div class="ra17-val">Day ${incDay()}</div><div style="font-size:11.5px;color:#8bb4ab">Hatch Jan 1–3, 2027</div></div>
        <div class="ra17-kpi"><div class="ra17-lbl">Logged Events</div><div class="ra17-val">${list.length}</div><div style="font-size:11.5px;color:#8bb4ab">from disturbance log</div></div>
        <div class="ra17-kpi"><div class="ra17-lbl">Avg Return</div><div class="ra17-val">${avg}</div><div style="font-size:11.5px;color:#8bb4ab">Max: ${mx}</div></div>
        <div class="ra17-kpi"><div class="ra17-lbl">Buninyong Wx</div><div class="ra17-val" style="font-size:18px">${wx && typeof wx.temp==='number' ? wx.temp.toFixed(1)+'°C' : 'Offline'}</div><div style="font-size:11.5px;color:#8bb4ab">${wx && wx.wind!=null ? Math.round(wx.wind)+' km/h '+(wx.compass||'') : 'Open WeatherOps'}</div></div>
      </div>
      <div class="ra17-card"><h4>Trigger Breakdown</h4>${triggerSvg(list)}</div>
      <div class="ra17-card"><h4>24-Hour Diel Activity Heatmap (AEDT)</h4>${dielSvg(list)}<div style="font-size:11.5px;color:#8bb4ab;margin-top:4px">Muted blue = quiet overnight incubation hours (21h–06h) · Teal = logged activity.</div></div>
      <div class="ra17-card">
        <h4>Post-Hatch Feeding Shift Counter (Hatch Week Ready)</h4>
        <div class="ra17-feed-row">
          <div><strong style="color:#9bf0da">Dusk ♀:</strong> <span id="ra17DuskCnt" style="font-size:19px;font-weight:800">${feed.dusk}</span> &nbsp;|&nbsp; <strong style="color:#f5d887">Kestrel ♂:</strong> <span id="ra17KestCnt" style="font-size:19px;font-weight:800">${feed.kestrel}</span></div>
          <div class="ra17-noprint" style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="ra17-btn" id="ra17AddDusk">+1 Dusk</button>
            <button type="button" class="ra17-btn warn" id="ra17AddKest">+1 Kestrel</button>
            <button type="button" class="ra17-btn ghost" id="ra17UndoFeed">Undo</button>
          </div>
        </div>
      </div>
      <div class="ra17-noprint" style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">
        <button type="button" class="ra17-btn warn" id="ra17PrintBtn">Print Field Monograph</button>
      </div>`;

    bd.querySelector('#ra17AddDusk').addEventListener('click', () => {
      const f = loadFeed(); f.dusk++; f.history.push('dusk'); saveFeed(f); render();
    });
    bd.querySelector('#ra17AddKest').addEventListener('click', () => {
      const f = loadFeed(); f.kestrel++; f.history.push('kestrel'); saveFeed(f); render();
    });
    bd.querySelector('#ra17UndoFeed').addEventListener('click', () => {
      const f = loadFeed(); const last = f.history.pop();
      if (last === 'dusk' && f.dusk > 0) f.dusk--;
      if (last === 'kestrel' && f.kestrel > 0) f.kestrel--;
      saveFeed(f); render();
    });
    bd.querySelector('#ra17PrintBtn').addEventListener('click', () => window.print());
  }

  function build(){
    let bd = document.getElementById('ra1700Backdrop');
    if (bd) return bd;
    bd = document.createElement('div');
    bd.id = 'ra1700Backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', 'OrnOps Research Analytics');
    bd.innerHTML =
      '<div id="ra1700Modal">' +
        '<div class="ra17-head">' +
          '<div><div style="font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:#8bb4ab;font-weight:700">OrnOps · v17.0.0</div><strong style="font-size:17px">Research Analytics &amp; Field Monograph</strong></div>' +
          '<button type="button" class="ra17-btn ghost ra17-noprint" id="ra17Close">Close</button>' +
        '</div>' +
        '<div class="ra17-body"></div>' +
      '</div>';
    document.body.appendChild(bd);
    bd.querySelector('#ra17Close').addEventListener('click', () => bd.classList.remove('open'));
    bd.addEventListener('click', e => { if (e.target === bd) bd.classList.remove('open'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && bd.classList.contains('open')) bd.classList.remove('open'); });
    return bd;
  }

  function open(){
    injectCSS();
    const bd = build();
    render();
    bd.classList.add('open');
  }

  function init(){
    injectCSS();
    const qb = document.getElementById('ooQuickBar1516');
    if (qb && !document.getElementById('ra1700QbBtn')) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'ra1700QbBtn'; b.className = 'oo16-chip';
      b.textContent = 'Analytics';
      b.addEventListener('click', open);
      qb.appendChild(b);
    }
    window.OrnOpsAnalytics1700 = { open, render };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
