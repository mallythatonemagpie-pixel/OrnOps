/* OrnOps x WeatherOps v17.3.1.0 — Floating toolbar (additive, guarded)
   Gathers the independently-fixed floating controls (Quick Log FAB,
   Search/command-palette button, Widgets customise pill, Atmosphere pill, Density toggle) into one flex column
   so they stack with real gaps and can never overlap, at any width,
   label length, tap-target height or safe-area inset. Moving a node
   with appendChild preserves its listeners and state. The container's
   bottom offset is measured live: above the OrnOps phone bottom bar
   when present, and above the iOS install hint / PWA bar when visible.
   Horizon XR has none of these controls, so nothing appears there. */
(function () {
  'use strict';
  if (window.__suiteFloatingToolbar) return;
  window.__suiteFloatingToolbar = true;

  var ORDER = ['#ppQuickFab17018', '.cmdk-btn', '.dw-edit-toggle', '.atmo-fx-toggle', '.adapt-density-toggle'];
  var bar = null;

  function visible(el) {
    if (!el || el.hidden) return false;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    var cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function ensureBar() {
    if (bar && document.body.contains(bar)) return bar;
    bar = document.createElement('div');
    bar.className = 'suite-floating-toolbar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Quick tools');
    document.body.appendChild(bar);
    return bar;
  }

  function collect() {
    var found = [];
    ORDER.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) found.push(el);
    });
    if (!found.length) { if (bar) bar.style.display = 'none'; return; }
    var host = ensureBar();
    host.style.display = '';
    found.forEach(function (el) {
      if (el.parentNode !== host) host.appendChild(el);
    });
    /* Keep the intended top-to-bottom order even if a control mounted
       late, but only touch the DOM when the order actually differs
       (avoids MutationObserver feedback loops). */
    var current = Array.prototype.slice.call(host.children);
    var inOrder = current.length === found.length &&
      current.every(function (el, i) { return el === found[i]; });
    if (!inOrder) found.forEach(function (el) { host.appendChild(el); });
    place();
  }

  function place() {
    if (!bar) return;
    var bottom = 14; /* px above safe-area inset, set via CSS var below */
    /* The install hint is anchored bottom:14px, which lands it on top of
       the OrnOps phone bottom bar; lift it above the bar when both show. */
    var bottomBar = document.querySelector('#bottom');
    var hint = document.querySelector('.ios-install-hint');
    if (visible(bottomBar) && visible(hint)) {
      var barH = window.innerHeight - bottomBar.getBoundingClientRect().top;
      if (barH > 0) hint.style.bottom = 'calc(' + (Math.round(barH) + 10) +
        'px + env(safe-area-inset-bottom, 0px))';
    }
    var blockers = ['#bottom', '.ios-install-hint'];
    blockers.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (visible(el)) {
        var h = window.innerHeight - el.getBoundingClientRect().top;
        if (h > 0) bottom = Math.max(bottom, Math.round(h) + 10);
      }
    });
    bar.style.setProperty('--suite-ft-bottom',
      'calc(' + bottom + 'px + env(safe-area-inset-bottom, 0px))');
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; collect(); });
  }

  function init() {
    collect();
    /* Controls mount at different times (and the install hint appears
       later); watch for them without polling. */
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('orientationchange', schedule, { passive: true });
    /* A few early retries for late-mounted controls, then observer-only. */
    [300, 900, 2000].forEach(function (ms) { setTimeout(collect, ms); });
  }

  window.SuiteFloatingToolbar = { refresh: collect };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
