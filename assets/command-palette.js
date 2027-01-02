/* OrnOps x WeatherOps v17.2.9.0 — Command palette (additive, guarded)
   Ctrl/Cmd+K (or the visible Search button in the launcher, OrnOps and
   WeatherOps) opens a command palette: fuzzy search across the real
   navigation routes/tools/actions of the current app plus cross-app
   links (launcher, OrnOps, WeatherOps, Horizon XR). Favourites and
   recently visited from dynamic-nav (suitehub_dynav_v1) surface first,
   and the Dusk & Kestrel hatch shortcut — estimated hatch window
   1-3 Jan 2027, to the hatch countdown / observations — is pinned at
   the top. Arrow keys + Enter, Esc, mouse and touch all work; the
   input is an ARIA combobox over a listbox, focus is trapped while
   open and returned to the trigger on close, and there is a clear
   no-matches state.

   This supersedes the older v15.1 in-page palette (#cmdPal151, still in
   the markup) and OrnOps' Ctrl+K search shortcut: the shortcut and any
   existing [data-open-cmdpal] buttons are captured here so only one
   palette ever opens, and window.openCmdPal151 now opens this one.

   Activating an entry clicks the real nav item/route (opening its
   collapsed group first, exactly like dynamic-nav) or follows the real
   cross-app link — no route logic is copied here. Nothing is read or
   written in observation/weather data; Dusk & Kestrel records are
   untouched and nothing is fabricated. Aurora tokens/toggles, adaptive
   density, eco/reduced-motion, swipe menus, the cursor aura and
   floating dots are unchanged. Horizon XR stays quiet: no button and
   no panel there unless Ctrl/Cmd+K explicitly invokes the palette.
   Every lookup is guarded so a missing target disables only that piece.

   window.SuiteCommandPalette is the programmatic surface. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteCommandPalette) return;

  var VERSION = '17.2.9.0';
  var DYNAV_KEY = 'suitehub_dynav_v1';
  var MAX_RESULTS = 48;

  var doc = document, win = window;
  function $(s, r) { try { return (r || doc).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); } catch (e) { return []; } }
  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function norm(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    return t.replace(/\s+/g, ' ').trim();
  }
  function cleanLabel(node) {
    var t = '';
    try {
      var clone = node.cloneNode(true);
      $$('.count, .dynav-star, svg', clone).forEach(function (n) { n.remove(); });
      t = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    } catch (e) { t = (node.textContent || '').replace(/\s+/g, ' ').trim(); }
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
  var PREFIX = APP === 'launcher' ? '' : '../';
  var APP_NAME = {
    launcher: 'Launcher', ornops: 'OrnOps',
    weatherops: 'WeatherOps', vr: 'Horizon XR'
  }[APP];

  /* ---------- fuzzy matching ----------
     Every query token must match the entry text (substring beats word
     start beats subsequence); shorter labels win ties. Returns -1 for
     no match, otherwise a score where higher is better. */
  function tokenScore(token, text) {
    if (!token) return 0;
    var idx = text.indexOf(token);
    if (idx === 0) return 120;
    if (idx > 0) return text.charAt(idx - 1) === ' ' ? 100 : 80;
    var ti = 0, score = 0, prev = -2;
    for (var i = 0; i < text.length && ti < token.length; i++) {
      if (text.charAt(i) === token.charAt(ti)) {
        score += (i === prev + 1) ? 6 : 2;
        if (i === 0 || text.charAt(i - 1) === ' ') score += 4;
        prev = i; ti++;
      }
    }
    return ti === token.length ? score : -1;
  }
  function fuzzyScore(query, entry) {
    var q = norm(query);
    if (!q) return 0;
    var text = norm(entry.label + ' ' + (entry.group || '') + ' ' +
                    (entry.hint || '') + ' ' + (entry.keywords || ''));
    var tokens = q.split(' ');
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var s = tokenScore(tokens[i], text);
      if (s < 0) return -1;
      total += s;
    }
    /* Prefer matches in the label itself, then shorter labels. */
    var labelScore = tokenScore(tokens[0], norm(entry.label));
    if (labelScore > 0) total += Math.min(40, labelScore / 3);
    total -= Math.min(20, entry.label.length / 4);
    return total;
  }

  /* ---------- real nav items of the current app ---------- */
  function groupOf(node, dynavGroups, id) {
    if (dynavGroups && dynavGroups[id]) return dynavGroups[id];
    try {
      var d = node.closest && node.closest('details');
      if (d) {
        var sum = $('summary', d);
        if (sum) return cleanLabel(sum);
      }
      var body = node.closest && node.closest('.nav2-cat-body');
      if (body && body.previousElementSibling) {
        return cleanLabel(body.previousElementSibling);
      }
      var prev = node.previousElementSibling, hops = 0;
      while (prev && hops < 12) {
        if (prev.classList && (prev.classList.contains('sb-section') ||
            prev.classList.contains('nav2-sec'))) return cleanLabel(prev);
        prev = prev.previousElementSibling; hops++;
      }
    } catch (e) {}
    return '';
  }

  function collectNavItems() {
    var dynavGroups = {};
    try {
      if (win.SuiteDynamicNav && win.SuiteDynamicNav.items) {
        win.SuiteDynamicNav.items().forEach(function (i) {
          if (i && i.id) dynavGroups[i.id] = i.group || '';
        });
      }
    } catch (e) {}
    var els = [], idOf = null;
    if (APP === 'ornops') {
      var side = $('#side nav') || $('#side');
      if (side) els = $$('button.navbtn[data-action="go"][data-val]', side);
      idOf = function (n) { return n.getAttribute('data-val') || ''; };
    } else if (APP === 'weatherops') {
      var sb = $('#sidebar');
      if (sb) els = $$('button.nav-btn[data-nav]', sb);
      idOf = function (n) { return n.getAttribute('data-nav') || ''; };
    } else if (APP === 'launcher') {
      var drawer = $('.nav2-drawer nav');
      if (drawer) els = $$('a[href]', drawer);
      idOf = function (n) {
        return (n.getAttribute('href') || '').replace(/^\.\//, '');
      };
    } else { /* vr: station buttons only, and only when invoked */
      els = $$('button[data-st]');
      idOf = function (n) { return 'station:' + (n.getAttribute('data-st') || ''); };
    }
    var out = [], seen = {};
    els.forEach(function (node) {
      try {
        var id = idOf(node);
        var label = cleanLabel(node);
        if (!id || !label || seen[id]) return;
        seen[id] = 1;
        out.push({
          key: 'nav:' + APP + ':' + id, id: id, label: label,
          group: groupOf(node, dynavGroups, id) || APP_NAME,
          hint: groupOf(node, dynavGroups, id) || APP_NAME,
          keywords: id.replace(/[-_]/g, ' '),
          section: APP === 'vr' ? 'Horizon XR stations' : APP_NAME + ' tools',
          node: node
        });
      } catch (e) {}
    });
    return out;
  }

  /* ---------- favourites + recents from dynamic-nav ---------- */
  function dynavLists() {
    var favs = [], recents = [];
    try {
      if (win.SuiteDynamicNav && !win.SuiteDynamicNav.quiet) {
        if (win.SuiteDynamicNav.favourites) favs = win.SuiteDynamicNav.favourites() || [];
        if (win.SuiteDynamicNav.recents) recents = win.SuiteDynamicNav.recents() || [];
        return { favs: favs, recents: recents };
      }
    } catch (e) {}
    try {
      var raw = lsGet(DYNAV_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (parsed.favs && Array.isArray(parsed.favs[APP])) favs = parsed.favs[APP];
          if (parsed.recents && Array.isArray(parsed.recents[APP])) recents = parsed.recents[APP];
        }
      }
    } catch (e) {}
    return { favs: favs, recents: recents };
  }

  /* ---------- activation: click the real item / follow the real link ---------- */
  function clickReal(node) {
    if (!node) return false;
    try {
      var d = node.closest && node.closest('details');
      if (d && !d.open) d.open = true;
      var body = node.closest && node.closest('.nav2-cat-body');
      if (body && body.hidden) {
        body.hidden = false;
        var sec = body.previousElementSibling;
        var catBtn = sec && $('.nav2-cat-btn', sec);
        if (catBtn) catBtn.setAttribute('aria-expanded', 'true');
      }
      node.click();
      return true;
    } catch (e) { return false; }
  }
  function goTo(url) {
    /* Prefer clicking a real link to the same route when one exists. */
    try {
      var links = $$('a[href]');
      for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute('href') || '';
        if (href === url || href === './' + url ||
            href.replace(/^\.\//, '') === url.replace(/^\.\//, '')) {
          links[i].click();
          return true;
        }
      }
    } catch (e) {}
    try { win.location.href = url; return true; } catch (e) { return false; }
  }

  function buildEntries() {
    var entries = [];
    var navItems = collectNavItems();
    var byId = {};
    navItems.forEach(function (i) { byId[i.id] = i; });

    /* Pinned: hatch countdown / observations (Dusk & Kestrel). */
    entries.push({
      key: 'pinned:hatch', pinned: true,
      label: 'Hatch countdown & observations',
      group: 'Pinned',
      hint: 'Dusk & Kestrel · window 1–3 Jan 2027',
      keywords: 'hatch egg eggs countdown dusk kestrel nest observations chick',
      section: 'Pinned',
      activate: function () {
        if (APP === 'ornops') {
          var target = byId.observations || null;
          if (!target) {
            for (var i = 0; i < navItems.length; i++) {
              if (/hatch|observation/i.test(navItems[i].label)) {
                target = navItems[i]; break;
              }
            }
          }
          if (target && clickReal(target.node)) return true;
          try { win.location.hash = 'observations'; return true; }
          catch (e) { return false; }
        }
        return goTo(PREFIX + 'ornops/index.html#observations');
      }
    });

    /* Favourites, then recents (dynamic-nav order preserved). */
    var lists = dynavLists();
    var used = {};
    function addDynav(list, section) {
      (list || []).forEach(function (rec) {
        try {
          if (!rec || !rec.id || used[rec.id]) return;
          used[rec.id] = 1;
          var item = byId[rec.id];
          entries.push({
            key: 'dynav:' + section + ':' + rec.id, id: rec.id,
            label: (item && item.label) || rec.label || rec.id,
            group: (item && item.group) || rec.group || APP_NAME,
            hint: section === 'Favourites' ? 'Favourite' : 'Recent',
            keywords: String(rec.id).replace(/[-_]/g, ' '),
            section: section,
            activate: function () {
              var fresh = collectNavItems();
              for (var i = 0; i < fresh.length; i++) {
                if (fresh[i].id === rec.id) return clickReal(fresh[i].node);
              }
              try {
                if (win.SuiteDynamicNav && win.SuiteDynamicNav.activate) {
                  return !!win.SuiteDynamicNav.activate(rec.id);
                }
              } catch (e) {}
              return false;
            }
          });
        } catch (e) {}
      });
    }
    addDynav(lists.favs, 'Favourites');
    addDynav(lists.recents, 'Recently visited');

    /* Current app routes/tools (favourites/recents already surfaced). */
    navItems.forEach(function (item) {
      if (used[item.id]) return;
      entries.push({
        key: item.key, id: item.id, label: item.label,
        group: item.group, hint: item.hint, keywords: item.keywords,
        section: item.section,
        activate: function () {
          var fresh = collectNavItems();
          for (var i = 0; i < fresh.length; i++) {
            if (fresh[i].id === item.id) return clickReal(fresh[i].node);
          }
          return clickReal(item.node);
        }
      });
    });

    /* Real actions in the current app (guarded; only if present). */
    var densityBtn = $('.adapt-density-toggle');
    if (densityBtn && APP !== 'vr') {
      entries.push({
        key: 'action:density', label: 'Cycle dashboard density',
        group: 'Actions', hint: 'Auto / Comfortable / Compact',
        keywords: 'density compact comfortable layout spacing',
        section: 'Actions',
        activate: function () {
          return clickReal($('.adapt-density-toggle') || densityBtn);
        }
      });
    }
    try {
      if (win.SuiteWhatsNew && win.SuiteWhatsNew.open) {
        entries.push({
          key: 'action:whats-new', label: "What's New in v" + VERSION,
          group: 'Actions', hint: 'Release notes',
          keywords: 'whats new release notes update changelog version',
          section: 'Actions',
          activate: function () {
            try { win.SuiteWhatsNew.open(); return true; }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteDynamicWidgets && win.SuiteDynamicWidgets.setEditing) {
        entries.push({
          key: 'action:dynamic-widgets', label: 'Customise widgets',
          group: 'Actions', hint: 'Reorder · resize · pin · hide',
          keywords: 'widgets customise customize dashboard cards reorder resize layout pin hide dynamic',
          section: 'Actions',
          activate: function () {
            try { win.SuiteDynamicWidgets.setEditing(true); return true; }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteAtmosphericEffects && win.SuiteAtmosphericEffects.openPanel) {
        entries.push({
          key: 'action:atmospheric-effects', label: 'Atmospheric effects',
          group: 'Actions', hint: 'Off / Soft / Full · weather tint',
          keywords: 'atmosphere atmospheric effects particles dots aurora glow tint intensity ambient',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteAtmosphericEffects.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteDisplayModes && win.SuiteDisplayModes.openPanel) {
        entries.push({
          key: 'action:display-modes', label: 'Display mode',
          group: 'Actions', hint: 'Midnight / Aurora / Daylight / OLED',
          keywords: 'display mode theme midnight aurora daylight oled black dark light auto',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteDisplayModes.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteFluid && win.SuiteFluid.openPanel) {
        entries.push({
          key: 'action:fluid', label: 'Fluid interactions',
          group: 'Actions', hint: 'Off / Soft / Full motion',
          keywords: 'fluid interactions motion animation spring smooth transitions reveal',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteFluid.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteNextHatch && win.SuiteNextHatch.openPanel) {
        entries.push({
          key: 'action:next-hatch', label: 'Next hatch predictor',
          group: 'Actions', hint: 'Egg 1 / 2 / 3 hatch windows',
          keywords: 'next hatch predictor egg pip crack chick out shell dusk kestrel when hatch',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteNextHatch.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteFocus && win.SuiteFocus.openPanel) {
        entries.push({
          key: 'action:focus-mode', label: 'Focus mode',
          group: 'Actions', hint: 'Nest / Sky / Study focus',
          keywords: 'focus mode nest sky study timer quiet distractions hatch night',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteFocus.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteAssurance && win.SuiteAssurance.openPanel) {
        entries.push({
          key: 'action:interface-assurance', label: 'Interface assurance',
          group: 'Actions', hint: 'Accessibility audit and diagnostics',
          keywords: 'interface assurance accessibility audit diagnostics focus aria contrast tap targets overflow phase 2',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteAssurance.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteIndividuals && win.SuiteIndividuals.openPanel) {
        entries.push({
          key: 'action:individual-intelligence', label: 'Dusk and Kestrel profiles',
          group: 'Actions', hint: 'Individual Intelligence profiles',
          keywords: 'dusk kestrel profiles individual intelligence pair eggs relationship timeline',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteIndividuals.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteNestWatch && win.SuiteNestWatch.openPanel) {
        entries.push({
          key: 'action:nest-watch', label: 'Nest Watch overview',
          group: 'Actions', hint: 'Nest Watch 2.0.0.0',
          keywords: 'nest watch overview stage attendance condition dusk kestrel',
          section: 'Actions',
          activate: function () {
            try { return !!win.SuiteNestWatch.openPanel(); }
            catch (e) { return false; }
          }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteIncubation && win.SuiteIncubation.openPanel) {
        entries.push({
          key: 'action:incubation-intelligence', label: 'Incubation Intelligence',
          group: 'Actions', hint: 'Incubation Intelligence',
          keywords: 'incubation intelligence dusk kestrel eggs hatch incubation',
          section: 'Actions',
          activate: function () { try { return !!win.SuiteIncubation.openPanel(); } catch (e) { return false; } }
        });
      }
    } catch (e) {}
    try {
      if (APP !== 'vr' && win.SuiteBroodIntelligence && win.SuiteBroodIntelligence.openPanel) {
        items.push({
          key: 'action:brood-intelligence', label: 'Brood Intelligence',
          group: 'Actions', hint: 'Brood Intelligence',
          activate: function () { try { return !!win.SuiteBroodIntelligence.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuiteFeedingAnalytics && win.SuiteFeedingAnalytics.openPanel) {
        items.push({
          key: 'action:feeding-analytics', label: 'Feeding Analytics',
          group: 'Actions', hint: 'Feeding Analytics',
          activate: function () { try { return !!win.SuiteFeedingAnalytics.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuiteBehaviourLaboratory && win.SuiteBehaviourLaboratory.openPanel) {
        items.push({
          key: 'action:behaviour-laboratory', label: 'Behaviour Laboratory',
          group: 'Actions', hint: 'Behaviour Laboratory',
          activate: function () { try { return !!win.SuiteBehaviourLaboratory.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuiteAcousticIntelligence && win.SuiteAcousticIntelligence.openPanel) {
        items.push({
          key: 'action:acoustic-intelligence', label: "Acoustic Intelligence",
          group: 'Actions', hint: "Acoustic Intelligence",
          activate: function () { try { return !!win.SuiteAcousticIntelligence.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuiteSeasonalIntelligence && win.SuiteSeasonalIntelligence.openPanel) {
        items.push({
          key: 'action:seasonal-intelligence', label: "Seasonal Intelligence",
          group: 'Actions', hint: "Seasonal Intelligence",
          activate: function () { try { return !!win.SuiteSeasonalIntelligence.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuiteEggStudioUltra && win.SuiteEggStudioUltra.openPanel) {
        items.push({
          key: 'action:egg-studio-ultra', label: 'Egg Development Studio Ultra',
          group: 'Actions', hint: 'Egg Development Studio Ultra',
          activate: function () { try { return !!win.SuiteEggStudioUltra.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuitePairFeedUltra && win.SuitePairFeedUltra.openPanel) {
        items.push({
          key: 'action:pair-feed-ultra', label: 'Pair & Feed Ultra',
          group: 'Actions', hint: 'Pair & Feed Ultra',
          activate: function () { try { return !!win.SuitePairFeedUltra.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuitePairProfilesUltra && win.SuitePairProfilesUltra.openPanel) {
        items.push({
          key: 'action:pair-profiles-ultra', label: 'Nest #1 Pair Profiles Ultra',
          group: 'Actions', hint: 'Nest #1 Pair Profiles Ultra',
          activate: function () { try { return !!win.SuitePairProfilesUltra.openPanel(); } catch (e) { return false; } }
        });
      }
      if (APP !== 'vr' && win.SuiteHatchWatch && win.SuiteHatchWatch.openPanel) {
        entries.push({
          key: 'action:hatch-watch', label: 'Hatch Watch',
          group: 'Actions', hint: 'Hatch Watch',
          keywords: 'hatch watch dusk kestrel eggs hatch incubation',
          section: 'Actions',
          activate: function () { try { return !!win.SuiteHatchWatch.openPanel(); } catch (e) { return false; } }
        });
      }
    } catch (e) {}
    if (APP === 'vr') {
      var ecoBtn = $('[data-eco-toggle]');
      if (ecoBtn) {
        entries.push({
          key: 'action:eco', label: 'Toggle eco mode',
          group: 'Actions', hint: 'Horizon XR',
          keywords: 'eco battery dim night',
          section: 'Actions',
          activate: function () {
            return clickReal($('[data-eco-toggle]') || ecoBtn);
          }
        });
      }
    }

    /* Cross-app links (everything except the app you are in). */
    var cross = [
      { app: 'launcher', label: 'Launcher — Horizon home',
        url: PREFIX + 'index.html', hint: 'Suite home',
        keywords: 'launcher home horizon suite start' },
      { app: 'ornops', label: 'OrnOps — Nest Watch',
        url: PREFIX + 'ornops/index.html', hint: 'Dusk & Kestrel',
        keywords: 'ornops nest watch dusk kestrel blackbird birds' },
      { app: 'ornops', label: 'OrnOps observations register',
        url: PREFIX + 'ornops/index.html#observations', hint: 'OrnOps',
        keywords: 'observations register log records dusk kestrel' },
      { app: 'weatherops', label: 'WeatherOps — Project Atmosphere',
        url: PREFIX + 'weatherops/index.html', hint: 'Weather',
        keywords: 'weatherops atmosphere weather forecast sky' },
      { app: 'weatherops', label: 'WeatherOps radar',
        url: PREFIX + 'weatherops/index.html#radar', hint: 'WeatherOps',
        keywords: 'radar rain storms weatherops' },
      { app: 'roadmap', label: 'Roadmap — Project Atmosphere plan',
        url: PREFIX + 'roadmap/index.html', hint: '12 phases · 88 releases',
        keywords: 'roadmap plan phases releases future infinity hatch track' },
      { app: 'vr', label: 'Horizon XR',
        url: PREFIX + 'vr/index.html', hint: 'Immersive',
        keywords: 'horizon xr vr immersive spatial' }
    ];
    cross.forEach(function (c) {
      if (c.app === APP) return;
      entries.push({
        key: 'cross:' + c.url, label: c.label, group: 'Go to',
        hint: c.hint, keywords: c.keywords, section: 'Go to',
        activate: function () { return goTo(c.url); }
      });
    });

    return entries;
  }

  function searchEntries(query, entries) {
    var all = entries || buildEntries();
    var q = norm(query);
    if (!q) return all.slice(0, MAX_RESULTS);
    var sectionBoost = {
      'Pinned': 30, 'Favourites': 24, 'Recently visited': 18
    };
    var scored = [];
    all.forEach(function (entry, idx) {
      var s = fuzzyScore(q, entry);
      if (s < 0) return;
      scored.push({
        entry: entry, idx: idx,
        score: s + (sectionBoost[entry.section] || 0)
      });
    });
    scored.sort(function (a, b) {
      return b.score - a.score || a.idx - b.idx;
    });
    return scored.slice(0, MAX_RESULTS).map(function (x) { return x.entry; });
  }

  /* ---------- palette UI (built lazily; VR stays quiet) ---------- */
  var overlay = null, panel = null, input = null, list = null,
      nomatch = null, status = null, closeBtn = null, triggerBtn = null;
  var isOpen = false, entries = [], results = [], activeIdx = 0;
  var returnFocusTo = null;

  function buildUI() {
    if (overlay) return true;
    try {
      overlay = el('div', 'cmdk-overlay');
      overlay.hidden = true;
      panel = el('div', 'cmdk-panel');
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      panel.setAttribute('aria-label', 'Command palette');

      var head = el('div', 'cmdk-head');
      var sr = el('label', 'cmdk-sr', 'Search tools and pages');
      sr.setAttribute('for', 'cmdk-input');
      input = el('input', 'cmdk-input');
      input.id = 'cmdk-input';
      input.type = 'text';
      input.placeholder = 'Search tools, pages, Dusk & Kestrel…';
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-expanded', 'false');
      input.setAttribute('aria-controls', 'cmdk-listbox');
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('autocapitalize', 'off');
      input.setAttribute('spellcheck', 'false');
      closeBtn = el('button', 'cmdk-close', '×');
      closeBtn.type = 'button';
      closeBtn.setAttribute('aria-label', 'Close command palette');
      head.appendChild(sr); head.appendChild(input); head.appendChild(closeBtn);

      list = el('ul', 'cmdk-list');
      list.id = 'cmdk-listbox';
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', 'Commands');

      nomatch = el('div', 'cmdk-nomatch');
      nomatch.hidden = true;

      status = el('div', 'cmdk-sr');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');

      var foot = el('div', 'cmdk-foot');
      foot.appendChild(el('span', null, '↑↓ move'));
      foot.appendChild(el('span', null, 'Enter open'));
      foot.appendChild(el('span', null, 'Esc close'));
      foot.appendChild(el('span', null,
        'Hatch window 1–3 Jan 2027 · Dusk & Kestrel'));

      panel.appendChild(head);
      panel.appendChild(list);
      panel.appendChild(nomatch);
      panel.appendChild(foot);
      panel.appendChild(status);
      overlay.appendChild(panel);
      doc.body.appendChild(overlay);

      input.addEventListener('input', function () { render(input.value); });
      input.addEventListener('keydown', onPanelKeydown);
      panel.addEventListener('keydown', onPanelKeydown);
      closeBtn.addEventListener('click', function () { close(); });
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) close();
      });
      /* Keep edge-swipe drawer gestures out of the open palette. */
      overlay.addEventListener('touchstart', function (e) {
        e.stopPropagation();
      }, { passive: true });
      return true;
    } catch (e) { return false; }
  }

  function render(query) {
    results = searchEntries(query, entries);
    activeIdx = results.length ? 0 : -1;
    list.innerHTML = '';
    var lastSection = null;
    var showSections = !norm(query);
    results.forEach(function (entry, i) {
      if (showSections && entry.section !== lastSection) {
        lastSection = entry.section;
        var sec = el('li', 'cmdk-sec', entry.section);
        sec.setAttribute('role', 'presentation');
        sec.setAttribute('aria-hidden', 'true');
        list.appendChild(sec);
      }
      var opt = el('li', 'cmdk-opt' + (entry.pinned ? ' cmdk-pinned' : ''));
      opt.id = 'cmdk-opt-' + i;
      opt.setAttribute('role', 'option');
      opt.setAttribute('aria-selected', i === activeIdx ? 'true' : 'false');
      opt.dataset.cmdkKey = entry.key;
      opt.appendChild(el('span', 'cmdk-opt-label', entry.label));
      var hintText = showSections ? entry.hint
        : (entry.section + (entry.hint ? ' · ' + entry.hint : ''));
      if (hintText) opt.appendChild(el('span', 'cmdk-opt-hint', hintText));
      opt.addEventListener('click', function () { activateAt(i); });
      opt.addEventListener('mousemove', function () { setActive(i, false); });
      list.appendChild(opt);
    });
    if (!results.length) {
      nomatch.innerHTML = '';
      nomatch.appendChild(doc.createTextNode(
        'No matches for “' + String(query || '') +
        '”. Try “hatch”, “observations”, “radar” or a tool name. '));
      var clear = el('button', null, 'Clear search');
      clear.type = 'button';
      clear.addEventListener('click', function () {
        input.value = ''; render(''); input.focus();
      });
      nomatch.appendChild(clear);
      nomatch.hidden = false;
    } else {
      nomatch.hidden = true;
    }
    syncActiveDescendant();
    try {
      status.textContent = results.length
        ? results.length + (results.length === 1 ? ' command' : ' commands') +
          ' available'
        : 'No matches';
    } catch (e) {}
  }

  function syncActiveDescendant() {
    try {
      if (activeIdx >= 0 && results[activeIdx]) {
        input.setAttribute('aria-activedescendant', 'cmdk-opt-' + activeIdx);
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    } catch (e) {}
  }
  function setActive(i, scroll) {
    if (!results.length) return;
    activeIdx = ((i % results.length) + results.length) % results.length;
    var opts = $$('.cmdk-opt', list);
    opts.forEach(function (opt, j) {
      opt.setAttribute('aria-selected', j === activeIdx ? 'true' : 'false');
    });
    syncActiveDescendant();
    if (scroll && opts[activeIdx]) {
      try { opts[activeIdx].scrollIntoView({ block: 'nearest' }); }
      catch (e) {}
    }
  }

  function activateAt(i) {
    var entry = results[i];
    if (!entry) return false;
    close();
    try { return !!entry.activate(); } catch (e) { return false; }
  }

  function onPanelKeydown(e) {
    if (!isOpen) return;
    var key = e.key;
    if (key === 'Escape') {
      e.preventDefault(); e.stopPropagation(); close();
    } else if (key === 'ArrowDown') {
      e.preventDefault(); e.stopPropagation(); setActive(activeIdx + 1, true);
    } else if (key === 'ArrowUp') {
      e.preventDefault(); e.stopPropagation(); setActive(activeIdx - 1, true);
    } else if (key === 'Home' && e.target === input && !input.value) {
      e.preventDefault(); setActive(0, true);
    } else if (key === 'End' && e.target === input && !input.value) {
      e.preventDefault(); setActive(results.length - 1, true);
    } else if (key === 'Enter' && e.target === input) {
      e.preventDefault(); e.stopPropagation();
      if (activeIdx >= 0) activateAt(activeIdx);
    } else if (key === 'Tab') {
      /* Focus trap: cycle within the panel's focusable controls. */
      var focusables = [input, closeBtn];
      var clear = nomatch && !nomatch.hidden ? $('button', nomatch) : null;
      if (clear) focusables.push(clear);
      var idx = focusables.indexOf(doc.activeElement);
      e.preventDefault(); e.stopPropagation();
      var next = e.shiftKey
        ? focusables[(idx <= 0 ? focusables.length : idx) - 1]
        : focusables[(idx + 1) % focusables.length];
      try { next.focus(); } catch (err) {}
    }
  }

  function open() {
    if (isOpen) return true;
    if (!buildUI()) return false;
    try {
      returnFocusTo = doc.activeElement && doc.activeElement !== doc.body
        ? doc.activeElement : triggerBtn;
      entries = buildEntries();
      /* Never two palettes at once: hide the superseded v15.1 one. */
      try {
        var legacy = doc.getElementById('cmdPal151');
        if (legacy) legacy.hidden = true;
      } catch (e) {}
      overlay.hidden = false;
      isOpen = true;
      doc.documentElement.classList.add('cmdk-open');
      input.value = '';
      input.setAttribute('aria-expanded', 'true');
      render('');
      input.focus();
      try { input.select(); } catch (e) {}
      /* Re-assert focus shortly after opening, in case a late app
         handler (e.g. the superseded palette) moved it. */
      setTimeout(function () {
        try {
          if (isOpen && doc.activeElement !== input) input.focus();
        } catch (e) {}
      }, 40);
      return true;
    } catch (e) { return false; }
  }
  function close() {
    if (!isOpen) return false;
    isOpen = false;
    try {
      overlay.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      doc.documentElement.classList.remove('cmdk-open');
      var target = returnFocusTo;
      returnFocusTo = null;
      if (target && target.isConnected && target.focus) target.focus();
      else if (triggerBtn && triggerBtn.isConnected) triggerBtn.focus();
    } catch (e) {}
    return true;
  }
  function toggle() { return isOpen ? close() : open(); }

  /* ---------- trigger button (never in Horizon XR) ---------- */
  function buildButton() {
    if (APP === 'vr' || triggerBtn) return;
    try {
      if (!doc.body) return;
      var isMac = /Mac|iPhone|iPad/i.test(
        (win.navigator && (win.navigator.platform || win.navigator.userAgent)) || '');
      triggerBtn = el('button', 'cmdk-btn');
      triggerBtn.type = 'button';
      triggerBtn.id = 'cmdk-trigger';
      triggerBtn.setAttribute('aria-haspopup', 'dialog');
      triggerBtn.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
      triggerBtn.setAttribute('aria-label',
        'Open command palette — search tools and pages (Ctrl+K)');
      triggerBtn.appendChild(el('span', null, 'Search'));
      triggerBtn.appendChild(el('span', 'cmdk-kbd', isMac ? '⌘K' : 'Ctrl K'));
      triggerBtn.addEventListener('click', function () { open(); });
      doc.body.appendChild(triggerBtn);
    } catch (e) {}
  }

  function onGlobalKeydown(e) {
    try {
      var key = String(e.key || '').toLowerCase();
      if (key === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey) {
        /* Capture phase + stop: supersede the v15.1 palette and the
           OrnOps search shortcut bound to the same keys. */
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        toggle();
      } else if (key === 'escape' && isOpen) {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        close();
      }
    } catch (err) {}
  }

  function init() {
    try {
      doc.documentElement.setAttribute('data-cmdk-app', APP);
      doc.addEventListener('keydown', onGlobalKeydown, true);
      /* Existing in-app palette buttons open this palette instead. */
      doc.addEventListener('click', function (e) {
        try {
          var t = e.target && e.target.closest
            ? e.target.closest('[data-open-cmdpal]') : null;
          if (t) {
            e.preventDefault();
            e.stopPropagation();
            open();
          }
        } catch (err) {}
      }, true);
      try {
        win.openCmdPal151 = open;
        win.closeCmdPal151 = close;
      } catch (e) {}
      buildButton();
      if (APP !== 'vr' && !triggerBtn) {
        var tries = 0;
        var iv = setInterval(function () {
          tries++;
          buildButton();
          if (triggerBtn || tries > 20) clearInterval(iv);
        }, 300);
      }
    } catch (e) {}
  }

  win.SuiteCommandPalette = {
    version: VERSION,
    app: APP,
    quiet: APP === 'vr',
    open: open,
    close: close,
    toggle: toggle,
    isOpen: function () { return isOpen; },
    entries: function () {
      return buildEntries().map(function (e) {
        return { key: e.key, label: e.label, section: e.section,
                 hint: e.hint || '' };
      });
    },
    search: function (q) {
      return searchEntries(q, buildEntries()).map(function (e) {
        return { key: e.key, label: e.label, section: e.section };
      });
    },
    results: function () {
      return results.map(function (e) {
        return { key: e.key, label: e.label, section: e.section };
      });
    },
    activeIndex: function () { return activeIdx; }
  };

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else init();
})();
