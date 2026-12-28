/* OrnOps x WeatherOps TESTER LAB v17.0.0.30 — Isolated Tester Environment, Inline Header Pill & Cursor Layer Setting */
(function(){
  'use strict';
  const PREFIX = 'tester_';
  const MODE_KEY = 'tester_mode_active_v17009';
  const CURSOR_LAYER_KEY = 'suitehub_cursor_layer_v1';
  const CURSOR_BEHIND_SIDEBAR_KEY = 'suitehub_cursor_behind_sidebar_v1';
  const FORCE_VR_KEY = 'suitehub_force_vr_link_v1';
  const BLIND_WATCH_KEY = 'suitehub_blind_watch_v1';
  const WX_KEY = 'wo_last_wx_v1516';
  let _xrSupported = false;
  const CURSOR_MODES = ['soft', 'behind', 'over', 'off'];
  const CURSOR_LABELS = { soft: 'Soft Over', behind: 'Behind UI', over: 'Over UI', off: 'Off' };

  function get(key, fallback){
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch(e) { return fallback; }
  }
  function set(key, val){
    try { localStorage.setItem(PREFIX + key, JSON.stringify(val)); } catch(e){}
  }
  function isActive(){
    try {
      const v = localStorage.getItem(MODE_KEY);
      return v === '1' || v === 'true'; // defaults OFF (Normal mode) on fresh load
    } catch(e) { return false; }
  }

  function getCursorLayer(){
    try {
      const v = localStorage.getItem(CURSOR_LAYER_KEY);
      return CURSOR_MODES.indexOf(v) !== -1 ? v : 'soft';
    } catch(e) { return 'soft'; }
  }
  function isBehindSidebar(){
    try {
      const v = localStorage.getItem(CURSOR_BEHIND_SIDEBAR_KEY);
      return v === null ? true : (v === '1' || v === 'true'); // defaults ON
    } catch(e) { return true; }
  }
  function setBehindSidebar(on){
    const next = !!on;
    try { localStorage.setItem(CURSOR_BEHIND_SIDEBAR_KEY, next ? '1' : '0'); } catch(e){}
    applyCursorLayer();
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('tap', false);
    if (typeof window.toast === 'function') {
      window.toast(next ? 'Cursor glow: behind sidebar.' : 'Cursor glow: over sidebar.');
    }
    return next;
  }
  function toggleBehindSidebar(){ return setBehindSidebar(!isBehindSidebar()); }

  function isBlindWatch(){
    try {
      const v = localStorage.getItem(BLIND_WATCH_KEY);
      return v === '1' || v === 'true'; // default false
    } catch(e) { return false; }
  }
  function applyBlindWatch(){
    const on = isBlindWatch();
    if (document.documentElement) {
      document.documentElement.setAttribute('data-blind-watch', on ? 'on' : 'off');
    }
    const bb = document.getElementById('testerBlindToggle17021');
    if (bb) {
      bb.setAttribute('aria-pressed', on ? 'true' : 'false');
      bb.textContent = on ? 'Blind-Watch: On' : 'Blind-Watch: Off';
      bb.style.borderColor = on ? 'rgba(245,158,11,0.75)' : 'rgba(255,255,255,0.22)';
      bb.style.background = on ? 'rgba(120,53,15,0.45)' : 'rgba(255,255,255,0.05)';
      bb.style.color = on ? '#fcd34d' : '#cbd5e1';
    }
    return on;
  }
  function setBlindWatch(on){
    const next = !!on;
    try { localStorage.setItem(BLIND_WATCH_KEY, next ? '1' : '0'); } catch(e){}
    applyBlindWatch();
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('tap', false);
    if (typeof window.toast === 'function') {
      window.toast(next ? 'Blind-Watch mode ON (low-glare amber).' : 'Blind-Watch mode OFF.');
    }
    return next;
  }
  function toggleBlindWatch(){ return setBlindWatch(!isBlindWatch()); }

  function buildMiniHudData(){
    try {
      const raw = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return { hasWx: false, tempC: null, windKmh: null, windDeg: null, dirArrow: '', heatWatch: false };
      let tempC = null, windKmh = null, windDeg = null;
      for (const k of ['temp', 'temperature', 'tempC', 'temp_c', 'temperature_2m']) {
        const n = Number(raw[k]);
        if (Number.isFinite(n)) { tempC = n; break; }
      }
      for (const k of ['wind', 'windKmh', 'wind_speed_10m', 'windSpeed', 'wind_kmh']) {
        const n = Number(raw[k]);
        if (Number.isFinite(n)) { windKmh = n; break; }
      }
      for (const k of ['windDir', 'wind_dir', 'wind_direction_10m', 'windDeg']) {
        const n = Number(raw[k]);
        if (Number.isFinite(n)) { windDeg = ((n % 360) + 360) % 360; break; }
      }
      const arrows = ['↑','↗','→','↘','↓','↙','←','↖'];
      const dirArrow = windDeg !== null ? arrows[Math.round(windDeg / 45) % 8] : (windKmh !== null ? '↗' : '');
      const hasWx = tempC !== null || windKmh !== null;
      return { hasWx, tempC, windKmh, windDeg, dirArrow, heatWatch: tempC !== null && tempC >= 32 };
    } catch(e) {
      return { hasWx: false, tempC: null, windKmh: null, windDeg: null, dirArrow: '', heatWatch: false };
    }
  }
  function mountMiniHud(){
    const isOrnops = typeof location !== 'undefined' && /\/ornops(\/|$)/i.test(location.pathname || '');
    if (!isOrnops) return null;
    const top = document.getElementById('top');
    if (!top || !top.parentNode) return null;
    let strip = document.getElementById('ooWxMiniHud17021');
    if (!strip) {
      strip = document.createElement('a');
      strip.id = 'ooWxMiniHud17021';
      strip.href = '../weatherops/index.html';
      strip.setAttribute('aria-label', 'Open WeatherOps live conditions');
      strip.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin:0 0 10px;padding:4px 11px;border-radius:999px;font-size:11px;font-weight:700;text-decoration:none;border:1px solid rgba(94,234,212,0.28);background:rgba(12,26,24,0.72);color:#cdeae2;max-width:100%;width:fit-content;white-space:nowrap;';
      top.insertAdjacentElement('afterend', strip);
    }
    const d = buildMiniHudData();
    if (!d.hasWx) {
      strip.innerHTML = `<span style="opacity:.75;">WeatherOps · No cached wx</span>`;
      return strip;
    }
    const parts = [];
    if (d.tempC !== null) parts.push(`${Math.round(d.tempC)}°C`);
    if (d.windKmh !== null) parts.push(`${d.dirArrow} ${Math.round(d.windKmh)} km/h`);
    const heat = d.heatWatch
      ? `<span style="padding:1px 6px;border-radius:999px;font-size:9.5px;font-weight:800;border:1px solid rgba(248,113,113,0.58);background:rgba(127,29,29,0.45);color:#fecaca;">Heat Watch</span>`
      : '';
    strip.innerHTML = `<span style="color:#7df3de;">Wx</span><span>${parts.join(' · ')}</span>${heat}`;
    return strip;
  }

  function handleQuickKey(e){
    if (!e || e.ctrlKey || e.metaKey || e.altKey) return false;
    const tgt = e.target;
    if (tgt) {
      const tag = String(tgt.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tgt.isContentEditable) return false;
    }
    const k = String(e.key || '').toLowerCase();
    if (k === 't') { toggleMode(); return true; }
    if (k === 'b') { toggleBlindWatch(); return true; }
    if (k === 'd') {
      if (isActive() && window.SuitePairProfiles && typeof window.SuitePairProfiles.open === 'function') {
        window.SuitePairProfiles.open();
        return true;
      }
      return false;
    }
    if (k === 'w') {
      try {
        const p = (typeof location !== 'undefined' && location.pathname) || '';
        if (/\/weatherops(\/|$)/i.test(p)) return false;
        const target = /\/(ornops|vr)(\/|$)/i.test(p) ? '../weatherops/index.html' : './weatherops/index.html';
        if (typeof location !== 'undefined') location.href = target;
        return true;
      } catch(err) { return false; }
    }
    return false;
  }

  function isVrHeadset(){
    if (_xrSupported) return true;
    try {
      const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      return /Oculus|Quest|PICO|Vive|VisionOS|Wolvic|\bVR\b|Headset/i.test(ua);
    } catch(e) { return false; }
  }
  function forceVrLink(){
    try {
      const v = localStorage.getItem(FORCE_VR_KEY);
      return v === '1' || v === 'true'; // default false
    } catch(e) { return false; }
  }
  function shouldShowVrLink(){ return forceVrLink() || isVrHeadset(); }
  function applyVrLinkVisibility(){
    const show = shouldShowVrLink();
    if (document.documentElement) {
      document.documentElement.setAttribute('data-show-vr', show ? 'on' : 'off');
    }
    const vb = document.getElementById('testerVrToggle17017');
    if (vb) {
      const forced = forceVrLink();
      vb.setAttribute('aria-pressed', forced ? 'true' : 'false');
      vb.textContent = forced ? 'Show VR Link: On' : 'Show VR Link: Off';
      vb.style.borderColor = forced ? 'rgba(94,234,212,0.65)' : 'rgba(255,255,255,0.22)';
      vb.style.background = forced ? 'rgba(45,212,191,0.18)' : 'rgba(255,255,255,0.05)';
      vb.style.color = forced ? '#99f6e4' : '#cbd5e1';
    }
    return show;
  }
  function setForceVrLink(on){
    const next = !!on;
    try { localStorage.setItem(FORCE_VR_KEY, next ? '1' : '0'); } catch(e){}
    applyVrLinkVisibility();
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('tap', false);
    if (typeof window.toast === 'function') {
      window.toast(next ? 'VR link enabled on this device.' : 'VR link set to headset-only auto-detect.');
    }
    return next;
  }
  function toggleForceVrLink(){ return setForceVrLink(!forceVrLink()); }

  // Async WebXR probe — auto-reveals VR link on real headsets
  try {
    if (typeof navigator !== 'undefined' && navigator.xr && typeof navigator.xr.isSessionSupported === 'function') {
      navigator.xr.isSessionSupported('immersive-vr').then((ok) => {
        if (ok) { _xrSupported = true; applyVrLinkVisibility(); }
      }).catch(() => {});
    }
  } catch(e){}

  function syncCursorLayerControls(){
    const mode = getCursorLayer();
    if (!document.querySelectorAll) return;
    document.querySelectorAll('[data-cursor-layer-btn]').forEach((btn) => {
      const active = btn.getAttribute('data-cursor-layer-btn') === mode;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const bs = isBehindSidebar();
    document.querySelectorAll('[data-cursor-behind-sidebar-toggle]').forEach((btn) => {
      btn.classList.toggle('is-active', bs);
      btn.classList.toggle('active', bs);
      btn.setAttribute('aria-pressed', bs ? 'true' : 'false');
      btn.textContent = bs ? 'Behind sidebar: On' : 'Behind sidebar: Off';
    });
  }
  function applyCursorLayer(){
    const mode = getCursorLayer();
    if (document.documentElement) {
      document.documentElement.setAttribute('data-cursor-layer', mode);
      document.documentElement.setAttribute('data-cursor-behind-sidebar', isBehindSidebar() ? 'on' : 'off');
    }
    syncCursorLayerControls();
    if (window.SuiteAuraV3 && typeof window.SuiteAuraV3.apply === 'function') {
      try { window.SuiteAuraV3.apply(); } catch(e){}
    }
    return mode;
  }
  function setCursorLayer(mode){
    const next = CURSOR_MODES.indexOf(mode) !== -1 ? mode : 'soft';
    try { localStorage.setItem(CURSOR_LAYER_KEY, next); } catch(e){}
    applyCursorLayer();
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('tap', false);
    if (typeof window.toast === 'function') {
      window.toast(`Cursor glow: ${CURSOR_LABELS[next]}.`);
    }
    return next;
  }

  // Apply cursor layer attribute immediately before paint
  try {
    if (document.documentElement) {
      document.documentElement.setAttribute('data-cursor-layer', getCursorLayer());
      document.documentElement.setAttribute('data-cursor-behind-sidebar', isBehindSidebar() ? 'on' : 'off');
      document.documentElement.setAttribute('data-show-vr', shouldShowVrLink() ? 'on' : 'off');
      document.documentElement.setAttribute('data-blind-watch', isBlindWatch() ? 'on' : 'off');
    }
  } catch(e){}

  function buildCursorRowHtml(idPrefix){
    const mode = getCursorLayer();
    return (
      `<div class="tl-cursor-row-17014" role="group" aria-label="Cursor glow layer">` +
        `<span class="tl-cursor-lbl-17014">Cursor glow</span>` +
        `<div class="tl-cursor-chips-17014">` +
          CURSOR_MODES.map((m) => {
            const act = m === mode;
            return `<button type="button" id="${idPrefix}_${m}" data-cursor-layer-btn="${m}" class="tl-cursor-chip-17014${act ? ' is-active active' : ''}" aria-pressed="${act ? 'true' : 'false'}">${CURSOR_LABELS[m]}</button>`;
          }).join('') +
        `</div>` +
        `</div>` +
        `<div style="width:100%;display:flex;justify-content:flex-end;margin-top:4px;">` +
          `<button type="button" id="${idPrefix}_bs" data-cursor-behind-sidebar-toggle="1" class="tl-cursor-chip-17014${isBehindSidebar() ? ' is-active active' : ''}" aria-pressed="${isBehindSidebar() ? 'true' : 'false'}">${isBehindSidebar() ? 'Behind sidebar: On' : 'Behind sidebar: Off'}</button>` +
        `</div>` +
      `</div>`
    );
  }

  function mountCursorSettingInApps(){
    // WeatherOps existing aura settings container
    const auraSetting = document.querySelector('.aura-setting-1512');
    if (auraSetting && !document.getElementById('woCursorLayerSetting17014')) {
      const wrap = document.createElement('div');
      wrap.id = 'woCursorLayerSetting17014';
      wrap.style.cssText = 'margin-top:8px;width:100%;';
      wrap.innerHTML = buildCursorRowHtml('woCur17014');
      auraSetting.insertAdjacentElement('afterend', wrap);
    }
    // OrnOps Settings card (#wxopsSettingsCard)
    const ooCard = document.getElementById('wxopsSettingsCard');
    if (ooCard && !document.getElementById('ooCursorLayerSetting17014')) {
      const wrap = document.createElement('div');
      wrap.id = 'ooCursorLayerSetting17014';
      wrap.style.cssText = 'margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);';
      wrap.innerHTML = buildCursorRowHtml('ooCur17014');
      ooCard.appendChild(wrap);
    }
    syncCursorLayerControls();
    applyVrLinkVisibility();
    applyBlindWatch();
  }

  function syncUI(){
    const on = isActive();
    if (document.documentElement) {
      document.documentElement.setAttribute('data-tester-mode', on ? 'on' : 'off');
      document.documentElement.setAttribute('data-cursor-layer', getCursorLayer());
      document.documentElement.setAttribute('data-cursor-behind-sidebar', isBehindSidebar() ? 'on' : 'off');
    }
    const badge = document.getElementById('testerBadge17007');
    if (badge) badge.remove();
    const sb = document.getElementById('sidebarTesterBtn17008');
    if (sb) {
      const txt = sb.lastChild;
      if (txt && txt.nodeType === 3) txt.nodeValue = on ? 'Tester Lab · On' : 'Tester Lab';
    }
    const pairBtn = document.getElementById('sidebarPairBtn17008');
    if (pairBtn) {
      pairBtn.style.display = on ? '' : 'none';
      pairBtn.hidden = !on;
      pairBtn.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
    const popPair = document.getElementById('testerOpenPair17008');
    if (popPair) {
      popPair.style.display = on ? '' : 'none';
      popPair.hidden = !on;
    }
    const hb = document.getElementById('testerHeaderBtn17011');
    if (hb) {
      hb.setAttribute('aria-pressed', on ? 'true' : 'false');
      hb.classList.toggle('is-active', on);
      hb.innerHTML = on
        ? '<span class="tl-dot-17011" aria-hidden="true"></span>Tester · Active'
        : 'Tester Lab';
    }
    const eb = document.getElementById('testerExportBtn17018');
    if (eb) eb.onclick = () => exportTesterLogs();
    const cb = document.getElementById('testerCopyBtn17018');
    if (cb) cb.onclick = () => copyTesterLogs();
    const bt = document.getElementById('testerBlindToggle17021');
    if (bt) bt.onclick = () => { toggleBlindWatch(); };
    const vt = document.getElementById('testerVrToggle17017');
    if (vt) vt.onclick = () => { toggleForceVrLink(); };
    syncCursorLayerControls();
    applyVrLinkVisibility();
  }

  function setMode(on){
    const next = !!on;
    try { localStorage.setItem(MODE_KEY, next ? '1' : '0'); } catch(e){}
    syncUI();
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play(next ? 'confirm' : 'tap', false);
    if (typeof window.toast === 'function') {
      window.toast(next ? 'Tester profile tools enabled. Ordinary notebook controls still save normally.' : 'Exited Tester Mode (normal view).');
    }
    return next;
  }
  function enter(){ return setMode(true); }
  function exit(){ return setMode(false); }
  function toggleMode(){ return setMode(!isActive()); }

  function listKeys(){
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PREFIX) && k !== MODE_KEY) out.push(k);
      }
    } catch(e){}
    return out;
  }
  function resetAll(){
    const keys = listKeys();
    keys.forEach(k => { try { localStorage.removeItem(k); } catch(e){} });
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('confirm', false);
    if (typeof window.toast === 'function') window.toast(`Reset ${keys.length} tester item(s). Live data untouched.`);
    if (window.SuitePairProfiles && window.SuitePairProfiles.refresh) window.SuitePairProfiles.refresh();
    return keys.length;
  }

  function buildExportPayload(){
    const data = {};
    listKeys().forEach((k) => {
      try {
        const raw = localStorage.getItem(k);
        try { data[k] = JSON.parse(raw); } catch(e) { data[k] = raw; }
      } catch(e){}
    });
    const d = new Date();
    return {
      app: 'OrnOps x WeatherOps Tester Lab',
      version: '17.0.0.30',
      exportedAt: d.toISOString(),
      keyCount: Object.keys(data).length,
      keys: data
    };
  }
  function exportTesterLogs(){
    const payload = buildExportPayload();
    const json = JSON.stringify(payload, null, 2);
    const stamp = payload.exportedAt.slice(0, 10);
    const filename = `ornops-tester-logs-${stamp}.json`;
    try {
      if (typeof Blob === 'function' && typeof URL !== 'undefined' && URL.createObjectURL) {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        if (document.body && document.body.appendChild) document.body.appendChild(a);
        if (typeof a.click === 'function') a.click();
        if (a.remove) a.remove();
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch(e){} }, 1200);
      }
    } catch(e){}
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('confirm', false);
    if (typeof window.toast === 'function') window.toast(`Exported ${payload.keyCount} tester key(s) to ${filename}.`);
    return payload;
  }
  function copyTesterLogs(){
    const payload = buildExportPayload();
    const json = JSON.stringify(payload, null, 2);
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(json).then(() => {
        if (typeof window.toast === 'function') window.toast(`Copied ${payload.keyCount} tester key(s) JSON.`);
      }).catch(() => {
        if (typeof window.toast === 'function') window.toast('Clipboard unavailable — use Export Tester Logs.');
      });
    } else if (typeof window.toast === 'function') {
      window.toast('Clipboard unavailable — use Export Tester Logs.');
    }
    return payload;
  }

  function injectStyles(){
    if (document.getElementById('testerBadgeStyle17009')) return;
    const st = document.createElement('style');
    st.id = 'testerBadgeStyle17009';
    st.textContent =
      // Low-glare Blind-Watch Mode (v17.0.0.21 — warm amber 5 AM watch theme)
      'html[data-blind-watch="on"]{filter:brightness(0.68) sepia(0.38) hue-rotate(-14deg) saturate(0.88);background:#090502!important;}' +
      'html[data-blind-watch="on"] body{background:#090502!important;color:#f5d0a1!important;}' +
      'html[data-blind-watch="on"] .aura-v3-orb-1512{opacity:0.08!important;}' +
      // VR link gated to VR headsets or forced Tester Lab toggle
      'html[data-show-vr="off"] a[href$="/vr/index.html"],html:not([data-show-vr="on"]) a[href$="/vr/index.html"],html[data-show-vr="off"] a[href="./vr/index.html"],html:not([data-show-vr="on"]) a[href="./vr/index.html"],html[data-show-vr="off"] a[href="../vr/index.html"],html:not([data-show-vr="on"]) a[href="../vr/index.html"]{display:none!important;}' +
      // Dusk & Kestrel gated to Tester Mode ON
      'html[data-tester-mode="off"] #ppQuickFab17018,html:not([data-tester-mode="on"]) #ppQuickFab17018{display:none!important;}@media (min-width:901px){#ppQuickFab17018{display:none!important;}}html[data-tester-mode="off"] #sidebarPairBtn17008,html:not([data-tester-mode="on"]) #sidebarPairBtn17008{display:none!important;}' +
      // Cursor Aura layer modes (v17.0.0.21) — cards(1) < orb(15) < #top(25) < sidebar(35) < modals(9850+)
      '.aura-v3-orb-1512{pointer-events:none!important;}' +
      'html[data-cursor-layer] main,html[data-cursor-layer] #work,html[data-cursor-layer] .card,html[data-cursor-layer] .panel,html[data-cursor-layer] .bento-tile-15261,html[data-cursor-layer] .ga-card-151,html[data-cursor-layer] .paths-panel{position:relative;z-index:1;}' +
      'html[data-cursor-layer] #top,html[data-cursor-layer] #mobile{position:relative;z-index:25;}' +
      'html[data-cursor-layer] #side,html[data-cursor-layer] #sidebar,html[data-cursor-layer] aside.sidebar,html[data-cursor-layer] nav.rail,html[data-cursor-layer] #bottom{z-index:35;}' +
      '@media (min-width:901px){html[data-cursor-layer] #sidebar,html[data-cursor-layer] aside.sidebar{position:relative;z-index:35;}}' +
      '@media (max-width:900px){html[data-cursor-layer] #side,html[data-cursor-layer] #sidebar,html[data-cursor-layer] aside.sidebar{z-index:60;}}' +
      'html[data-cursor-layer="soft"] .aura-v3-orb-1512,html:not([data-cursor-layer]) .aura-v3-orb-1512,html[data-cursor-layer="over"] .aura-v3-orb-1512{z-index:15!important;mix-blend-mode:screen!important;visibility:visible!important;}' +
      'html[data-cursor-behind-sidebar="off"][data-cursor-layer="soft"] .aura-v3-orb-1512,html[data-cursor-behind-sidebar="off"][data-cursor-layer="over"] .aura-v3-orb-1512{z-index:950!important;mix-blend-mode:screen!important;visibility:visible!important;}' +
      'html[data-cursor-layer="behind"] .aura-v3-orb-1512{z-index:0!important;mix-blend-mode:screen!important;visibility:visible!important;}' +
      'html[data-cursor-layer="off"] .aura-v3-orb-1512{opacity:0!important;visibility:hidden!important;display:none!important;}' +
      // Cursor layer chips UI
      '.tl-cursor-row-17014{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:2px 0 10px;}' +
      '.tl-cursor-lbl-17014{font-size:11px;font-weight:700;letter-spacing:.04em;color:#b9d8ce;white-space:nowrap;}' +
      '.tl-cursor-chips-17014{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;}' +
      '.tl-cursor-chip-17014{appearance:none;border:1px solid rgba(94,234,212,0.28);background:rgba(255,255,255,0.04);color:#cdeae2;border-radius:999px;padding:3px 9px;font-size:10.5px;font-weight:700;cursor:pointer;transition:background 140ms ease,border-color 140ms ease,color 140ms ease;}' +
      '.tl-cursor-chip-17014:hover{border-color:rgba(94,234,212,0.58);color:#ecfdf5;}' +
      '.tl-cursor-chip-17014.is-active,.tl-cursor-chip-17014.active{background:rgba(45,212,191,0.22);border-color:rgba(94,234,212,0.72);color:#99f6e4;}' +
      // Golden inline header pill
      '#testerHeaderBtn17011{' +
        'flex:0 0 auto;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;' +
        'height:38px;padding:0 14px;border-radius:999px;font-size:12.5px;font-weight:700;' +
        'border:1px solid rgba(245,196,81,0.55);background:linear-gradient(135deg,rgba(245,196,81,0.14),rgba(217,155,38,0.08));color:#f5c451;' +
        'cursor:pointer;transition:border-color 165ms ease,background 165ms ease,color 165ms ease,box-shadow 165ms ease;' +
      '}' +
      '#testerHeaderBtn17011:hover{border-color:rgba(255,217,125,0.8);background:linear-gradient(135deg,rgba(245,196,81,0.22),rgba(217,155,38,0.14));color:#ffd97d;}' +
      '#testerHeaderBtn17011.is-active{' +
        'border-color:rgba(255,217,125,0.88);background:linear-gradient(135deg,rgba(245,196,81,0.28),rgba(180,120,16,0.26));color:#ffd97d;' +
        'box-shadow:0 0 14px rgba(245,196,81,0.24);' +
      '}' +
      '.tl-dot-17011{width:7px;height:7px;border-radius:999px;background:#fbbf24;box-shadow:0 0 8px rgba(251,191,36,0.8);flex:0 0 auto;}' +
      // Bottom-left zero-overlap badge
      '#testerBadge17007{display:none!important;}' +
      '@media (max-width:900px){' +
        '#testerHeaderBtn17011{min-height:44px;height:44px;padding:0 12px;font-size:12px;}' +
      '}';
    document.head.appendChild(st);
  }

  function mountHeaderPill(){
    const hb = document.querySelector('#top .headerBtns');
    if (!hb) return;
    if (document.getElementById('testerHeaderBtn17011')) { syncUI(); return; }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'testerHeaderBtn17011';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-label', 'Open Tester Lab controls');
    btn.addEventListener('click', (ev) => { ev.stopPropagation(); toggleDrawer(btn); });
    const wx = document.getElementById('wxopsLink');
    if (wx && wx.parentNode === hb) wx.insertAdjacentElement('afterend', btn);
    else hb.insertBefore(btn, hb.firstChild);
    syncUI();
  }

  function mountBadge(){
    injectStyles();
    applyCursorLayer();
    const _staleBadge = document.getElementById('testerBadge17007');
    if (_staleBadge && _staleBadge.remove) _staleBadge.remove();
    mountHeaderPill();
    mountCursorSettingInApps();
    mountMiniHud();
    syncUI();
    const top = document.getElementById('top');
    if (top && typeof MutationObserver === 'function') {
      new MutationObserver(() => mountHeaderPill()).observe(top, { childList: true });
    }
  }

  function open(anchorEl){
    if (typeof window.drawer1601Set === 'function') { try { window.drawer1601Set(false, false); } catch(e){} }
    const existing = document.getElementById('testerPop17007');
    if (existing) existing.remove();
    const on = isActive();
    const count = listKeys().length;
    const hasPair = !!(window.SuitePairProfiles && typeof window.SuitePairProfiles.open === 'function');
    const pop = document.createElement('div');
    pop.id = 'testerPop17007';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Tester Lab controls');

    let posCss = 'left:max(12px, env(safe-area-inset-left));bottom:calc(max(12px, env(safe-area-inset-bottom)) + 36px);';
    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function' && window.innerWidth >= 640) {
      const r = anchorEl.getBoundingClientRect();
      const topPx = Math.max(12, Math.min(window.innerHeight - 260, Math.round(r.bottom + 8)));
      const leftPx = Math.max(12, Math.min(window.innerWidth - 320, Math.round(r.left)));
      posCss = `top:${topPx}px;left:${leftPx}px;max-height:calc(100dvh - ${topPx + 12}px);`;
    }
    pop.style.cssText =
      `position:fixed;${posCss}` +
      'z-index:9951;box-sizing:border-box;width:min(316px, calc(100vw - 24px));max-height:calc(100dvh - 130px);overflow:auto;overscroll-behavior:contain;padding:14px;border-radius:14px;' +
      'border:1px solid rgba(251,191,36,0.38);background:rgba(14,20,19,0.97);color:#e6f4f0;' +
      'box-shadow:0 16px 40px rgba(0,0,0,0.58);font-size:12.5px;';
    pop.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">` +
        `<div style="display:flex;align-items:center;gap:7px;">` +
          `<strong style="color:#fde68a;font-size:12px;letter-spacing:.06em;text-transform:uppercase;">Tester Lab · v17.0.0.30</strong>` +
          `<span style="padding:2px 7px;border-radius:999px;font-size:9.5px;font-weight:800;letter-spacing:.06em;border:1px solid ${on?'rgba(251,191,36,0.55)':'rgba(130,203,174,0.35)'};background:${on?'rgba(251,191,36,0.16)':'rgba(255,255,255,0.06)'};color:${on?'#fde68a':'#b9d8ce'};">${on?'ACTIVE':'NORMAL'}</span>` +
        `</div>` +
        `<button type="button" id="testerPopClose17007" aria-label="Close Tester Lab" style="background:transparent;border:none;color:#b9d8ce;font-size:16px;cursor:pointer;padding:0 4px;">×</button>` +
      `</div>` +
      `<p style="margin:0 0 10px;font-size:11.5px;opacity:.82;line-height:1.45;">${on ? 'Tester profile and quick-log actions use separate <code>tester_*</code> keys. Ordinary notebook and WeatherOps controls still use normal storage.' : 'Enter Tester Mode to reveal experimental profile and quick-log tools. Other app features are unchanged.'}</p>` +
      `<button type="button" id="testerModeBtn17009" style="width:100%;margin-bottom:8px;border:1px solid ${on?'rgba(251,191,36,0.55)':'rgba(45,212,191,0.55)'};background:${on?'rgba(251,191,36,0.18)':'rgba(45,212,191,0.18)'};color:${on?'#fde68a':'#7df3de'};border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">${on ? 'Exit Tester Mode' : 'Enter Tester Mode'}</button>` +
      (hasPair && on ? `<button type="button" id="testerOpenPair17008" style="width:100%;margin-bottom:10px;border:1px solid rgba(94,234,212,0.42);background:rgba(45,212,191,0.1);color:#7df3de;border-radius:999px;padding:7px 12px;font-size:11.5px;font-weight:700;cursor:pointer;">Open Dusk &amp; Kestrel Profiles</button>` : '') +
      `<div style="padding-top:8px;margin-top:2px;border-top:1px solid rgba(255,255,255,0.08);">` +
        buildCursorRowHtml('tlCur17014') +
      `</div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.08);">` +
        `<span style="font-size:11px;color:#fde68a;font-weight:700;">5 AM Blind-Watch</span>` +
        `<button type="button" id="testerBlindToggle17021" style="border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.05);color:#cbd5e1;border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:700;cursor:pointer;">Blind-Watch: Off</button>` +
      `</div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.08);">` +
        `<span style="font-size:11px;color:#b9d8ce;font-weight:700;">Horizon XR &middot; VR</span>` +
        `<button type="button" id="testerVrToggle17017" style="border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.05);color:#cbd5e1;border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:700;cursor:pointer;">Show VR Link: Off</button>` +
      `</div>` +
      `<button type="button" id="testerLab2Btn17029" style="width:100%;margin-bottom:8px;border:1px solid rgba(251,191,36,0.55);background:rgba(251,191,36,0.14);color:#fde68a;border-radius:999px;padding:7px 12px;font-size:11.5px;font-weight:700;cursor:pointer;">Tester Lab 2.0 · Controls, Diagnostics &amp; TEST Records</button>` +
      `<div style="display:flex;gap:6px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.08);">` +
        `<button type="button" id="testerExportBtn17018" style="flex:1;border:1px solid rgba(94,234,212,0.42);background:rgba(45,212,191,0.12);color:#99f6e4;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">Export Tester Logs</button>` +
        `<button type="button" id="testerCopyBtn17018" style="border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.06);color:#cbd5e1;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">Copy JSON</button>` +
      `</div>` +
      `<div style="font-size:10px;opacity:.68;padding:5px 0;border-top:1px solid rgba(255,255,255,0.08);text-align:center;">Keys: <code>T</code> Tester &middot; <code>D</code> Profiles &middot; <code>B</code> Blind-Watch &middot; <code>W</code> Wx</div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);">` +
        `<span style="font-size:11px;opacity:.75;">${count} tester key(s) saved</span>` +
        `<button type="button" id="testerResetBtn17007" style="border:1px solid rgba(248,113,113,0.55);background:rgba(127,29,29,0.35);color:#fecaca;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;">Reset Tester Data</button>` +
      `</div>`;
    document.body.appendChild(pop);
    pop.querySelectorAll('button').forEach(b=>{b.style.minHeight='44px';});
    document.getElementById('testerPopClose17007').onclick = () => pop.remove();
    document.getElementById('testerResetBtn17007').onclick = () => { if (window.confirm('Delete all Tester Lab logs and settings stored under tester_*? Export first if needed.')) { resetAll(); pop.remove(); } };
    document.getElementById('testerModeBtn17009').onclick = () => { toggleMode(); open(anchorEl); };
    const lab2 = document.getElementById('testerLab2Btn17029');
    if (lab2) lab2.onclick = () => { pop.remove(); if (window.SuiteTesterLab && window.SuiteTesterLab.openPanel) window.SuiteTesterLab.openPanel(); };
    const pb = document.getElementById('testerOpenPair17008');
    if (pb) pb.onclick = () => { pop.remove(); window.SuitePairProfiles.open(); };
    syncCursorLayerControls();
  }

  function toggleDrawer(anchorEl){
    const existing = document.getElementById('testerPop17007');
    if (existing) { existing.remove(); return; }
    open(anchorEl);
  }

  if (document.addEventListener) {
    document.addEventListener('keydown', handleQuickKey);
    document.addEventListener('click', (e) => {
      const bs = e.target && e.target.closest ? e.target.closest('[data-cursor-behind-sidebar-toggle]') : null;
      if (bs) { toggleBehindSidebar(); return; }
      const b = e.target && e.target.closest ? e.target.closest('[data-cursor-layer-btn]') : null;
      if (!b) return;
      setCursorLayer(b.getAttribute('data-cursor-layer-btn'));
    });
  }
  if (window.addEventListener) {
    window.addEventListener('storage', (e) => {
      if (e && (e.key === CURSOR_LAYER_KEY || e.key === CURSOR_BEHIND_SIDEBAR_KEY)) applyCursorLayer();
      if (e && e.key === MODE_KEY) syncUI();
      if (e && e.key === FORCE_VR_KEY) applyVrLinkVisibility();
      if (e && e.key === BLIND_WATCH_KEY) applyBlindWatch();
      if (e && e.key === WX_KEY) mountMiniHud();
    });
  }

  window.SuiteTesterEnv = {
    PREFIX, CURSOR_LAYER_KEY, get, set, isActive, setMode, enter, exit, toggleMode,
    CURSOR_BEHIND_SIDEBAR_KEY, FORCE_VR_KEY, BLIND_WATCH_KEY, isBlindWatch, setBlindWatch, toggleBlindWatch, applyBlindWatch, buildMiniHudData, mountMiniHud, handleQuickKey, isVrHeadset, forceVrLink, shouldShowVrLink, setForceVrLink, toggleForceVrLink, applyVrLinkVisibility, getCursorLayer, setCursorLayer, applyCursorLayer, isBehindSidebar, setBehindSidebar, toggleBehindSidebar,
    listKeys, resetAll, buildExportPayload, exportTesterLogs, copyTesterLogs, toggleDrawer, open, mountHeaderPill, mountCursorSettingInApps
  };
  window.SuiteTester = {
    open, toggle: toggleDrawer, reset: resetAll, buildExportPayload, exportLogs: exportTesterLogs, copyLogs: copyTesterLogs, isActive, enter, exit, toggleMode,
    getCursorLayer, setCursorLayer, isBehindSidebar, setBehindSidebar, toggleBehindSidebar, isVrHeadset, forceVrLink, shouldShowVrLink, setForceVrLink, toggleForceVrLink, isBlindWatch, setBlindWatch, toggleBlindWatch, buildMiniHudData, mountMiniHud, handleQuickKey
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBadge);
  else mountBadge();
})();
