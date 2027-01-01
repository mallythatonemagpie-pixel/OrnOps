/* OrnOps x WeatherOps v17.2.6.3 — Adaptive dashboards (additive, guarded)
   Dashboard card grids adapt their columns/spans to the space actually
   available: each known grid is measured with ResizeObserver (falling
   back to matchMedia/resize, then to the viewport media queries in
   assets/adaptive-dash.css) and given a column count that fits its real
   container width — so a grid beside the desktop sidebar and the same
   grid full-width on a phone lay out differently, correctly.

   Density: comfortable or compact. Automatic by width (compact on
   phone widths, comfortable wider) unless pinned with the on-screen
   Density toggle, which cycles Auto -> Comfortable -> Compact and
   persists on-device (suitehub_adapt_dash_v1). Compact also lowers the
   minimum card width, so more columns fit where there is room.

   Priority cards — the estimated hatch countdown (window 1-3 Jan 2027),
   nest status and key weather — are tagged and stay prominent and
   full-width on narrow widths (S23 Ultra and below, down to 320px),
   with no horizontal overflow. Nothing is reordered in the DOM and no
   observation/weather data is read or written; Dusk & Kestrel records
   are untouched. Aurora tokens/toggles, dynamic-nav drawers, swipe
   menus, cursor aura and floating dots are unchanged; layout changes
   are instant (no animation thrash) and eco/reduced-motion still the
   toggle transition via CSS. Horizon XR is deliberately untouched
   (quiet, no panel over the scene). Every lookup is guarded so a
   missing target disables only that piece.

   window.SuiteAdaptiveDash is the programmatic surface. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteAdaptiveDash) return;

  var VERSION = '17.2.6.3';
  var KEY = 'suitehub_adapt_dash_v1';
  var MODES = ['auto', 'comfortable', 'compact'];

  var doc = document, win = window;
  function $(s, r) { try { return (r || doc).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); } catch (e) { return []; } }
  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  function pageKind() {
    var p = '';
    try { p = win.location.pathname || ''; } catch (e) {}
    if (/\/ornops(\/|$)/i.test(p)) return 'ornops';
    if (/\/weatherops(\/|$)/i.test(p)) return 'weatherops';
    if (/\/vr(\/|$)/i.test(p)) return 'vr';
    return 'launcher';
  }
  var APP = pageKind();
  if (APP === 'vr') {
    /* Quiet in XR: expose a stub so diagnostics can see the layer loaded. */
    win.SuiteAdaptiveDash = { version: VERSION, app: APP, quiet: true };
    return;
  }

  /* ---------- density mode (auto / comfortable / compact) ---------- */
  function loadMode() {
    try {
      var raw = lsGet(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && MODES.indexOf(parsed.mode) !== -1) return parsed.mode;
        if (MODES.indexOf(raw) !== -1) return raw;
      }
    } catch (e) {}
    return 'auto';
  }
  var mode = loadMode();

  function viewportWidth() {
    try {
      return Math.max(0, win.innerWidth || (doc.documentElement && doc.documentElement.clientWidth) || 0);
    } catch (e) { return 0; }
  }
  /* Auto density: compact on phone widths, comfortable once there is
     room to breathe. Manual modes pin the density at every width. */
  function effectiveDensity() {
    if (mode === 'comfortable' || mode === 'compact') return mode;
    return viewportWidth() <= 560 ? 'compact' : 'comfortable';
  }
  function widthBand(w) {
    if (w <= 380) return 'xs';
    if (w <= 560) return 'sm';
    if (w <= 900) return 'md';
    if (w <= 1280) return 'lg';
    return 'xl';
  }

  /* ---------- grid catalogue ----------
     kind: standard (cards), wide (two-up panels), tile (small stats).
     min/max columns and the minimum card width per density decide how
     many columns fit the measured container. */
  var GRID_KINDS = [
    /* Launcher */
    ['.hz-grid', 'standard'], ['.bento-strip-15261', 'standard'],
    ['.paths-grid', 'wide'], ['.rm-body-15131', 'wide'],
    ['.acct-grid', 'standard'],
    /* OrnOps overview + tools */
    ['.stats', 'tile'], ['.h13-metrics', 'tile'], ['.h13-grid', 'standard'],
    ['.ev14-grid', 'standard'], ['.sp-grid', 'standard'],
    ['.oi-grid', 'wide'], ['.au16-grid', 'standard'],
    ['.oo16-grid', 'wide'], ['.r5-grid', 'standard'],
    ['.quickgrid12', 'tile'], ['.wildgrid12', 'standard'],
    /* WeatherOps dashboard */
    ['.grid-2', 'wide'], ['.grid-2-wide', 'wide'], ['.grid-3', 'standard'],
    ['.tile-grid', 'tile'], ['.wo-set-grid', 'standard'],
    ['.w15-grid', 'standard'], ['.sat-grid', 'standard'],
    /* Generic card grid shared by launcher/OrnOps (tagged last so the
       specific kinds above win if an element matches both). */
    ['.grid', 'standard']
  ];
  var KIND_RULES = {
    standard: { minCols: 1, maxCols: 4, minCard: { comfortable: 240, compact: 200 } },
    wide:     { minCols: 1, maxCols: 2, minCard: { comfortable: 340, compact: 300 } },
    tile:     { minCols: 2, maxCols: 4, minCard: { comfortable: 150, compact: 128 } }
  };
  /* Never adapt navigation, drawers, modals or the dynamic-nav panel. */
  var EXCLUDE = 'nav, aside, [role="navigation"], .dynav-panel, .modal, ' +
    '[class*="drawer"], [class*="sidebar"], #side, #sidebar';

  function columnsFor(kind, width, childCount, density) {
    var rule = KIND_RULES[kind] || KIND_RULES.standard;
    var gap = density === 'compact' ? 9 : 14;
    var minCard = rule.minCard[density] || rule.minCard.comfortable;
    var fit = Math.floor((Math.max(0, width) + gap) / (minCard + gap));
    var cols = Math.max(rule.minCols, Math.min(rule.maxCols, fit));
    if (childCount > 0) cols = Math.min(cols, Math.max(rule.minCols, childCount));
    /* A tile row narrower than two minimum tiles still stays two-up:
       tiles are small stats and minmax(0,1fr) keeps them overflow-free. */
    return cols;
  }

  var GRID_SELECTOR = GRID_KINDS.map(function (p) { return p[0]; }).join(',');
  var observed = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  var resizeObserver = null;
  if (typeof win.ResizeObserver === 'function') {
    try {
      resizeObserver = new win.ResizeObserver(function (entries) {
        (entries || []).forEach(function (entry) {
          try { layoutGrid(entry.target); } catch (e) {}
        });
      });
    } catch (e) { resizeObserver = null; }
  }

  function layoutGrid(el) {
    if (!el || !el.style) return 0;
    var kind = el.getAttribute('data-adapt-kind') || 'standard';
    var width = 0;
    try { width = el.clientWidth || el.getBoundingClientRect().width || 0; } catch (e) {}
    if (!width) return 0; /* hidden panel: CSS fallback covers it until shown */
    var kids = 0;
    try { kids = el.children ? el.children.length : 0; } catch (e) {}
    var cols = columnsFor(kind, width, kids, effectiveDensity());
    try {
      el.style.setProperty('grid-template-columns',
        'repeat(' + cols + ', minmax(0, 1fr))', 'important');
      el.setAttribute('data-adapt-cols', String(cols));
    } catch (e) {}
    return cols;
  }

  function tagGrids() {
    var tagged = 0;
    GRID_KINDS.forEach(function (pair) {
      $$(pair[0]).forEach(function (el) {
        try {
          if (el.getAttribute('data-adapt-grid') !== null) return;
          if (el.closest && el.closest(EXCLUDE)) return;
          if (!el.children || el.children.length < 2) return;
          var display = '';
          try { display = win.getComputedStyle(el).display; } catch (e) {}
          /* Hidden views report display:none; tag them anyway so the
             ResizeObserver lays them out the moment they are shown. */
          if (display && display !== 'grid' && display !== 'inline-grid' && display !== 'none') return;
          el.setAttribute('data-adapt-grid', '');
          el.setAttribute('data-adapt-kind', pair[1]);
          /* Media/table-bearing cards may span two columns when wide. */
          Array.prototype.forEach.call(el.children, function (child) {
            try {
              if (child.querySelector && child.querySelector('canvas, table, iframe, video')) {
                child.setAttribute('data-adapt-span', 'wide');
              }
            } catch (e) {}
          });
          if (resizeObserver && observed && !observed.has(el)) {
            observed.add(el);
            resizeObserver.observe(el);
          }
          layoutGrid(el);
          tagged++;
        } catch (e) {}
      });
    });
    return tagged;
  }

  /* ---------- priority cards ---------- */
  var PRIORITY_SELECTORS = [
    '.aurora-hatch', '#hatchCountdownCard', '[data-ah-live]',
    '.hero-panel', /* launcher nest/hatch hero */
    '.h13-home', '.ev14-home', /* OrnOps nest status hero */
    '#view-ops .grid-2-wide > .card:first-child', /* key weather */
    '.ornops-strip', /* WeatherOps nest strip */
    '.pressure-card'
  ];
  function tagPriority() {
    var tagged = 0;
    PRIORITY_SELECTORS.forEach(function (sel) {
      $$(sel).forEach(function (el) {
        try {
          if (!el.classList.contains('adapt-priority')) {
            el.classList.add('adapt-priority');
            tagged++;
          }
        } catch (e) {}
      });
    });
    return tagged;
  }

  /* ---------- apply state + toggle ---------- */
  var toggleBtn = null;
  function applyState() {
    var density = effectiveDensity();
    try {
      var de = doc.documentElement;
      de.classList.add('adapt-on');
      de.setAttribute('data-adapt-app', APP);
      de.setAttribute('data-adapt-mode', mode);
      de.setAttribute('data-adapt-density', density);
      de.setAttribute('data-adapt-width', widthBand(viewportWidth()));
    } catch (e) {}
    if (toggleBtn) {
      var label = mode === 'auto'
        ? 'Density: Auto (' + density + ')'
        : 'Density: ' + (mode === 'compact' ? 'Compact' : 'Comfortable');
      try {
        toggleBtn.textContent = label;
        toggleBtn.setAttribute('aria-label',
          label + '. Activate to change dashboard density.');
        toggleBtn.setAttribute('data-adapt-mode', mode);
      } catch (e) {}
    }
    $$('[data-adapt-grid]').forEach(function (el) { layoutGrid(el); });
  }

  function setMode(next, persist) {
    if (MODES.indexOf(next) === -1) return mode;
    mode = next;
    if (persist !== false) lsSet(KEY, JSON.stringify({ mode: mode }));
    applyState();
    return mode;
  }
  function cycleMode() {
    var i = MODES.indexOf(mode);
    return setMode(MODES[(i + 1) % MODES.length]);
  }

  function ensureToggle() {
    if (toggleBtn && doc.body && doc.body.contains(toggleBtn)) return toggleBtn;
    if (!doc.body) return null;
    try {
      toggleBtn = doc.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'adapt-density-toggle';
      toggleBtn.id = 'adaptDensityToggle';
      toggleBtn.addEventListener('click', function () { cycleMode(); });
      doc.body.appendChild(toggleBtn);
    } catch (e) { toggleBtn = null; }
    return toggleBtn;
  }

  /* ---------- scanning (route re-renders replace dashboard DOM) ---------- */
  var scanTimer = 0;
  function scan() {
    try { tagGrids(); } catch (e) {}
    try { tagPriority(); } catch (e) {}
    try { ensureToggle(); } catch (e) {}
    applyState();
  }
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = win.setTimeout(function () { scanTimer = 0; scan(); }, 120);
  }

  function init() {
    scan();
    /* Re-tag after in-app route renders (OrnOps/WeatherOps swap views
       without reloading). Own toggle insertion is ignored by checking
       whether anything untagged actually appeared, via the debounce. */
    try {
      if (win.MutationObserver && doc.body) {
        new win.MutationObserver(function (mutations) {
          var relevant = (mutations || []).some(function (m) {
            return Array.prototype.some.call(m.addedNodes || [], function (n) {
              if (!n || n.nodeType !== 1 || n === toggleBtn) return false;
              if (n.classList && n.classList.contains('adapt-density-toggle')) return false;
              try {
                return !!(n.matches && (n.matches(GRID_SELECTOR + ',' + PRIORITY_SELECTORS.join(',')) ||
                  (n.querySelector && n.querySelector(GRID_SELECTOR + ',' + PRIORITY_SELECTORS.join(',')))));
              } catch (e) { return true; }
            });
          });
          if (relevant) scheduleScan();
        }).observe(doc.body, { childList: true, subtree: true });
      }
    } catch (e) {}
    /* Viewport fallback when ResizeObserver is unavailable, and the
       auto-density / width-band state in every browser. */
    try {
      var resizeTimer = 0;
      win.addEventListener('resize', function () {
        if (resizeTimer) win.clearTimeout(resizeTimer);
        resizeTimer = win.setTimeout(applyState, 80);
      }, { passive: true });
      if (win.matchMedia) {
        var mq = win.matchMedia('(max-width: 560px)');
        var onMq = function () { applyState(); };
        if (mq.addEventListener) mq.addEventListener('change', onMq);
        else if (mq.addListener) mq.addListener(onMq);
      }
    } catch (e) {}
    /* Density pinned in another tab applies here too. */
    try {
      win.addEventListener('storage', function (e) {
        if (e && e.key === KEY) { mode = loadMode(); applyState(); }
      });
    } catch (e) {}
  }

  win.SuiteAdaptiveDash = {
    version: VERSION,
    app: APP,
    quiet: false,
    getMode: function () { return mode; },
    setMode: function (next) { return setMode(next); },
    cycleMode: cycleMode,
    density: effectiveDensity,
    columnsFor: columnsFor,
    scan: scan,
    grids: function () {
      return $$('[data-adapt-grid]').map(function (el) {
        return {
          kind: el.getAttribute('data-adapt-kind'),
          cols: Number(el.getAttribute('data-adapt-cols') || 0),
          width: el.clientWidth || 0,
          children: el.children ? el.children.length : 0
        };
      });
    },
    priorityCount: function () { return $$('.adapt-priority').length; }
  };

  try {
    if (doc.readyState === 'loading') {
      doc.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  } catch (e) {}
})();
