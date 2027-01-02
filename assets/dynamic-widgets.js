/* OrnOps x WeatherOps v17.3.3.0 — Dynamic widgets (additive, guarded)
   Henry arranges his own dashboards. Every adaptive-dashboard grid
   (assets/adaptive-dash.js, 17.1.2.0) becomes a set of widgets — its
   direct children — that can be reordered, resized (S/M/L spans on the
   adaptive grid), pinned to the front, hidden and restored, in a
   clearly separated edit mode so viewing/scrolling never drags by
   accident.

   Reorder: drag handle (pointer; touch needs a long-press hold so a
   scroll never becomes a drag), long-press on the widget body on
   touch, move up/down buttons, and full keyboard control (arrows,
   Home/End on the handle). Layouts persist per app (launcher / OrnOps
   / WeatherOps) and per device class (phone / tablet / desktop) in
   suitehub_dyn_widgets_v1, survive reloads and version updates
   (unknown widget keys are ignored, new widgets append in app order),
   and can be reset, preset, exported and imported as JSON.

   Priority rule: pinned widgets always sort first in their grid, so a
   pinned hatch/chick card never drops below the fold on phones during
   hatch/fledge windows. Density/adaptive columns are untouched —
   spans are clamped to the live column count so a wide widget can
   never create an implicit column or horizontal overflow. Haptics go
   through the existing tactile engine; reduced-motion and eco mode
   disable FLIP/drag animation. Horizon XR stays quiet (stub only).
   No observation or weather data is read or written. Every lookup is
   guarded so a missing target disables only that piece.

   window.SuiteDynamicWidgets is the programmatic surface. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteDynamicWidgets) return;

  var VERSION = '17.3.3.0';
  var KEY = 'suitehub_dyn_widgets_v1';
  var SIZES = ['S', 'M', 'L'];

  var doc = document, win = window;
  function $(s, r) { try { return (r || doc).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); } catch (e) { return []; } }
  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function slug(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '').slice(0, 48) || 'widget';
  }

  function pageKind() {
    var p = '';
    try { p = win.location.pathname || ''; } catch (e) {}
    if (/\/ornops(\/|$)/i.test(p)) return 'ornops';
    if (/\/weatherops(\/|$)/i.test(p)) return 'weatherops';
    if (/\/vr(\/|$)/i.test(p)) return 'vr';
    if (/\/roadmap(\/|$)/i.test(p)) return 'roadmap';
    return 'launcher';
  }
  var APP = pageKind();
  if (APP === 'vr' || APP === 'roadmap') {
    win.SuiteDynamicWidgets = { version: VERSION, app: APP, quiet: true };
    return;
  }

  function deviceClass() {
    var w = win.innerWidth || 0;
    if (w <= 700) return 'phone';
    if (w <= 1100) return 'tablet';
    return 'desktop';
  }
  var DEVICE = deviceClass();

  function reducedMotion() {
    try {
      if (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch (e) {}
    try {
      var eco = lsGet('suitehub_eco_v1');
      if (eco === '1' || eco === 'true') return true;
      var de = doc.documentElement;
      if (de && (de.classList.contains('eco-mode') ||
          de.classList.contains('eco-mode-162') ||
          de.getAttribute('data-eco') === '1')) return true;
    } catch (e) {}
    return false;
  }
  function haptic(kind) {
    try {
      if (win.SuiteTactile && win.SuiteTactile.haptic) win.SuiteTactile.haptic(kind || 'tap');
      else if (win.SuiteHaptics && win.SuiteHaptics.trigger) win.SuiteHaptics.trigger(kind || 'tap');
    } catch (e) {}
  }

  /* ---------- persisted layout state ---------- */
  function blankState() { return { version: 1, apps: {} }; }
  function loadState() {
    try {
      var raw = lsGet(KEY);
      if (!raw) return blankState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.apps) return blankState();
      return parsed;
    } catch (e) { return blankState(); }
  }
  var state = loadState();
  function appLayouts() {
    if (!state.apps[APP]) state.apps[APP] = {};
    if (!state.apps[APP][DEVICE]) state.apps[APP][DEVICE] = { grids: {} };
    if (!state.apps[APP][DEVICE].grids) state.apps[APP][DEVICE].grids = {};
    return state.apps[APP][DEVICE].grids;
  }
  function gridLayout(sig, create) {
    var grids = appLayouts();
    if (!grids[sig] && create) {
      grids[sig] = { order: [], sizes: {}, hidden: [], pinned: [] };
    }
    return grids[sig] || null;
  }
  function save() { lsSet(KEY, JSON.stringify(state)); }

  /* ---------- widget identity ---------- */
  var gridSeq = {};           /* base signature -> next index */
  var defaultOrder = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function widgetName(el) {
    try {
      var stored = el.getAttribute && el.getAttribute('data-dw-name');
      if (stored) return stored;
      var h = el.querySelector('h1,h2,h3,h4,[data-dw-name]');
      if (h && h.textContent.trim()) return h.textContent.trim().replace(/\s+/g, ' ').slice(0, 60);
      var aria = el.getAttribute && el.getAttribute('aria-label');
      if (aria) return aria.slice(0, 60);
      if (el.id) return el.id.replace(/[-_]+/g, ' ');
      var t = (el.textContent || '').trim().replace(/\s+/g, ' ');
      if (t) return t.slice(0, 48);
    } catch (e) {}
    return 'Widget';
  }
  function baseChildKey(el) {
    try {
      if (el.getAttribute && el.getAttribute('data-widget')) {
        return slug(el.getAttribute('data-widget'));
      }
      if (el.id) return slug(el.id);
      var h = el.querySelector('h1,h2,h3,h4');
      if (h && h.textContent.trim()) return slug(h.textContent.trim());
      var cls = (el.className && typeof el.className === 'string')
        ? el.className.split(/\s+/).filter(Boolean)[0] : '';
      return slug((cls || 'widget') + '-' + widgetName(el));
    } catch (e) { return 'widget'; }
  }
  function gridSignature(grid) {
    var existing = grid.getAttribute('data-dw-grid');
    if (existing) return existing;
    var view = '';
    try {
      var anc = grid.closest ? grid.closest('[id^="view-"],[id^="page-"],main,[role="main"]') : null;
      if (anc && anc.id) view = anc.id;
    } catch (e) {}
    var cls = '';
    try {
      cls = (typeof grid.className === 'string' ? grid.className : '')
        .split(/\s+/).filter(Boolean).sort().join('.');
    } catch (e) {}
    var base = APP + '|' + (view || 'root') + '|' + (grid.id || cls || 'grid');
    var idx = gridSeq[base] || 0;
    gridSeq[base] = idx + 1;
    var sig = base + '|' + idx;
    try { grid.setAttribute('data-dw-grid', sig); } catch (e) {}
    return sig;
  }
  function tagGrid(grid) {
    var sig = gridSignature(grid);
    var kids = Array.prototype.slice.call(grid.children || [])
      .filter(function (el) { return !el.classList.contains('dw-toolbar'); });
    /* Capture the app's own order once, before any saved layout is
       applied, so Reset can always restore it this session. */
    if (defaultOrder && !defaultOrder.has(grid)) {
      var seen0 = {}, keys0 = [];
      kids.forEach(function (el) {
        var k = el.getAttribute('data-dw-key') || baseChildKey(el);
        if (seen0[k]) { seen0[k]++; k = k + '#' + seen0[k]; } else seen0[k] = 1;
        keys0.push(k);
      });
      defaultOrder.set(grid, keys0);
    }
    var seen = {};
    kids.forEach(function (el) {
      var k = el.getAttribute('data-dw-key');
      if (!k) {
        k = baseChildKey(el);
        if (seen[k]) { seen[k]++; k = k + '#' + seen[k]; } else seen[k] = 1;
        try {
          el.setAttribute('data-dw-key', k);
          el.setAttribute('data-dw-name', widgetName(el));
        } catch (e) {}
      } else {
        seen[k] = (seen[k] || 0) + 1;
      }
    });
    return { sig: sig, kids: kids };
  }
  function grids() {
    return $$('[data-adapt-grid]').filter(function (g) {
      return g.children && g.children.length >= 2 &&
        !(g.closest && g.closest('.dw-panel,nav,aside,.modal,[class*="drawer"]'));
    });
  }

  /* ---------- applying a layout ---------- */
  function columnsOf(grid) {
    var c = Number(grid.getAttribute('data-adapt-cols') || 0);
    return c > 0 ? c : 1;
  }
  function applySize(grid, el, size) {
    try {
      el.setAttribute('data-dw-size', size);
      if (el.classList.contains('adapt-priority') && size === 'S') {
        el.style.gridColumn = ''; /* priority stays full-width */
        return;
      }
      if (size === 'L') el.style.gridColumn = '1 / -1';
      else if (size === 'M') el.style.gridColumn = 'span ' + Math.min(2, columnsOf(grid));
      else el.style.gridColumn = '';
    } catch (e) {}
  }
  function applyGrid(grid) {
    var tagged = tagGrid(grid);
    var layout = gridLayout(tagged.sig, false);
    var kids = tagged.kids;
    if (layout) {
      var byKey = {};
      kids.forEach(function (el) { byKey[el.getAttribute('data-dw-key')] = el; });
      var ordered = [];
      var pinned = layout.pinned || [];
      var order = layout.order || [];
      /* Pinned first (in saved order), then saved order, then any new
         widgets in the app's current order. Unknown keys ignored. */
      pinned.concat(order).forEach(function (k) {
        if (byKey[k] && ordered.indexOf(byKey[k]) === -1) ordered.push(byKey[k]);
      });
      kids.forEach(function (el) {
        if (ordered.indexOf(el) === -1) ordered.push(el);
      });
      var current = Array.prototype.slice.call(grid.children);
      var same = current.length === ordered.length &&
        current.every(function (el, i) { return el === ordered[i]; });
      if (!same) ordered.forEach(function (el) { grid.appendChild(el); });
      kids = ordered;
    }
    kids.forEach(function (el) {
      var k = el.getAttribute('data-dw-key');
      var size = (layout && layout.sizes && SIZES.indexOf(layout.sizes[k]) !== -1)
        ? layout.sizes[k] : 'S';
      applySize(grid, el, size);
      var hidden = !!(layout && (layout.hidden || []).indexOf(k) !== -1);
      var pinnedW = !!(layout && (layout.pinned || []).indexOf(k) !== -1);
      try {
        if (hidden) el.setAttribute('data-dw-hidden', '1');
        else el.removeAttribute('data-dw-hidden');
        if (pinnedW) el.setAttribute('data-dw-pinned', '1');
        else el.removeAttribute('data-dw-pinned');
      } catch (e) {}
    });
    return tagged.sig;
  }
  function applyAll() {
    var n = 0;
    grids().forEach(function (g) { try { applyGrid(g); n++; } catch (e) {} });
    return n;
  }
  function persistGrid(grid) {
    var sig = gridSignature(grid);
    var layout = gridLayout(sig, true);
    layout.order = Array.prototype.slice.call(grid.children)
      .filter(function (el) { return el.getAttribute('data-dw-key'); })
      .map(function (el) { return el.getAttribute('data-dw-key'); });
    save();
    return layout;
  }

  /* ---------- announcements ---------- */
  var liveEl = null;
  function announce(msg) {
    try {
      if (!liveEl) {
        liveEl = doc.createElement('div');
        liveEl.className = 'dw-live';
        liveEl.setAttribute('aria-live', 'polite');
        doc.body.appendChild(liveEl);
      }
      liveEl.textContent = '';
      win.setTimeout(function () { liveEl.textContent = msg; }, 30);
    } catch (e) {}
  }

  /* ---------- FLIP animation ---------- */
  function flip(grid, mutate) {
    if (reducedMotion()) { mutate(); return; }
    var before = new Map();
    Array.prototype.forEach.call(grid.children, function (el) {
      try { before.set(el, el.getBoundingClientRect()); } catch (e) {}
    });
    mutate();
    Array.prototype.forEach.call(grid.children, function (el) {
      try {
        var b = before.get(el);
        if (!b) return;
        var a = el.getBoundingClientRect();
        var dx = b.left - a.left, dy = b.top - a.top;
        if (!dx && !dy) return;
        el.classList.add('dw-flip');
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        win.requestAnimationFrame(function () {
          el.style.transform = '';
          win.setTimeout(function () { el.classList.remove('dw-flip'); }, 320);
        });
      } catch (e) {}
    });
  }

  /* ---------- widget operations ---------- */
  function visibleKids(grid) {
    return Array.prototype.slice.call(grid.children).filter(function (el) {
      return el.getAttribute('data-dw-key') && el.getAttribute('data-dw-hidden') !== '1';
    });
  }
  function positionLabel(grid, el) {
    var vis = visibleKids(grid);
    return (vis.indexOf(el) + 1) + ' of ' + vis.length;
  }
  function moveWidget(grid, el, delta) {
    var kids = Array.prototype.slice.call(grid.children)
      .filter(function (n) { return n.getAttribute('data-dw-key'); });
    var i = kids.indexOf(el);
    var j = i + delta;
    if (i < 0 || j < 0 || j >= kids.length) return false;
    flip(grid, function () {
      if (delta < 0) grid.insertBefore(el, kids[j]);
      else grid.insertBefore(kids[j], el);
    });
    persistGrid(grid);
    haptic('tap');
    announce(widgetName(el) + ' moved to position ' + positionLabel(grid, el) + '.');
    refreshPanel();
    return true;
  }
  function moveWidgetTo(grid, el, targetEl, after) {
    if (el === targetEl) return false;
    flip(grid, function () {
      if (after) grid.insertBefore(el, targetEl.nextSibling);
      else grid.insertBefore(el, targetEl);
    });
    persistGrid(grid);
    announce(widgetName(el) + ' moved to position ' + positionLabel(grid, el) + '.');
    refreshPanel();
    return true;
  }
  function cycleSize(grid, el) {
    var sig = gridSignature(grid);
    var layout = gridLayout(sig, true);
    var k = el.getAttribute('data-dw-key');
    var cur = SIZES.indexOf(layout.sizes[k]) !== -1 ? layout.sizes[k] : 'S';
    var next = SIZES[(SIZES.indexOf(cur) + 1) % SIZES.length];
    layout.sizes[k] = next;
    save();
    applySize(grid, el, next);
    haptic('tap');
    announce(widgetName(el) + ' size ' + next + '.');
    syncToolbar(el);
    refreshPanel();
    return next;
  }
  function togglePin(grid, el) {
    var sig = gridSignature(grid);
    var layout = gridLayout(sig, true);
    var k = el.getAttribute('data-dw-key');
    var i = layout.pinned.indexOf(k);
    if (i === -1) layout.pinned.push(k); else layout.pinned.splice(i, 1);
    save();
    flip(grid, function () { applyGrid(grid); });
    haptic('tap');
    announce(widgetName(el) + (i === -1 ? ' pinned to the front.' : ' unpinned.'));
    syncToolbar(el);
    refreshPanel();
    return i === -1;
  }
  function setHidden(grid, el, hidden) {
    var sig = gridSignature(grid);
    var layout = gridLayout(sig, true);
    var k = el.getAttribute('data-dw-key');
    var i = layout.hidden.indexOf(k);
    if (hidden && i === -1) layout.hidden.push(k);
    if (!hidden && i !== -1) layout.hidden.splice(i, 1);
    save();
    applyGrid(grid);
    haptic('tap');
    announce(widgetName(el) + (hidden ? ' hidden. Restore it from the Widgets panel.' : ' shown.'));
    refreshPanel();
  }

  /* ---------- edit mode chrome ---------- */
  var editing = false;
  var toggleBtn = null;
  var panel = null;

  function toolBtn(label, aria, fn) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'dw-tool-btn';
    b.textContent = label;
    b.setAttribute('aria-label', aria);
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); fn(b);
    });
    return b;
  }
  function syncToolbar(el) {
    var bar = el.querySelector(':scope > .dw-toolbar');
    if (!bar) return;
    var sizeBtn = bar.querySelector('[data-dw-act="size"]');
    if (sizeBtn) {
      var size = el.getAttribute('data-dw-size') || 'S';
      sizeBtn.textContent = 'Size ' + size;
      sizeBtn.setAttribute('aria-label',
        'Resize ' + widgetName(el) + ', currently size ' + size + '. Activate to change size.');
    }
    var pinBtn = bar.querySelector('[data-dw-act="pin"]');
    if (pinBtn) {
      var pinned = el.getAttribute('data-dw-pinned') === '1';
      pinBtn.setAttribute('aria-pressed', pinned ? 'true' : 'false');
      pinBtn.setAttribute('aria-label',
        (pinned ? 'Unpin ' : 'Pin to front: ') + widgetName(el));
    }
  }
  function buildToolbar(grid, el) {
    removeToolbar(el);
    var name = widgetName(el);
    var bar = doc.createElement('div');
    bar.className = 'dw-toolbar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Widget controls for ' + name);

    var handle = toolBtn('⠿ Drag', 'Drag to reorder ' + name +
      '. Or use arrow keys, Home and End.', function () {});
    handle.classList.add('dw-drag-handle');
    handle.setAttribute('data-dw-act', 'drag');
    handle.addEventListener('keydown', function (e) {
      var handled = true;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') moveWidget(grid, el, -1);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') moveWidget(grid, el, 1);
      else if (e.key === 'Home') {
        var first = visibleKids(grid)[0];
        if (first && first !== el) moveWidgetTo(grid, el, first, false);
      } else if (e.key === 'End') {
        var vis = visibleKids(grid);
        var last = vis[vis.length - 1];
        if (last && last !== el) moveWidgetTo(grid, el, last, true);
      } else handled = false;
      if (handled) { e.preventDefault(); e.stopPropagation(); }
    });
    attachDrag(grid, el, handle, false);
    bar.appendChild(handle);

    var label = doc.createElement('span');
    label.className = 'dw-widget-name';
    label.textContent = name;
    bar.appendChild(label);

    bar.appendChild(toolBtn('↑', 'Move ' + name + ' up', function () { moveWidget(grid, el, -1); }));
    bar.appendChild(toolBtn('↓', 'Move ' + name + ' down', function () { moveWidget(grid, el, 1); }));
    var sizeBtn = toolBtn('Size S', 'Resize ' + name, function () { cycleSize(grid, el); });
    sizeBtn.setAttribute('data-dw-act', 'size');
    bar.appendChild(sizeBtn);
    var pinBtn = toolBtn('📌 Pin', 'Pin to front: ' + name, function () { togglePin(grid, el); });
    pinBtn.setAttribute('data-dw-act', 'pin');
    pinBtn.setAttribute('aria-pressed', 'false');
    bar.appendChild(pinBtn);
    bar.appendChild(toolBtn('Hide', 'Hide ' + name, function () { setHidden(grid, el, true); }));

    el.appendChild(bar);
    el.classList.add('dw-widget-editing');
    /* Reserve room so the toolbar never covers widget content. */
    try {
      el.setAttribute('data-dw-prev-pad', el.style.paddingTop || '');
      el.style.paddingTop = (bar.offsetHeight + 18) + 'px';
    } catch (e) {}
    syncToolbar(el);
    attachDrag(grid, el, el, true);
  }
  function removeToolbar(el) {
    try {
      var bar = el.querySelector(':scope > .dw-toolbar');
      if (bar) bar.remove();
      el.classList.remove('dw-widget-editing');
      if (el.getAttribute('data-dw-prev-pad') !== null) {
        el.style.paddingTop = el.getAttribute('data-dw-prev-pad') || '';
        el.removeAttribute('data-dw-prev-pad');
      }
    } catch (e) {}
  }
  function buildAllToolbars() {
    grids().forEach(function (grid) {
      tagGrid(grid);
      Array.prototype.forEach.call(grid.children, function (el) {
        if (el.getAttribute('data-dw-key') &&
            el.getAttribute('data-dw-hidden') !== '1') {
          buildToolbar(grid, el);
        }
      });
    });
  }
  function removeAllToolbars() {
    $$('.dw-widget-editing').forEach(removeToolbar);
    $$('.dw-toolbar').forEach(function (b) { try { b.remove(); } catch (e) {} });
  }

  /* ---------- drag (pointer + touch long-press) ---------- */
  function attachDrag(grid, el, source, bodyLongPress) {
    if (source.__dwDragBound) return;
    source.__dwDragBound = true;
    source.addEventListener('pointerdown', function (e) {
      if (!editing) return;
      if (bodyLongPress && e.target.closest &&
          e.target.closest('.dw-toolbar,button,a,input,select,textarea')) return;
      if (e.button != null && e.button > 0) return;
      startPotentialDrag(grid, el, source, e, bodyLongPress);
    });
  }
  function startPotentialDrag(grid, el, source, e, bodyLongPress) {
    var pointerId = e.pointerId;
    var startX = e.clientX, startY = e.clientY;
    var active = false, finished = false;
    var targetEl = null, targetAfter = false;
    var holdMs = e.pointerType === 'touch' ? (bodyLongPress ? 450 : 350) : 0;
    var holdTimer = 0;

    function cleanup() {
      if (finished) return;
      finished = true;
      if (holdTimer) win.clearTimeout(holdTimer);
      doc.removeEventListener('pointermove', onMove, true);
      doc.removeEventListener('pointerup', onUp, true);
      doc.removeEventListener('pointercancel', onCancel, true);
      $$('.dw-drop-target').forEach(function (n) { n.classList.remove('dw-drop-target'); });
      if (active) {
        el.classList.remove('dw-dragging');
        el.style.transform = '';
      }
    }
    function activate() {
      if (active || finished) return;
      active = true;
      el.classList.add('dw-dragging');
      haptic('tap');
      announce('Dragging ' + widgetName(el) + '. Move and release to drop.');
    }
    function pickTarget(x, y) {
      var kids = visibleKids(grid).filter(function (n) { return n !== el; });
      var best = null, bestAfter = false, bestDist = Infinity;
      kids.forEach(function (n) {
        var r = n.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var d = Math.hypot(x - cx, y - cy);
        if (d < bestDist) {
          bestDist = d; best = n;
          bestAfter = (y > cy + 4) || (Math.abs(y - cy) <= 4 && x > cx);
        }
      });
      return { el: best, after: bestAfter };
    }
    function onMove(ev) {
      if (ev.pointerId !== pointerId) return;
      var dx = ev.clientX - startX, dy = ev.clientY - startY;
      if (!active) {
        if (holdMs && Math.hypot(dx, dy) > 12) { cleanup(); return; }
        if (!holdMs && Math.hypot(dx, dy) > 6) activate();
        else return;
      }
      ev.preventDefault();
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)' +
        (reducedMotion() ? '' : ' scale(1.02)');
      var picked = pickTarget(ev.clientX, ev.clientY);
      targetEl = picked.el; targetAfter = picked.after;
      $$('.dw-drop-target').forEach(function (n) {
        if (n !== targetEl) n.classList.remove('dw-drop-target');
      });
      if (targetEl) targetEl.classList.add('dw-drop-target');
    }
    function onUp(ev) {
      if (ev.pointerId !== pointerId) return;
      var wasActive = active;
      var t = targetEl, after = targetAfter;
      cleanup();
      if (wasActive && t) {
        moveWidgetTo(grid, el, t, after);
        haptic('tap');
        var handle = el.querySelector('[data-dw-act="drag"]');
        if (handle) { try { handle.focus({ preventScroll: true }); } catch (err) {} }
      }
    }
    function onCancel(ev) {
      if (ev.pointerId !== pointerId) return;
      cleanup();
    }
    doc.addEventListener('pointermove', onMove, true);
    doc.addEventListener('pointerup', onUp, true);
    doc.addEventListener('pointercancel', onCancel, true);
    if (holdMs) {
      holdTimer = win.setTimeout(function () {
        activate();
        try { source.setPointerCapture && source.setPointerCapture(pointerId); } catch (err) {}
      }, holdMs);
    }
  }

  /* ---------- panel: presets, catalogue, export/import ---------- */
  function panelBtn(label, fn, cls) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'dw-btn' + (cls ? ' ' + cls : '');
    b.textContent = label;
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); fn(b);
    });
    return b;
  }
  function eachWidget(fn) {
    grids().forEach(function (grid) {
      tagGrid(grid);
      Array.prototype.forEach.call(grid.children, function (el) {
        if (el.getAttribute('data-dw-key')) fn(grid, el);
      });
    });
  }
  function applyPreset(name) {
    if (name === 'reset') { resetLayout(false); return; }
    eachWidget(function (grid, el) {
      var sig = gridSignature(grid);
      var layout = gridLayout(sig, true);
      var k = el.getAttribute('data-dw-key');
      if (name === 'compact') layout.sizes[k] = 'S';
      else if (name === 'showcase') layout.sizes[k] = 'L';
      else if (name === 'focus') {
        layout.sizes[k] = el.classList.contains('adapt-priority') ? 'L' : 'M';
        if (el.classList.contains('adapt-priority') &&
            layout.pinned.indexOf(k) === -1) layout.pinned.push(k);
        layout.hidden = layout.hidden.filter(function (h) { return h !== k; });
      } else if (name === 'minimal') {
        var keep = el.classList.contains('adapt-priority') ||
          layout.pinned.indexOf(k) !== -1;
        if (!keep && layout.hidden.indexOf(k) === -1) layout.hidden.push(k);
        if (keep) layout.hidden = layout.hidden.filter(function (h) { return h !== k; });
      } else if (name === 'show-all') {
        layout.hidden = [];
      }
    });
    save();
    applyAll();
    if (editing) { removeAllToolbars(); buildAllToolbars(); }
    haptic('tap');
    announce('Preset applied: ' + name.replace('-', ' ') + '.');
    refreshPanel();
  }
  function resetLayout(all) {
    if (all) {
      state = blankState();
    } else {
      if (state.apps[APP]) delete state.apps[APP][DEVICE];
    }
    save();
    /* Restore app order captured this session, clear sizes/hidden. */
    grids().forEach(function (grid) {
      var kids = Array.prototype.slice.call(grid.children)
        .filter(function (el) { return el.getAttribute('data-dw-key'); });
      var def = defaultOrder && defaultOrder.get(grid);
      if (def) {
        var byKey = {};
        kids.forEach(function (el) { byKey[el.getAttribute('data-dw-key')] = el; });
        def.forEach(function (k) { if (byKey[k]) grid.appendChild(byKey[k]); });
        kids.forEach(function (el) {
          if (def.indexOf(el.getAttribute('data-dw-key')) === -1) grid.appendChild(el);
        });
      }
      kids.forEach(function (el) {
        el.style.gridColumn = '';
        el.setAttribute('data-dw-size', 'S');
        el.removeAttribute('data-dw-hidden');
        el.removeAttribute('data-dw-pinned');
      });
    });
    if (editing) { removeAllToolbars(); buildAllToolbars(); }
    haptic('tap');
    announce(all ? 'All widget layouts reset.' :
      'Widget layout reset for this app on ' + DEVICE + '.');
    refreshPanel();
  }
  function exportLayout() {
    var payload = {
      app: 'ornops-weatherops-dynamic-widgets',
      version: VERSION,
      exportedAt: new Date().toISOString(),
      layouts: state
    };
    var text = JSON.stringify(payload, null, 2);
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = 'ornops-widget-layouts-v' + VERSION + '.json';
      doc.body.appendChild(a);
      a.click();
      a.remove();
      win.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    } catch (e) {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () {});
      }
    } catch (e) {}
    announce('Widget layouts exported as JSON and copied to the clipboard.');
  }
  function importLayoutText(text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) {
      announce('Import failed: that file is not valid JSON.');
      return false;
    }
    var layouts = parsed && parsed.layouts ? parsed.layouts : parsed;
    if (!layouts || typeof layouts !== 'object' || !layouts.apps ||
        typeof layouts.apps !== 'object') {
      announce('Import failed: no widget layouts found in that file.');
      return false;
    }
    /* Sanitise: only known apps/devices, arrays of strings, S/M/L. */
    var clean = blankState();
    ['launcher', 'ornops', 'weatherops'].forEach(function (app) {
      if (!layouts.apps[app]) return;
      clean.apps[app] = {};
      ['phone', 'tablet', 'desktop'].forEach(function (dev) {
        var src = layouts.apps[app][dev];
        if (!src || !src.grids) return;
        clean.apps[app][dev] = { grids: {} };
        Object.keys(src.grids).slice(0, 200).forEach(function (sig) {
          var g = src.grids[sig] || {};
          var sizes = {};
          if (g.sizes && typeof g.sizes === 'object') {
            Object.keys(g.sizes).slice(0, 200).forEach(function (k) {
              if (SIZES.indexOf(g.sizes[k]) !== -1) sizes[String(k).slice(0, 80)] = g.sizes[k];
            });
          }
          function strArr(v) {
            return Array.isArray(v)
              ? v.filter(function (x) { return typeof x === 'string'; })
                  .map(function (x) { return x.slice(0, 80); }).slice(0, 200)
              : [];
          }
          clean.apps[app][dev].grids[String(sig).slice(0, 160)] = {
            order: strArr(g.order), sizes: sizes,
            hidden: strArr(g.hidden), pinned: strArr(g.pinned)
          };
        });
      });
    });
    state = clean;
    save();
    applyAll();
    if (editing) { removeAllToolbars(); buildAllToolbars(); }
    haptic('tap');
    announce('Widget layouts imported.');
    refreshPanel();
    return true;
  }

  function visibleGrids() {
    return grids().filter(function (g) {
      try {
        var r = g.getBoundingClientRect();
        return r.width > 0 && r.height > 0 &&
          win.getComputedStyle(g).display !== 'none';
      } catch (e) { return false; }
    });
  }
  function refreshPanel() {
    if (!panel || !editing) return;
    var cat = panel.querySelector('.dw-catalogue');
    if (!cat) return;
    cat.innerHTML = '';
    var rows = [];
    visibleGrids().forEach(function (grid) {
      tagGrid(grid);
      Array.prototype.forEach.call(grid.children, function (el) {
        if (el.getAttribute('data-dw-key')) rows.push({ grid: grid, el: el });
      });
    });
    if (!rows.length) {
      var empty = doc.createElement('div');
      empty.className = 'dw-empty';
      empty.textContent = 'No dashboard widgets on this view. Open a dashboard view to customise its cards.';
      cat.appendChild(empty);
      return;
    }
    rows.slice(0, 60).forEach(function (row) {
      var el = row.el, grid = row.grid;
      var hidden = el.getAttribute('data-dw-hidden') === '1';
      var pinned = el.getAttribute('data-dw-pinned') === '1';
      var div = doc.createElement('div');
      div.className = 'dw-cat-row';
      var nm = doc.createElement('span');
      nm.className = 'dw-cat-name';
      nm.textContent = (pinned ? '📌 ' : '') + widgetName(el);
      var meta = doc.createElement('span');
      meta.className = 'dw-cat-meta';
      meta.textContent = (el.getAttribute('data-dw-size') || 'S') +
        (hidden ? ' · hidden' : '');
      div.appendChild(nm);
      div.appendChild(meta);
      div.appendChild(panelBtn(hidden ? 'Show' : 'Hide', function () {
        setHidden(grid, el, !hidden);
        if (editing && !hidden) removeToolbar(el);
        if (editing && hidden) buildToolbar(grid, el);
      }));
      cat.appendChild(div);
    });
    var count = panel.querySelector('.dw-count');
    if (count) {
      var hiddenCount = rows.filter(function (r) {
        return r.el.getAttribute('data-dw-hidden') === '1';
      }).length;
      count.textContent = rows.length + ' widgets on this view' +
        (hiddenCount ? ' · ' + hiddenCount + ' hidden' : '') +
        ' · layout saved for ' + DEVICE + '.';
    }
  }
  function buildPanel() {
    if (panel) return panel;
    panel = doc.createElement('section');
    panel.className = 'dw-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Customise dashboard widgets');

    var h = doc.createElement('h2');
    h.textContent = 'Customise widgets';
    panel.appendChild(h);
    var collapseBtn = panelBtn('Collapse', function () {
      var collapsed = panel.classList.toggle('dw-collapsed');
      collapseBtn.textContent = collapsed ? 'Expand' : 'Collapse';
      collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      placePanel();
    });
    collapseBtn.classList.add('dw-collapse-btn');
    collapseBtn.setAttribute('aria-expanded', 'true');
    collapseBtn.setAttribute('aria-label', 'Collapse or expand the customise panel');
    panel.appendChild(collapseBtn);
    var p = doc.createElement('p');
    p.textContent = 'Drag a card by its handle (on iPhone, press and hold first), ' +
      'or use the ↑ ↓ buttons and arrow keys. Resize S/M/L, pin favourites to ' +
      'the front, hide what you do not need. Layouts save per app and device.';
    panel.appendChild(p);
    var count = doc.createElement('p');
    count.className = 'dw-count';
    panel.appendChild(count);

    var presets = doc.createElement('div');
    presets.className = 'dw-panel-row';
    presets.setAttribute('role', 'group');
    presets.setAttribute('aria-label', 'Layout presets');
    presets.appendChild(panelBtn('Focus', function () { applyPreset('focus'); }));
    presets.appendChild(panelBtn('Compact', function () { applyPreset('compact'); }));
    presets.appendChild(panelBtn('Showcase', function () { applyPreset('showcase'); }));
    presets.appendChild(panelBtn('Minimal', function () { applyPreset('minimal'); }));
    presets.appendChild(panelBtn('Show all', function () { applyPreset('show-all'); }));
    panel.appendChild(presets);

    var actions = doc.createElement('div');
    actions.className = 'dw-panel-row';
    actions.appendChild(panelBtn('Reset layout', function () { resetLayout(false); }, 'dw-btn-danger'));
    actions.appendChild(panelBtn('Export JSON', exportLayout));
    var file = doc.createElement('input');
    file.type = 'file';
    file.accept = 'application/json,.json';
    file.className = 'dw-file-input';
    file.setAttribute('aria-label', 'Import widget layout JSON file');
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () { importLayoutText(String(reader.result || '')); };
      reader.onerror = function () { announce('Import failed: could not read that file.'); };
      reader.readAsText(f);
      file.value = '';
    });
    actions.appendChild(panelBtn('Import JSON', function () { file.click(); }));
    actions.appendChild(file);
    actions.appendChild(panelBtn('Done', function () { setEditing(false); }, 'dw-btn-primary'));
    panel.appendChild(actions);

    var h3 = doc.createElement('h3');
    h3.textContent = 'Widgets on this view';
    panel.appendChild(h3);
    var cat = doc.createElement('div');
    cat.className = 'dw-catalogue';
    panel.appendChild(cat);
    return panel;
  }
  function placePanel() {
    if (!panel) return;
    var bottom = 12;
    var bar = $('#bottom');
    try {
      if (bar) {
        var r = bar.getBoundingClientRect();
        if (r.height > 0 && r.top < win.innerHeight) {
          bottom = Math.max(bottom, Math.round(win.innerHeight - r.top) + 10);
        }
      }
    } catch (e) {}
    panel.style.bottom = 'calc(' + bottom + 'px + env(safe-area-inset-bottom, 0px))';
  }

  function setEditing(on) {
    editing = !!on;
    try {
      doc.body.classList.toggle('dw-editing', editing);
      doc.documentElement.classList.toggle('dw-reduced', reducedMotion());
    } catch (e) {}
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', editing ? 'true' : 'false');
    if (editing) {
      applyAll();
      buildAllToolbars();
      var p = buildPanel();
      if (!doc.body.contains(p)) doc.body.appendChild(p);
      p.style.display = '';
      placePanel();
      refreshPanel();
      haptic('tap');
      announce('Widget edit mode on. Drag cards, resize, pin or hide them, then tap Done.');
      var done = p.querySelector('.dw-btn-primary');
      if (done) { try { done.focus({ preventScroll: true }); } catch (e) {} }
    } else {
      removeAllToolbars();
      if (panel) panel.style.display = 'none';
      haptic('tap');
      announce('Widget edit mode off. Layout saved.');
      if (toggleBtn) { try { toggleBtn.focus({ preventScroll: true }); } catch (e) {} }
    }
    return editing;
  }

  /* In edit mode, card taps must not trigger the card's own actions. */
  doc.addEventListener('click', function (e) {
    if (!editing) return;
    try {
      if (e.target.closest('.dw-toolbar,.dw-panel,.dw-edit-toggle')) return;
      if (e.target.closest('[data-adapt-grid]')) {
        e.preventDefault();
        e.stopPropagation();
      }
    } catch (err) {}
  }, true);
  doc.addEventListener('keydown', function (e) {
    if (editing && e.key === 'Escape') setEditing(false);
  });

  function ensureToggle() {
    if (toggleBtn && doc.body && doc.body.contains(toggleBtn)) return toggleBtn;
    if (!doc.body) return null;
    toggleBtn = doc.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'dw-edit-toggle';
    toggleBtn.id = 'dwEditToggle';
    toggleBtn.textContent = '⠿ Widgets';
    toggleBtn.setAttribute('aria-pressed', 'false');
    toggleBtn.setAttribute('aria-label',
      'Customise dashboard widgets: reorder, resize, pin and hide cards.');
    toggleBtn.addEventListener('click', function () { setEditing(!editing); });
    doc.body.appendChild(toggleBtn);
    if (win.SuiteFloatingToolbar && win.SuiteFloatingToolbar.refresh) {
      try { win.SuiteFloatingToolbar.refresh(); } catch (e) {}
    }
    return toggleBtn;
  }

  /* ---------- scanning / lifecycle ---------- */
  var scanTimer = 0;
  function scan() {
    try { ensureToggle(); } catch (e) {}
    try { applyAll(); } catch (e) {}
    if (editing) {
      /* Newly rendered view: give its widgets toolbars too. */
      grids().forEach(function (grid) {
        Array.prototype.forEach.call(grid.children, function (el) {
          if (el.getAttribute('data-dw-key') &&
              el.getAttribute('data-dw-hidden') !== '1' &&
              !el.querySelector(':scope > .dw-toolbar')) {
            buildToolbar(grid, el);
          }
        });
      });
      placePanel();
      refreshPanel();
    }
  }
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = win.setTimeout(function () { scanTimer = 0; scan(); }, 150);
  }
  function init() {
    try { doc.documentElement.classList.toggle('dw-reduced', reducedMotion()); } catch (e) {}
    scan();
    try {
      if (win.MutationObserver && doc.body) {
        new win.MutationObserver(function (mutations) {
          var relevant = (mutations || []).some(function (m) {
            return Array.prototype.some.call(m.addedNodes || [], function (n) {
              if (!n || n.nodeType !== 1) return false;
              if (n.classList && (n.classList.contains('dw-toolbar') ||
                  n.classList.contains('dw-panel') ||
                  n.classList.contains('dw-edit-toggle'))) return false;
              try {
                return !!(n.matches && (n.matches('[data-adapt-grid]') ||
                  (n.querySelector && n.querySelector('[data-adapt-grid]'))));
              } catch (e) { return false; }
            });
          });
          if (relevant) scheduleScan();
        }).observe(doc.body, { childList: true, subtree: true });
      }
    } catch (e) {}
    var resizeTimer = 0;
    win.addEventListener('resize', function () {
      if (resizeTimer) win.clearTimeout(resizeTimer);
      resizeTimer = win.setTimeout(function () {
        var next = deviceClass();
        if (next !== DEVICE) {
          DEVICE = next;
          applyAll();
          if (editing) { removeAllToolbars(); buildAllToolbars(); refreshPanel(); }
          announce('Widget layout switched to ' + DEVICE + '.');
        } else {
          /* Column count may have changed: re-clamp M spans. */
          applyAll();
        }
        placePanel();
      }, 120);
    }, { passive: true });
    win.addEventListener('storage', function (e) {
      if (e && e.key === KEY) { state = loadState(); applyAll(); }
    });
  }

  win.SuiteDynamicWidgets = {
    version: VERSION,
    app: APP,
    quiet: false,
    device: function () { return DEVICE; },
    isEditing: function () { return editing; },
    setEditing: setEditing,
    scan: scan,
    applyAll: applyAll,
    applyPreset: applyPreset,
    resetLayout: resetLayout,
    exportState: function () { return JSON.parse(JSON.stringify(state)); },
    importLayoutText: importLayoutText,
    widgets: function () {
      var out = [];
      grids().forEach(function (grid) {
        var sig = gridSignature(grid);
        Array.prototype.forEach.call(grid.children, function (el) {
          if (!el.getAttribute('data-dw-key')) return;
          out.push({
            grid: sig,
            key: el.getAttribute('data-dw-key'),
            name: widgetName(el),
            size: el.getAttribute('data-dw-size') || 'S',
            hidden: el.getAttribute('data-dw-hidden') === '1',
            pinned: el.getAttribute('data-dw-pinned') === '1'
          });
        });
      });
      return out;
    }
  };

  try {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
    else init();
  } catch (e) {}
})();
