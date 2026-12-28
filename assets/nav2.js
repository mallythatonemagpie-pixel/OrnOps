/* OrnOps x WeatherOps v17.0.0.30 — Navigation 2.0
   Additive, guarded enhancement layer. Existing drawers, edge-swipe gestures,
   routes and buttons are left exactly as they are; this adds expandable
   categories, Esc-to-close, aria-expanded sync, focus polish and a launcher
   nav drawer. Every lookup is guarded so a missing target disables only
   that piece. */
(function () {
  'use strict';
  var doc = document, win = window;
  function $(s, r) { try { return (r || doc).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); } catch (e) { return []; } }
  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { win.localStorage.setItem(k, v); } catch (e) {} }

  /* Respect the suite eco setting for motion, same key motion.js uses. */
  try {
    if (lsGet('suitehub_eco_v1') === '1' || lsGet('suitehub_eco_v1') === 'true') {
      doc.body && doc.body.classList.add('nav2-eco');
    }
  } catch (e) {}

  function modalOpen() {
    var d = $$('dialog[open], .modal.open, [role="dialog"][aria-hidden="false"]');
    return d.some(function (el) { return !el.classList.contains('nav2-drawer'); });
  }

  /* ---------- WeatherOps: expandable sidebar categories ---------- */
  function weatherCategories() {
    var sidebar = $('#sidebar');
    if (!sidebar || sidebar.dataset.nav2) return;
    var sections = $$('.sb-section', sidebar);
    if (!sections.length) return;
    sidebar.dataset.nav2 = '1';
    var KEY = 'suitehub_nav2_wo_cats_v1';
    var collapsed = {};
    try { collapsed = JSON.parse(lsGet(KEY) || '{}') || {}; } catch (e) { collapsed = {}; }

    sections.forEach(function (sec, idx) {
      var label = (sec.textContent || '').trim();
      if (!label) return;
      var body = doc.createElement('div');
      body.className = 'nav2-cat-body';
      body.id = 'nav2-cat-' + idx;
      var sib = sec.nextElementSibling, moved = [];
      while (sib && sib.classList && sib.classList.contains('nav-btn') && sib.tagName === 'BUTTON') {
        moved.push(sib); sib = sib.nextElementSibling;
      }
      if (!moved.length) return;
      sec.parentNode.insertBefore(body, sec.nextSibling);
      moved.forEach(function (b) { body.appendChild(b); });

      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'nav2-cat-btn';
      btn.setAttribute('aria-controls', body.id);
      var span = doc.createElement('span'); span.textContent = label;
      var chev = doc.createElement('span'); chev.className = 'nav2-chev'; chev.setAttribute('aria-hidden', 'true');
      btn.appendChild(span); btn.appendChild(chev);
      sec.textContent = '';
      sec.appendChild(btn);

      var hasCurrent = moved.some(function (b) { return b.getAttribute('aria-current') === 'page'; });
      function setOpen(open, save) {
        btn.setAttribute('aria-expanded', String(!!open));
        body.hidden = !open;
        if (save) { collapsed[label] = !open; lsSet(KEY, JSON.stringify(collapsed)); }
      }
      setOpen(hasCurrent || !collapsed[label], false);
      btn.addEventListener('click', function () {
        setOpen(btn.getAttribute('aria-expanded') !== 'true', true);
      });
      body._nav2SetOpen = setOpen;
    });

    /* Navigating into a collapsed category re-opens it. */
    try {
      new MutationObserver(function () {
        $$('.nav2-cat-body', sidebar).forEach(function (body) {
          if (body.hidden && $('[aria-current="page"]', body) && body._nav2SetOpen) body._nav2SetOpen(true, true);
        });
      }).observe(sidebar, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
    } catch (e) {}
  }

  /* ---------- OrnOps: aria-expanded sync for existing details groups ---------- */
  function ornopsAria() {
    var side = $('#side');
    if (!side) return;
    function sync(root) {
      $$('details.side-group1604, details.nav-grp-15261', root || side).forEach(function (d) {
        var sum = $('summary', d);
        if (sum) sum.setAttribute('aria-expanded', String(!!d.open));
      });
    }
    sync();
    if (side.dataset.nav2) return;
    side.dataset.nav2 = '1';
    side.addEventListener('toggle', function (e) {
      var d = e.target, sum = d && $('summary', d);
      if (sum) sum.setAttribute('aria-expanded', String(!!d.open));
    }, true);
    /* OrnOps re-renders #side on route change; re-sync after renders. */
    try {
      var t = null;
      new MutationObserver(function () {
        clearTimeout(t); t = setTimeout(function () { sync(); }, 60);
      }).observe(side, { childList: true });
    } catch (e) {}
  }

  /* ---------- Esc closes an open drawer (all apps) ---------- */
  function escClose() {
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || modalOpen()) return;
      var sidebar = $('#sidebar'), backdrop = $('#sbBackdrop'), menuBtn = $('#menuBtn');
      if (sidebar && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus({ preventScroll: true }); }
        return;
      }
      if (doc.body && doc.body.classList.contains('open') && $('#side')) {
        doc.body.classList.remove('open');
        $$('#mobileMenu1601, #bottom [data-action="menu"]').forEach(function (b) {
          b.setAttribute('aria-expanded', 'false');
        });
        var trig = $('#mobileMenu1601');
        if (trig) trig.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- Launcher: Navigation 2.0 drawer ---------- */
  function launcherDrawer() {
    var topbar = $('header.topbar');
    if (!topbar || $('#sidebar') || $('#side') || $('.nav2-menu-btn')) return;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'nav2-menu-btn';
    btn.setAttribute('aria-label', 'Open suite navigation');
    btn.setAttribute('aria-controls', 'nav2Drawer');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    topbar.insertBefore(btn, topbar.firstChild);

    var scrim = doc.createElement('div');
    scrim.className = 'nav2-scrim'; scrim.setAttribute('aria-hidden', 'true');
    var drawer = doc.createElement('div');
    drawer.className = 'nav2-drawer'; drawer.id = 'nav2Drawer';
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'false');
    drawer.setAttribute('aria-label', 'Suite navigation'); drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML =
      '<h2>OrnOps × WeatherOps</h2><p class="nav2-sub">Navigation 2.0 · Dusk &amp; Kestrel watch</p>' +
      '<nav aria-label="Suite">' +
      '<div class="nav2-sec">Apps</div>' +
      '<a href="ornops/index.html">OrnOps · Nest Watch</a>' +
      '<a href="weatherops/index.html">WeatherOps · Project Atmosphere</a>' +
      '<a href="vr/index.html">Horizon XR</a>' +
      '<div class="nav2-sec">On this page</div>' +
      '<a href="#horizon">Horizon overview</a>' +
      '<a href="#pathsPanel">Launch paths</a>' +
      '</nav>';
    doc.body.appendChild(scrim);
    doc.body.appendChild(drawer);

    var open = false, prevOverflow = '';
    function setDrawer(next, focus) {
      open = !!next;
      drawer.classList.toggle('open', open);
      scrim.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      btn.setAttribute('aria-expanded', String(open));
      if (open) { prevOverflow = doc.body.style.overflow; doc.body.style.overflow = 'hidden'; }
      else { doc.body.style.overflow = prevOverflow; }
      if (focus !== false) {
        var target = open ? $('a', drawer) : btn;
        if (target) target.focus({ preventScroll: true });
      }
    }
    btn.addEventListener('click', function () { setDrawer(!open); });
    scrim.addEventListener('click', function () { setDrawer(false); });
    $$('a[href^="#"]', drawer).forEach(function (a) {
      a.addEventListener('click', function () { setDrawer(false, false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open && !modalOpen()) setDrawer(false);
    });

    /* Phone edge-swipe, same gesture tuning as the existing app drawers:
       starts only in the 32px screen-edge zone so chip bars and other
       horizontal scrollers are untouched. */
    var EDGE = 32, INTENT = 15, TRAVEL = 68, RATIO = 1.45, gesture = null;
    var narrow = function () { return win.matchMedia('(max-width: 900px)').matches; };
    doc.addEventListener('touchstart', function (e) {
      gesture = null;
      if (!narrow() || e.touches.length !== 1 || modalOpen()) return;
      var t = e.touches[0], target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('input,textarea,select,[contenteditable="true"],[role="slider"],canvas,video,iframe')) return;
      if (open) { if (!target.closest('.nav2-drawer,.nav2-scrim')) return; }
      else if (t.clientX < 0 || t.clientX > EDGE || target.closest('button,a,summary,[role="button"],[role="tab"]')) return;
      gesture = { id: t.identifier, x: t.clientX, y: t.clientY, mode: open ? 'close' : 'open', locked: false };
    }, { passive: true, capture: true });
    doc.addEventListener('touchmove', function (e) {
      if (!gesture) return;
      if (!narrow() || e.touches.length !== 1) { gesture = null; return; }
      var t = null;
      for (var i = 0; i < e.touches.length; i++) if (e.touches[i].identifier === gesture.id) t = e.touches[i];
      if (!t) { gesture = null; return; }
      var dx = t.clientX - gesture.x, dy = t.clientY - gesture.y;
      var forward = gesture.mode === 'open' ? dx : -dx;
      if (!gesture.locked) {
        if (Math.abs(dy) >= INTENT && Math.abs(dy) > Math.abs(dx)) { gesture = null; return; }
        if (forward <= -INTENT) { gesture = null; return; }
        if (forward >= INTENT && forward > Math.abs(dy) * RATIO) gesture.locked = true;
      }
      if (gesture.locked && e.cancelable) e.preventDefault();
    }, { passive: false, capture: true });
    doc.addEventListener('touchend', function (e) {
      var g = gesture; gesture = null;
      if (!g || !g.locked || !narrow() || e.touches.length !== 0) return;
      var t = null;
      for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === g.id) t = e.changedTouches[i];
      if (!t) return;
      var dx = t.clientX - g.x, dy = t.clientY - g.y, forward = g.mode === 'open' ? dx : -dx;
      if (forward >= TRAVEL && forward >= Math.abs(dy) * RATIO && open === (g.mode === 'close')) {
        if (e.cancelable) e.preventDefault();
        setDrawer(g.mode === 'open');
        try { win.SuiteHaptics && win.SuiteHaptics.trigger('nav'); } catch (err) {}
      }
    }, { passive: false, capture: true });
    doc.addEventListener('touchcancel', function () { gesture = null; }, { passive: true, capture: true });
    win.addEventListener('resize', function () { gesture = null; if (open && !narrow()) setDrawer(false, false); });
  }

  /* ---------- VR: quiet polish only ---------- */
  function vrPolish() {
    var nav = $('nav');
    if (nav && !$('#sidebar') && !$('#side') && !$('header.topbar')) nav.classList.add('nav2-vr');
  }

  function init() {
    try { weatherCategories(); } catch (e) {}
    try { ornopsAria(); } catch (e) {}
    try { launcherDrawer(); } catch (e) {}
    try { vrPolish(); } catch (e) {}
    try { escClose(); } catch (e) {}
    /* OrnOps builds #side after boot scripts; retry briefly until present.
       v17.0.0.28: pages with neither sidebar (the launcher) have nothing
       to poll for — previously this fired every 300ms for ~6s there. */
    if (!$('#side') && !$('#sidebar')) return;
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      try { ornopsAria(); weatherCategories(); } catch (e) {}
      if (tries > 20 || ($('#side') && $('#side').dataset.nav2) || ($('#sidebar') && $('#sidebar').dataset.nav2)) clearInterval(iv);
    }, 300);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
