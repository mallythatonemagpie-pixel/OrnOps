/* OrnOps x WeatherOps v17.1.8.0 — Display modes (Phase 2 Aurora)
   Midnight / Aurora / Daylight / OLED black, suite-wide persisted in
   suitehub_display_mode_v1 {mode, auto, perApp:{}}. Optional auto by
   Melbourne time: Daylight 07:00-17:59, Aurora 18:00-21:59,
   Midnight 22:00-04:59, OLED 05:00-06:59 (pre-dawn nest checks).
   Per-app override optional; default suite-wide. Atmospheric tint adapts
   via CSS glow opacity per mode. Eco/reduced-motion: no transitions.
   VR quiet. Guarded throughout. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteDisplayModes) return;
  var VERSION = '17.1.8.0';
  var KEY = 'suitehub_display_mode_v1';
  var MODES = ['midnight', 'aurora', 'daylight', 'oled'];
  var LABELS = { midnight: 'Midnight', aurora: 'Aurora', daylight: 'Daylight', oled: 'OLED black' };
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function pageKind() {
    var p = ''; try { p = location.pathname || ''; } catch (e) {}
    if (/\/ornops(\/|$)/i.test(p)) return 'ornops';
    if (/\/weatherops(\/|$)/i.test(p)) return 'weatherops';
    if (/\/vr(\/|$)/i.test(p)) return 'vr';
    if (/\/roadmap(\/|$)/i.test(p)) return 'roadmap';
    return 'launcher';
  }
  var kind = pageKind();
  function config() {
    var out = { mode: 'aurora', auto: false, perApp: {} };
    try {
      var raw = lsGet(KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && MODES.indexOf(p.mode) >= 0) out.mode = p.mode;
        if (p && typeof p.auto === 'boolean') out.auto = p.auto;
        if (p && p.perApp && typeof p.perApp === 'object') {
          for (var k in p.perApp) if (MODES.indexOf(p.perApp[k]) >= 0) out.perApp[k] = p.perApp[k];
        }
      }
    } catch (e) {}
    return out;
  }
  var cfg = config();
  function save() { lsSet(KEY, JSON.stringify(cfg)); }
  /* Pure + testable: mode for a Melbourne hour (0-23). */
  function autoModeForHour(h) {
    h = ((h % 24) + 24) % 24;
    if (h >= 7 && h < 18) return 'daylight';
    if (h >= 18 && h < 22) return 'aurora';
    if (h >= 5 && h < 7) return 'oled';
    return 'midnight';
  }
  function melbourneHour(date) {
    try {
      var s = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', hour: 'numeric', hourCycle: 'h23' }).format(date || new Date());
      var h = parseInt(s, 10);
      if (isFinite(h)) return h % 24;
    } catch (e) {}
    return (date || new Date()).getHours();
  }
  function effectiveMode() {
    if (cfg.perApp[kind]) return cfg.perApp[kind];
    if (cfg.auto) return autoModeForHour(melbourneHour());
    return cfg.mode;
  }
  var pill = null, panel = null;
  function apply() {
    var m = effectiveMode();
    try {
      document.documentElement.setAttribute('data-display-mode', m);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content',
        m === 'daylight' ? '#f2f7f3' : m === 'oled' ? '#000000' :
        m === 'midnight' ? '#050a18' : '#071416');
    } catch (e) {}
    if (pill) {
      pill.textContent = '◐ Display: ' + LABELS[m] + (cfg.auto && !cfg.perApp[kind] ? ' (auto)' : '');
      pill.setAttribute('aria-label', 'Display mode settings, currently ' + LABELS[m]);
    }
    renderPanelState();
    return m;
  }
  function setMode(m, scope) {
    if (MODES.indexOf(m) < 0) return false;
    if (scope === 'app') cfg.perApp[kind] = m;
    else { cfg.mode = m; cfg.auto = false; delete cfg.perApp[kind]; }
    save(); apply(); return true;
  }
  function setAuto(on) { cfg.auto = !!on; if (on) delete cfg.perApp[kind]; save(); apply(); return cfg.auto; }
  function cycle() {
    var i = MODES.indexOf(effectiveMode());
    return setMode(MODES[(i + 1) % MODES.length]);
  }
  function openPanel() {
    if (!panel) buildPanel();
    if (!panel) return false;
    panel.hidden = false; renderPanelState();
    var b = panel.querySelector('[aria-pressed="true"]') || panel.querySelector('button');
    if (b) try { b.focus(); } catch (e) {}
    return true;
  }
  function closePanel() { if (panel) panel.hidden = true; }
  function renderPanelState() {
    if (!panel) return;
    var m = effectiveMode();
    var btns = panel.querySelectorAll('[data-disp-mode]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed',
        btns[i].getAttribute('data-disp-mode') === m ? 'true' : 'false');
    }
    var a = panel.querySelector('[data-disp-auto]'); if (a) a.checked = !!cfg.auto;
    var pa = panel.querySelector('[data-disp-perapp]'); if (pa) pa.checked = !!cfg.perApp[kind];
    var note = panel.querySelector('[data-disp-note]');
    if (note) note.textContent = 'Now: ' + LABELS[m] +
      (cfg.perApp[kind] ? ' (this app only)' : cfg.auto ? ' (auto, Melbourne time)' : ' (suite-wide)') +
      '. Auto: Daylight 7am–6pm, Aurora 6–10pm, Midnight 10pm–5am, OLED 5–7am.';
  }
  function buildPanel() {
    try {
      panel = document.createElement('div');
      panel.className = 'disp-mode-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Display mode settings');
      panel.hidden = true;
      panel.innerHTML =
        '<h2>Display mode</h2>' +
        '<p>Midnight, Aurora, Daylight or true-black OLED. ' +
        'Atmospheric effects adapt to each mode.</p>' +
        '<div class="disp-mode-grid" role="group" aria-label="Display mode">' +
        MODES.map(function (m) {
          return '<button type="button" data-disp-mode="' + m + '">' + LABELS[m] + '</button>';
        }).join('') + '</div>' +
        '<label class="disp-mode-check"><input type="checkbox" data-disp-auto> ' +
        'Auto by Melbourne time</label>' +
        '<label class="disp-mode-check"><input type="checkbox" data-disp-perapp> ' +
        'This app only (per-app override)</label>' +
        '<div class="disp-mode-note" data-disp-note></div>';
      document.body.appendChild(panel);
      panel.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('[data-disp-mode]') : null;
        if (!b) return;
        var pa = panel.querySelector('[data-disp-perapp]');
        setMode(b.getAttribute('data-disp-mode'), pa && pa.checked ? 'app' : 'suite');
      });
      var a = panel.querySelector('[data-disp-auto]');
      if (a) a.addEventListener('change', function () { setAuto(a.checked); });
      var pa2 = panel.querySelector('[data-disp-perapp]');
      if (pa2) pa2.addEventListener('change', function () {
        if (!pa2.checked) { delete cfg.perApp[kind]; save(); apply(); }
        else { cfg.perApp[kind] = effectiveMode(); save(); apply(); }
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && panel && !panel.hidden) closePanel();
      });
      document.addEventListener('pointerdown', function (ev) {
        if (panel && !panel.hidden && !panel.contains(ev.target) &&
            pill && ev.target !== pill && !pill.contains(ev.target)) closePanel();
      }, true);
    } catch (e) { panel = null; }
  }
  function init() {
    apply(); /* apply even on roadmap; pill everywhere except VR */
    if (kind === 'vr') return;
    try {
      pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'disp-mode-toggle';
      pill.setAttribute('aria-haspopup', 'dialog');
      pill.addEventListener('click', function () {
        if (panel && !panel.hidden) closePanel(); else openPanel();
      });
      document.body.appendChild(pill);
      if (window.SuiteFloatingToolbar && window.SuiteFloatingToolbar.refresh) {
        try { window.SuiteFloatingToolbar.refresh(); } catch (e) {}
      }
      apply();
      setInterval(function () { if (cfg.auto) apply(); }, 60000);
    } catch (e) {}
  }
  window.SuiteDisplayModes = {
    version: VERSION, modes: MODES.slice(), labels: LABELS,
    getMode: effectiveMode, setMode: setMode, setAuto: setAuto,
    cycle: cycle, openPanel: openPanel, closePanel: closePanel,
    autoModeForHour: autoModeForHour, melbourneHour: melbourneHour,
    config: function () { return JSON.parse(JSON.stringify(cfg)); }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else init();
})();
