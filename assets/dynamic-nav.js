/* OrnOps x WeatherOps v17.1.4.0 — Dynamic sidebars (additive, guarded)
   Searchable navigation, favourites and recently visited, layered over the
   existing sidebars without replacing them:

   - OrnOps (#side nav) and WeatherOps (#sidebar): a filter input at the
     top of the sidebar/drawer filters the real nav items in place
     (keyboard navigable, Esc clears, no-match state), every item gains a
     star/pin button, and a panel shows Favourites (persisted) then
     Recently visited (persisted, clearable) above the normal groups.
   - Launcher: the same panel inside the Navigation 2.0 drawer, over its
     app/tool links.
   - Horizon XR: deliberately untouched — quiet, no panel over the scene.

   Existing behaviour is preserved: phone swipe-out drawers, nav2
   expandable categories, OrnOps details groups, routes, the cursor aura,
   floating dots and Aurora toggles all keep working exactly as before.
   OrnOps re-renders #side on every route change, so this layer re-applies
   itself after renders (guarded, debounced) and restores favourites and
   recents from storage. Favourite/recent entries activate the real nav
   item, never a copy of its logic. No observation data is read or
   written; Dusk & Kestrel records are untouched. Every lookup is guarded
   so a missing target disables only that piece.

   Storage: suitehub_dynav_v1 = {favs:{app:[{id,label,group}]},
   recents:{app:[{id,label,group,t}]}} with app = ornops | weatherops |
   launcher. window.SuiteDynamicNav is the programmatic surface. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteDynamicNav) return;

  var VERSION = '17.1.4.0';
  var KEY = 'suitehub_dynav_v1';
  var MAX_FAVS = 12, MAX_RECENTS = 6, SHOW_RECENTS = 5;

  var doc = document, win = window;
  function $(s, r) { try { return (r || doc).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); } catch (e) { return []; } }
  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .normalize ? String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      : String(s == null ? '' : s).toLowerCase();
  }
  function cleanLabel(el) {
    var t = '';
    try {
      var clone = el.cloneNode(true);
      $$('.count, .dynav-star', clone).forEach(function (n) { n.remove(); });
      t = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    } catch (e) { t = (el.textContent || '').replace(/\s+/g, ' ').trim(); }
    return t;
  }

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
    win.SuiteDynamicNav = { version: VERSION, app: APP, quiet: true };
    return;
  }

  /* ---------- persisted favourites + recents ---------- */
  function loadStore() {
    var out = { favs: {}, recents: {} };
    try {
      var raw = lsGet(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (parsed.favs && typeof parsed.favs === 'object') out.favs = parsed.favs;
          if (parsed.recents && typeof parsed.recents === 'object') out.recents = parsed.recents;
        }
      }
    } catch (e) {}
    ['ornops', 'weatherops', 'launcher'].forEach(function (a) {
      if (!Array.isArray(out.favs[a])) out.favs[a] = [];
      if (!Array.isArray(out.recents[a])) out.recents[a] = [];
      out.favs[a] = out.favs[a].filter(function (x) { return x && typeof x.id === 'string' && x.id; }).slice(0, MAX_FAVS);
      out.recents[a] = out.recents[a].filter(function (x) { return x && typeof x.id === 'string' && x.id; }).slice(0, MAX_RECENTS);
    });
    return out;
  }
  var store = loadStore();
  function saveStore() { lsSet(KEY, JSON.stringify(store)); }
  function isFav(id) { return store.favs[APP].some(function (x) { return x.id === id; }); }
  function toggleFav(item) {
    if (isFav(item.id)) {
      store.favs[APP] = store.favs[APP].filter(function (x) { return x.id !== item.id; });
    } else {
      store.favs[APP].push({ id: item.id, label: item.label, group: item.group || '' });
      if (store.favs[APP].length > MAX_FAVS) store.favs[APP] = store.favs[APP].slice(-MAX_FAVS);
    }
    saveStore();
    syncStars(); renderPanelLists();
    return isFav(item.id);
  }
  function recordRecent(item) {
    if (!item || !item.id) return;
    var list = store.recents[APP].filter(function (x) { return x.id !== item.id; });
    list.unshift({ id: item.id, label: item.label || item.id, group: item.group || '', t: Date.now() });
    store.recents[APP] = list.slice(0, MAX_RECENTS);
    saveStore();
    renderPanelLists();
  }
  function clearRecents() {
    store.recents[APP] = [];
    saveStore();
    renderPanelLists();
  }

  /* ---------- item discovery (real nav items, never copies) ---------- */
  var items = [];            /* [{id,label,group,el,row,star}] */
  var itemById = {};
  var container = null;      /* element the panel + filter live in */
  var panel = null;
  var query = '';
  var savedGroupState = null; /* open/hidden state before searching */
  var lastCurrentId = null;

  function groupLabelFor(el) {
    try {
      if (APP === 'ornops') {
        var d = el.closest('details');
        var sum = d && $('summary', d);
        if (sum) return cleanLabel(sum);
        if (el.closest('.side-primary1604')) return 'Primary';
        return '';
      }
      if (APP === 'weatherops') {
        var body = el.closest('.nav2-cat-body');
        var sec = body && body.previousElementSibling;
        if (sec && sec.classList.contains('sb-section')) return cleanLabel(sec);
        var sib = el.previousElementSibling;
        while (sib) {
          if (sib.classList && sib.classList.contains('sb-section')) return cleanLabel(sib);
          sib = sib.previousElementSibling;
        }
        return '';
      }
      var prev = el.previousElementSibling, label = '';
      while (prev) {
        if (prev.classList && prev.classList.contains('nav2-sec')) { label = cleanLabel(prev); break; }
        prev = prev.previousElementSibling;
      }
      return label;
    } catch (e) { return ''; }
  }

  function collectItems() {
    items = []; itemById = {};
    var els = [];
    if (APP === 'ornops') {
      container = $('#side nav') || $('#side');
      if (container) els = $$('button.navbtn[data-action="go"][data-val]', container);
    } else if (APP === 'weatherops') {
      container = $('#sidebar');
      if (container) els = $$('button.nav-btn[data-nav]', container);
    } else {
      container = $('.nav2-drawer nav');
      if (container) els = $$('a[href]', container);
    }
    els.forEach(function (el) {
      var id = '';
      if (APP === 'ornops') id = el.getAttribute('data-val') || '';
      else if (APP === 'weatherops') id = el.getAttribute('data-nav') || '';
      else id = (el.getAttribute('href') || '').replace(/^\.\//, '');
      if (!id || itemById[id]) return;
      var item = { id: id, label: cleanLabel(el) || id, group: groupLabelFor(el), el: el, row: null, star: null };
      items.push(item); itemById[id] = item;
    });
    return items;
  }

  function currentId() {
    try {
      if (APP === 'ornops') {
        var on = container && ($('button.navbtn[aria-current="page"]', container) || $('button.navbtn.on', container));
        return on ? (on.getAttribute('data-val') || null) : null;
      }
      if (APP === 'weatherops') {
        var cur = container && $('button.nav-btn[aria-current="page"]', container);
        return cur ? (cur.getAttribute('data-nav') || null) : null;
      }
    } catch (e) {}
    return null;
  }

  /* ---------- panel ---------- */
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function starButton(item, inPanel) {
    var b = el('button', 'dynav-star', isFav(item.id) ? '★' : '☆');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(isFav(item.id)));
    b.setAttribute('aria-label', (isFav(item.id) ? 'Remove ' : 'Pin ') + item.label + (isFav(item.id) ? ' from favourites' : ' to favourites'));
    b.title = isFav(item.id) ? 'Remove from favourites' : 'Pin to favourites';
    b.dataset.dynavStar = item.id;
    if (inPanel) b.dataset.dynavPanelStar = '1';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      toggleFav(itemById[item.id] || item);
    });
    return b;
  }
  function entryRow(entry, withStar) {
    var item = itemById[entry.id] || entry;
    var row = el('div', 'dynav-entry');
    var btn = el('button', 'dynav-entry-btn');
    btn.type = 'button';
    btn.dataset.dynavGo = entry.id;
    var lab = el('span', 'dynav-entry-label', item.label || entry.label || entry.id);
    btn.appendChild(lab);
    var grp = item.group || entry.group || '';
    if (grp) btn.appendChild(el('span', 'dynav-entry-group', grp));
    btn.setAttribute('aria-label', 'Go to ' + (item.label || entry.label || entry.id));
    btn.addEventListener('click', function () { activate(entry.id); });
    row.appendChild(btn);
    if (withStar) row.appendChild(starButton(item, true));
    return row;
  }
  function activate(id) {
    var item = itemById[id];
    if (!item || !item.el) return false;
    try {
      /* If the item sits in a collapsed group, open the group first so the
         real item is reachable, then click the real item itself. */
      var d = item.el.closest && item.el.closest('details');
      if (d && !d.open) d.open = true;
      var body = item.el.closest && item.el.closest('.nav2-cat-body');
      if (body && body.hidden) {
        body.hidden = false;
        var sec = body.previousElementSibling;
        var catBtn = sec && $('.nav2-cat-btn', sec);
        if (catBtn) catBtn.setAttribute('aria-expanded', 'true');
      }
      if (query) setQuery('');
      item.el.click();
      return true;
    } catch (e) { return false; }
  }

  function buildPanel() {
    panel = el('div', 'dynav-panel');
    panel.setAttribute('aria-label', 'Dynamic navigation');

    var search = el('label', 'dynav-search');
    search.appendChild(el('span', 'dynav-sr', 'Filter navigation'));
    var input = el('input', 'dynav-input');
    input.type = 'search';
    input.placeholder = APP === 'launcher' ? 'Filter apps & tools…' : 'Filter pages…';
    input.setAttribute('aria-label', 'Filter navigation');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('enterkeyhint', 'go');
    var clearBtn = el('button', 'dynav-clear-search', '×');
    clearBtn.type = 'button';
    clearBtn.setAttribute('aria-label', 'Clear filter');
    clearBtn.hidden = true;
    clearBtn.addEventListener('click', function () { setQuery(''); input.focus({ preventScroll: true }); });
    input.addEventListener('input', function () { setQuery(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) {
        e.preventDefault(); e.stopPropagation();
        setQuery('');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault(); focusItem(0);
      } else if (e.key === 'Enter') {
        var vis = visibleItems();
        if (vis.length) { e.preventDefault(); activate(vis[0].id); }
      }
    });
    search.appendChild(input); search.appendChild(clearBtn);
    panel.appendChild(search);
    panel._input = input; panel._clearBtn = clearBtn;

    var status = el('div', 'dynav-sr');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    panel.appendChild(status);
    panel._status = status;

    var favSec = el('section', 'dynav-sec dynav-favs');
    favSec.appendChild(el('h3', null, 'Favourites'));
    var favList = el('div', 'dynav-list');
    favSec.appendChild(favList);
    var favEmpty = el('p', 'dynav-empty', 'Star a page to pin it here.');
    favSec.appendChild(favEmpty);
    panel.appendChild(favSec);
    panel._favSec = favSec; panel._favList = favList; panel._favEmpty = favEmpty;

    var recSec = el('section', 'dynav-sec dynav-recents');
    var head = el('div', 'dynav-head');
    head.appendChild(el('h3', null, 'Recently visited'));
    var clearRec = el('button', 'dynav-clear-recents', 'Clear');
    clearRec.type = 'button';
    clearRec.setAttribute('aria-label', 'Clear recently visited');
    clearRec.addEventListener('click', function () { clearRecents(); });
    head.appendChild(clearRec);
    recSec.appendChild(head);
    var recList = el('div', 'dynav-list');
    recSec.appendChild(recList);
    panel.appendChild(recSec);
    panel._recSec = recSec; panel._recList = recList;

    var nomatch = el('p', 'dynav-nomatch');
    nomatch.hidden = true;
    panel.appendChild(nomatch);
    panel._nomatch = nomatch;
    return panel;
  }

  function renderPanelLists() {
    if (!panel || !panel.isConnected) return;
    try {
      var favs = store.favs[APP].filter(function (x) { return itemById[x.id]; });
      panel._favList.textContent = '';
      favs.forEach(function (x) { panel._favList.appendChild(entryRow(x, true)); });
      panel._favEmpty.hidden = favs.length > 0;
      var recs = store.recents[APP].filter(function (x) { return itemById[x.id]; }).slice(0, SHOW_RECENTS);
      panel._recList.textContent = '';
      recs.forEach(function (x) { panel._recList.appendChild(entryRow(x, false)); });
      panel._recSec.hidden = recs.length === 0 || !!query;
      panel._favSec.hidden = !!query;
    } catch (e) {}
  }
  function syncStars() {
    $$('.dynav-star').forEach(function (b) {
      var id = b.dataset.dynavStar;
      if (!id) return;
      var on = isFav(id);
      b.textContent = on ? '★' : '☆';
      b.setAttribute('aria-pressed', String(on));
      var item = itemById[id];
      if (item) {
        b.setAttribute('aria-label', (on ? 'Remove ' : 'Pin ') + item.label + (on ? ' from favourites' : ' to favourites'));
        b.title = on ? 'Remove from favourites' : 'Pin to favourites';
      }
    });
  }

  /* ---------- wrapping items with star buttons ---------- */
  function wrapItems() {
    items.forEach(function (item) {
      var elx = item.el;
      var parent = elx.parentNode;
      if (!parent) return;
      if (parent.classList && parent.classList.contains('dynav-row')) {
        item.row = parent;
        item.star = $('.dynav-star', parent);
        return;
      }
      var row = el('div', 'dynav-row');
      row.dataset.dynavRow = item.id;
      parent.insertBefore(row, elx);
      row.appendChild(elx);
      var star = starButton(item, false);
      row.appendChild(star);
      item.row = row; item.star = star;
    });
  }

  /* ---------- filtering ---------- */
  function matches(item, tokens) {
    var hay = norm(item.label + ' ' + item.id + ' ' + (item.group || ''));
    return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
  }
  function visibleItems() {
    return items.filter(function (it) { return it.row && !it.row.hidden; });
  }
  function groupElements() {
    /* Returns [{wrap, setOpen}] style handles per app for show/hide. */
    var out = [];
    if (!container) return out;
    if (APP === 'ornops') {
      $$('details.side-group1604, details.nav-grp-15261', container).forEach(function (d) {
        out.push({ kind: 'details', node: d });
      });
      var primary = $('.side-primary1604', container);
      if (primary) out.push({ kind: 'block', node: primary });
    } else if (APP === 'weatherops') {
      $$('.sb-section', container).forEach(function (sec) {
        var body = sec.nextElementSibling;
        out.push({ kind: 'weather', sec: sec, body: (body && body.classList.contains('nav2-cat-body')) ? body : null });
      });
    }
    return out;
  }
  function applyFilter() {
    var tokens = norm(query).split(/\s+/).filter(Boolean);
    var searching = tokens.length > 0;
    var count = 0;
    items.forEach(function (item) {
      var show = !searching || matches(item, tokens);
      if (item.row) item.row.hidden = !show;
      if (show) count++;
    });

    if (searching && !savedGroupState) {
      savedGroupState = groupElements().map(function (g) {
        if (g.kind === 'details') return { g: g, open: g.node.open, hidden: g.node.hidden };
        if (g.kind === 'weather') return { g: g, secHidden: g.sec.hidden, bodyHidden: g.body ? g.body.hidden : null };
        return { g: g, hidden: g.node.hidden };
      });
    }
    if (searching) {
      groupElements().forEach(function (g) {
        var root = g.kind === 'weather' ? (g.body || container) : g.node;
        var anyVisible = $$('.dynav-row:not([hidden])', root).length > 0;
        if (g.kind === 'details') {
          g.node.hidden = !anyVisible;
          if (anyVisible) g.node.open = true;
        } else if (g.kind === 'weather') {
          g.sec.hidden = !anyVisible;
          if (g.body) {
            g.body.hidden = !anyVisible;
            var catBtn = $('.nav2-cat-btn', g.sec);
            if (catBtn && anyVisible) catBtn.setAttribute('aria-expanded', 'true');
          }
        } else {
          g.node.hidden = !anyVisible;
        }
      });
      /* Non-item nav furniture that would confuse a filtered list. */
      if (APP === 'ornops') { var s = $('.side-search1604', container); if (s) s.hidden = true; }
      if (APP === 'weatherops') $$('a.nav-btn', container).forEach(function (a) { a.hidden = true; });
      if (APP === 'launcher') $$('.nav2-sec', container).forEach(function (s2) { s2.hidden = true; });
    } else if (savedGroupState) {
      savedGroupState.forEach(function (st) {
        var g = st.g;
        try {
          if (g.kind === 'details') { g.node.open = st.open; g.node.hidden = st.hidden; }
          else if (g.kind === 'weather') {
            g.sec.hidden = st.secHidden;
            if (g.body) {
              g.body.hidden = st.bodyHidden;
              var catBtn = $('.nav2-cat-btn', g.sec);
              if (catBtn) catBtn.setAttribute('aria-expanded', String(!st.bodyHidden));
            }
          } else { g.node.hidden = st.hidden; }
        } catch (e) {}
      });
      savedGroupState = null;
      if (APP === 'ornops') { var s3 = $('.side-search1604', container); if (s3) s3.hidden = false; }
      if (APP === 'weatherops') $$('a.nav-btn', container).forEach(function (a) { a.hidden = false; });
      if (APP === 'launcher') $$('.nav2-sec', container).forEach(function (s4) { s4.hidden = false; });
    }

    if (panel && panel.isConnected) {
      panel._clearBtn.hidden = !query;
      if (panel._input.value !== query) panel._input.value = query;
      panel._nomatch.hidden = !(searching && count === 0);
      if (searching && count === 0) {
        panel._nomatch.textContent = '';
        panel._nomatch.appendChild(doc.createTextNode('No matches for “' + query + '”. '));
        var b = el('button', null, 'Clear filter');
        b.type = 'button';
        b.addEventListener('click', function () { setQuery(''); panel._input.focus({ preventScroll: true }); });
        panel._nomatch.appendChild(b);
      }
      panel._status.textContent = searching
        ? (count === 0 ? 'No matching pages' : count + (count === 1 ? ' matching page' : ' matching pages'))
        : '';
    }
    renderPanelLists();
    return count;
  }
  function setQuery(q) {
    query = String(q == null ? '' : q);
    return applyFilter();
  }

  /* ---------- keyboard navigation across visible items ---------- */
  function focusables() {
    var out = [];
    if (panel && panel.isConnected && !query) {
      $$('.dynav-entry-btn', panel).forEach(function (b) {
        if (b.offsetParent !== null || b.getClientRects().length) out.push(b);
      });
    }
    visibleItems().forEach(function (it) { out.push(it.el); });
    return out;
  }
  function focusItem(idx) {
    var list = focusables();
    if (!list.length) return;
    var i = Math.max(0, Math.min(idx, list.length - 1));
    try { list[i].focus({ preventScroll: false }); } catch (e) { list[i].focus(); }
  }
  function onContainerKeydown(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    var t = e.target;
    if (!t || t === (panel && panel._input)) return; /* input handles its own */
    if (!t.closest || !t.closest('.dynav-row, .dynav-entry')) return;
    var list = focusables();
    if (!list.length) return;
    var cur = list.indexOf(t);
    if (cur === -1 && t.classList && t.classList.contains('dynav-star')) {
      var row = t.closest('.dynav-row, .dynav-entry');
      var main = row && (row.querySelector('.dynav-entry-btn') || row.firstElementChild);
      cur = list.indexOf(main);
    }
    e.preventDefault();
    if (e.key === 'Home') focusItem(0);
    else if (e.key === 'End') focusItem(list.length - 1);
    else if (e.key === 'ArrowDown') focusItem(cur + 1 >= list.length ? 0 : cur + 1);
    else focusItem(cur - 1 < 0 ? list.length - 1 : cur - 1);
  }

  /* ---------- recents: track real route visits ---------- */
  function noteVisit(id) {
    var item = itemById[id];
    if (!item) return;
    lastCurrentId = id;
    recordRecent(item);
  }
  function bindVisitTracking() {
    doc.addEventListener('click', function (e) {
      try {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('.dynav-star, .dynav-clear-recents, .dynav-clear-search')) return;
        if (APP === 'ornops') {
          var b = t.closest('button[data-action="go"][data-val]');
          if (b) noteVisit(b.getAttribute('data-val'));
        } else if (APP === 'weatherops') {
          var w = t.closest('button[data-nav]');
          if (w) noteVisit(w.getAttribute('data-nav'));
        } else {
          var a = t.closest('a[href]');
          if (a) noteVisit((a.getAttribute('href') || '').replace(/^\.\//, ''));
        }
      } catch (err) {}
    }, false);
  }

  /* ---------- ensure / re-apply after re-renders ---------- */
  function panelAnchor() {
    if (!container) return null;
    if (APP === 'weatherops') {
      var pills = $('.sb-pills', container);
      if (pills && pills.parentNode === container) return pills.nextSibling;
      var firstSec = $('.sb-section', container);
      return firstSec || container.firstChild;
    }
    return container.firstChild;
  }
  function ensure() {
    try {
      collectItems();
      if (!container || !items.length) return false;
      wrapItems();
      if (!panel || !panel.isConnected) {
        buildPanel();
        var anchor = panelAnchor();
        if (anchor) container.insertBefore(panel, anchor);
        else container.appendChild(panel);
        if (!container.dataset.dynavKeys) {
          container.dataset.dynavKeys = '1';
          container.addEventListener('keydown', onContainerKeydown);
        }
      }
      syncStars();
      if (query) applyFilter(); else renderPanelLists();
      var cur = currentId();
      if (cur && cur !== lastCurrentId && itemById[cur]) noteVisit(cur);
      return true;
    } catch (e) { return false; }
  }

  function watchRerenders() {
    /* OrnOps rebuilds #side innerHTML on route change; WeatherOps and the
       launcher are static but watching costs nothing and covers late
       nav2 drawer creation on the launcher. */
    var root = APP === 'ornops' ? $('#side') : doc.body;
    if (!root) return;
    var t = null;
    try {
      new MutationObserver(function () {
        if (panel && panel.isConnected && items.length &&
            items.every(function (it) { return it.row && it.row.isConnected; })) return;
        clearTimeout(t);
        t = setTimeout(ensure, 40);
      }).observe(root, { childList: true, subtree: APP !== 'ornops' });
    } catch (e) {}
  }

  function init() {
    store = loadStore();
    ensure();
    bindVisitTracking();
    watchRerenders();
    /* Sidebar may be built just after boot scripts (OrnOps) or the nav2
       drawer created on DOMContentLoaded (launcher): retry briefly. */
    if (!panel || !panel.isConnected) {
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        if (ensure() || tries > 20) clearInterval(iv);
      }, 300);
    }
    try {
      win.addEventListener('storage', function (e) {
        if (e && e.key === KEY) { store = loadStore(); syncStars(); renderPanelLists(); }
      });
    } catch (e) {}
  }

  win.SuiteDynamicNav = {
    version: VERSION,
    app: APP,
    quiet: false,
    favourites: function () { return store.favs[APP].slice(); },
    recents: function () { return store.recents[APP].slice(); },
    toggleFavourite: function (id) { return itemById[id] ? toggleFav(itemById[id]) : isFav(id); },
    isFavourite: isFav,
    clearRecents: clearRecents,
    setQuery: setQuery,
    query: function () { return query; },
    items: function () { return items.map(function (i) { return { id: i.id, label: i.label, group: i.group }; }); },
    activate: activate,
    refresh: ensure
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
