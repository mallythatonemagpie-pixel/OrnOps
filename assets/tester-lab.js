/* OrnOps x WeatherOps v17.2.8.0 — Tester Lab 2.0 (additive, guarded)
   Experimental feature controls, read-only diagnostics and separate TEST
   records, built on the existing Tester Lab (assets/tester-env.js) and the
   v17.0.0.27 data-assurance separation rules. Every toggle drives a real
   behaviour through its suitehub_* key (Tester Mode keeps its legacy
   tester_* key) and its engine where one is loaded; the four Project
   Aurora toggles (v17.1.4.0) drive assets/aurora.js via suitehub_aurora_v1.

   TEST records are flagged three ways (tester:true, origin:"tester" and a
   "tester:" ID prefix) so the data-assurance validator counts them
   separately from genuine Dusk & Kestrel observations and the genuine-only
   export excludes them. They are obviously labelled TEST and are never
   presented as observations. On the OrnOps page they are added/removed
   through the app's own session + save path (window.OrnOpsTesterLab29);
   elsewhere the stored notebook is edited directly, only when it parses
   as a valid v11 notebook — a corrupt notebook is never overwritten.

   Diagnostics are read-only (except clearing the error log): suite and
   per-app release versions, service-worker/cache state, localStorage
   usage by key group, storage quota estimate, recent captured errors and
   device/viewport/eco/reduced-motion status. Every lookup is guarded; a
   failure here degrades Tester Lab 2.0 only, never the app. Horizon XR
   gets no panel over the scene — only a small diagnostics link. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteTesterLab) return;

  var VERSION = '17.2.8.0';
  var NOTEBOOK_KEY = 'ornops-v11-notebook';
  var ERR_KEY = 'suitehub_errlog29_v1';
  var ERR_CAP = 30;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function reducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }
  function pageKind() {
    var p = '';
    try { p = location.pathname || ''; } catch (e) {}
    if (/\/ornops(\/|$)/i.test(p)) return 'ornops';
    if (/\/weatherops(\/|$)/i.test(p)) return 'weatherops';
    if (/\/vr(\/|$)/i.test(p)) return 'vr';
    return 'launcher';
  }
  function basePrefix() { return pageKind() === 'launcher' ? './' : '../'; }
  function status(msg) {
    var el = document.getElementById('tl29Status');
    if (el) el.textContent = msg;
    try {
      if (typeof window.toast === 'function') window.toast(msg);
      else if (typeof window.showSuiteToast === 'function') window.showSuiteToast(msg);
    } catch (e) {}
  }

  /* ---------- Error log (ring buffer, capped) ----------
     A tiny inline snippet in each page head installs the same capture
     before app scripts run; this adopts it, or installs it if absent. */
  function errStore() {
    if (window.__suiteErr29 && Array.isArray(window.__suiteErr29.list)) return window.__suiteErr29;
    var list = [];
    try {
      var raw = sessionStorage.getItem(ERR_KEY);
      if (raw) { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) list = parsed.slice(-ERR_CAP); }
    } catch (e) {}
    var store = { list: list, cap: ERR_CAP, key: ERR_KEY };
    store.push = function (entry) {
      try {
        store.list.push(entry);
        while (store.list.length > ERR_CAP) store.list.shift();
        try { sessionStorage.setItem(ERR_KEY, JSON.stringify(store.list)); } catch (e) {}
        renderErrorLog();
      } catch (e) {}
    };
    window.__suiteErr29 = store;
    try {
      window.addEventListener('error', function (e) {
        var msg = (e && e.message) || (e && e.target && (e.target.src || e.target.href)) || 'Unknown error';
        store.push({ t: new Date().toISOString(), kind: (e && e.target && e.target !== window) ? 'resource' : 'error',
          msg: String(msg).slice(0, 300),
          src: e && e.filename ? String(e.filename).slice(0, 200) + ':' + (e.lineno || 0) : '' });
      }, true);
      window.addEventListener('unhandledrejection', function (e) {
        var r = e && e.reason;
        store.push({ t: new Date().toISOString(), kind: 'rejection',
          msg: String((r && r.message) || r || 'Unhandled rejection').slice(0, 300), src: '' });
      });
    } catch (e) {}
    return store;
  }
  function errorLogText() {
    var list = errStore().list;
    if (!list.length) return 'No errors captured this session.';
    return list.map(function (e) {
      return e.t + ' [' + e.kind + '] ' + e.msg + (e.src ? ' (' + e.src + ')' : '');
    }).join('\n');
  }
  function renderErrorLog() {
    var el = document.getElementById('tl29ErrLog');
    if (el) el.textContent = errorLogText();
  }
  function clearErrorLog() {
    var store = errStore();
    store.list.length = 0;
    try { sessionStorage.removeItem(ERR_KEY); } catch (e) {}
    renderErrorLog();
    status('Error log cleared.');
  }
  function copyErrorLog() {
    var text = errorLogText();
    function done(ok) { status(ok ? 'Error log copied.' : 'Clipboard unavailable — select the log text to copy it manually.'); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        return;
      }
    } catch (e) {}
    done(false);
  }

  /* ---------- Experimental / optional feature toggles ----------
     Each entry drives an existing behaviour. `def` is the shipped default
     (a function when the default follows the device, e.g. eco). */
  function testerEnv() { return window.SuiteTesterEnv || null; }
  function ecoGet() {
    var v = lsGet('suitehub_eco_v1');
    if (v === '1' || v === 'true') return true;
    if (v === '0' || v === 'false') return false;
    try { return document.documentElement.classList.contains('eco-mode-162') || reducedMotion(); }
    catch (e) { return reducedMotion(); }
  }
  function ecoSet(on) {
    on = !!on;
    try {
      if (window.EnvIntel162 && window.EnvIntel162.setEco) window.EnvIntel162.setEco(on);
      else {
        lsSet('suitehub_eco_v1', on ? '1' : '0');
        document.documentElement.classList.toggle('eco-mode-162', on);
        document.querySelectorAll('[data-eco-toggle]').forEach(function (b) {
          b.textContent = on ? 'Eco: ON' : 'Eco: OFF';
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
    } catch (e) { lsSet('suitehub_eco_v1', on ? '1' : '0'); }
    try { window.dispatchEvent(new CustomEvent('suitehub:eco', { detail: { eco: on } })); } catch (e) {}
    return on;
  }

  /* Project Aurora (v17.1.4.0): each effect individually configurable.
     Drives window.SuiteAurora when loaded; falls back to the shared
     suitehub_aurora_v1 JSON key so the choice still persists. */
  function auroraCfg() {
    try { if (window.SuiteAurora && window.SuiteAurora.config) return window.SuiteAurora.config(); } catch (e) {}
    var out = { enabled: true, gradient: true, cards: true, dots: true };
    try {
      var parsed = JSON.parse(lsGet('suitehub_aurora_v1') || 'null');
      if (parsed && typeof parsed === 'object') {
        ['enabled', 'gradient', 'cards', 'dots'].forEach(function (k) {
          if (typeof parsed[k] === 'boolean') out[k] = parsed[k];
        });
      }
    } catch (e) {}
    return out;
  }
  function auroraSet(name, on) {
    try {
      if (window.SuiteAurora && window.SuiteAurora.setEffect) { window.SuiteAurora.setEffect(name, !!on); return; }
    } catch (e) {}
    var cfg = auroraCfg();
    cfg[name] = !!on;
    lsSet('suitehub_aurora_v1', JSON.stringify(cfg));
  }

  var FEATURES = [
    { id: 'testerMode', name: 'Tester Mode', badge: 'Experimental', def: false,
      desc: 'Reveals Dusk &amp; Kestrel profile / quick-log tools using separate <code>tester_*</code> storage. Key <code>tester_mode_active_v17009</code> · default off.',
      get: function () { var t = testerEnv(); return t ? !!t.isActive() : lsGet('tester_mode_active_v17009') === '1'; },
      set: function (on) { var t = testerEnv(); if (t) t.setMode(!!on); else lsSet('tester_mode_active_v17009', on ? '1' : '0'); } },
    { id: 'blindWatch', name: '5 AM Blind-Watch', badge: 'Experimental', def: false,
      desc: 'Low-glare warm amber theme for dawn nest checks. Key <code>suitehub_blind_watch_v1</code> · default off.',
      get: function () { var t = testerEnv(); return t ? !!t.isBlindWatch() : lsGet('suitehub_blind_watch_v1') === '1'; },
      set: function (on) { var t = testerEnv(); if (t) t.setBlindWatch(!!on); else lsSet('suitehub_blind_watch_v1', on ? '1' : '0'); } },
    { id: 'forceVr', name: 'Show Horizon XR link', badge: 'Experimental', def: false,
      desc: 'Force the VR link visible on non-headset devices (otherwise headset auto-detect). Key <code>suitehub_force_vr_link_v1</code> · default off.',
      get: function () { var t = testerEnv(); return t ? !!t.forceVrLink() : lsGet('suitehub_force_vr_link_v1') === '1'; },
      set: function (on) { var t = testerEnv(); if (t) t.setForceVrLink(!!on); else lsSet('suitehub_force_vr_link_v1', on ? '1' : '0'); } },
    { id: 'eco', name: 'Eco mode', badge: 'Optional', def: function () { return reducedMotion(); },
      desc: 'Stops decorative particles/aura/atmosphere and pauses haptics to save battery. Key <code>suitehub_eco_v1</code> · default follows reduced-motion.',
      get: ecoGet, set: ecoSet },
    { id: 'perfSaver', name: 'Performance saver', badge: 'Optional', def: false,
      desc: 'Saver profile: atmosphere FX off, lower canvas resolution, OrnOps motion off. Key <code>suitehub_perf_v1</code> (<code>saver</code>/<code>standard</code>) · default standard.',
      get: function () { return ['saver', '1', 'true'].indexOf(lsGet('suitehub_perf_v1')) !== -1; },
      set: function (on) {
        lsSet('suitehub_perf_v1', on ? 'saver' : 'standard');
        try {
          document.documentElement.setAttribute('data-perf', on ? 'saver' : 'standard');
          var pb = document.getElementById('perfBtn');
          if (pb) pb.textContent = on ? 'iPad Saver' : 'Std';
          if (window.SuiteAtmosFX1514 && window.SuiteAtmosFX1514.sync) window.SuiteAtmosFX1514.sync();
        } catch (e) {}
      } },
    { id: 'atmosFx', name: 'Atmosphere FX', badge: 'Optional', def: true,
      desc: 'Ambient atmosphere canvas (dawn/day/golden/night particles). Eco, saver and reduced-motion still override it. Key <code>suitehub_atmos_fx_v1</code> · default on.',
      get: function () { return lsGet('suitehub_atmos_fx_v1') !== '0'; },
      set: function (on) {
        try {
          if (window.SuiteAtmosFX1514 && window.SuiteAtmosFX1514.setEnabled) { window.SuiteAtmosFX1514.setEnabled(!!on); return; }
        } catch (e) {}
        lsSet('suitehub_atmos_fx_v1', on ? '1' : '0');
      } },
    { id: 'cursorAura', name: 'Cursor aura glow', badge: 'Optional', def: true,
      desc: 'Soft cursor glow (desktop pointer only). Turning it back on restores Soft; Strong stays in the existing aura setting. Key <code>suitehub_aura_v1</code> · default soft/on.',
      get: function () { return lsGet('suitehub_aura_v1') !== 'off'; },
      set: function (on) {
        try {
          if (window.SuiteAuraV3 && window.SuiteAuraV3.setMode) { window.SuiteAuraV3.setMode(on ? 'soft' : 'off'); return; }
        } catch (e) {}
        lsSet('suitehub_aura_v1', on ? 'soft' : 'off');
      } },
    { id: 'cursorBehind', name: 'Cursor glow behind sidebar', badge: 'Experimental', def: true,
      desc: 'Keep the cursor glow under the sidebar instead of over it. Key <code>suitehub_cursor_behind_sidebar_v1</code> · default on.',
      get: function () { var t = testerEnv(); return t ? !!t.isBehindSidebar() : lsGet('suitehub_cursor_behind_sidebar_v1') !== '0'; },
      set: function (on) { var t = testerEnv(); if (t) t.setBehindSidebar(!!on); else lsSet('suitehub_cursor_behind_sidebar_v1', on ? '1' : '0'); } },
    { id: 'ambientParticles', name: 'Ambient particles', badge: 'Optional', def: true,
      desc: 'Floating ambient dots (Balanced). Turning it back on restores Balanced; Low/High stay in the existing density setting. Key <code>suitehub_ambient_particles_v1</code> · default balanced/on.',
      get: function () { return lsGet('suitehub_ambient_particles_v1') !== 'off'; },
      set: function (on) {
        try {
          if (window.Ambient1609 && window.Ambient1609.set) { window.Ambient1609.set(on ? 'balanced' : 'off'); return; }
        } catch (e) {}
        lsSet('suitehub_ambient_particles_v1', on ? 'balanced' : 'off');
      } },
    { id: 'hzCap60', name: '60 Hz display cap', badge: 'Experimental', def: false,
      desc: 'Cap smooth-display rendering at 60 Hz instead of Auto panel rate. Key <code>suitehub_hz_mode_v1</code> (<code>auto</code>/<code>60</code>/<code>eco</code>) · default auto/off.',
      get: function () { return lsGet('suitehub_hz_mode_v1') === '60'; },
      set: function (on) {
        try {
          if (window.SuiteRefresh && window.SuiteRefresh.setMode) { window.SuiteRefresh.setMode(on ? '60' : 'auto'); return; }
        } catch (e) {}
        lsSet('suitehub_hz_mode_v1', on ? '60' : 'auto');
      } },
    { id: 'sfxMute', name: 'Mute interface sounds', badge: 'Optional', def: false,
      desc: 'Shared suite-wide sound mute (volume and profile unchanged). Key <code>suitehub_sfx_mute_v1</code> · default off (sound audible).',
      get: function () {
        try { if (window.SuiteSFX && window.SuiteSFX.isMuted) return !!window.SuiteSFX.isMuted(); } catch (e) {}
        return lsGet('suitehub_sfx_mute_v1') === '1';
      },
      set: function (on) {
        try {
          if (window.SuiteSFX && window.SuiteSFX.setMuted) { window.SuiteSFX.setMuted(!!on); return; }
        } catch (e) {}
        lsSet('suitehub_sfx_mute_v1', on ? '1' : '0');
      } },
    { id: 'aurora', name: 'Project Aurora identity', badge: 'Optional', def: true,
      desc: 'Shared design system and aurora gradient identity across launcher, OrnOps, WeatherOps and Horizon XR (quiet in XR). Off returns the exact pre-Aurora look. Key <code>suitehub_aurora_v1</code> · default on.',
      get: function () { return !!auroraCfg().enabled; },
      set: function (on) { auroraSet('enabled', on); } },
    { id: 'auroraGradient', name: 'Aurora gradient & glow', badge: 'Optional', def: true,
      desc: 'Aurora ribbon, soft drifting glow and gradient wordmarks. Eco mode and reduced-motion still it automatically. Key <code>suitehub_aurora_v1</code> · default on.',
      get: function () { return !!auroraCfg().gradient; },
      set: function (on) { auroraSet('gradient', on); } },
    { id: 'auroraCards', name: 'Aurora card styling', badge: 'Optional', def: true,
      desc: 'Consistent card, button and chip borders, radius and shadows from the shared design tokens. Paint only — no layout changes. Key <code>suitehub_aurora_v1</code> · default on.',
      get: function () { return !!auroraCfg().cards; },
      set: function (on) { auroraSet('cards', on); } },
    { id: 'auroraDots', name: 'Aurora floating dots', badge: 'Optional', def: true,
      desc: 'Show the existing atmosphere / floating ambient dots under Aurora. The dots themselves and their density setting are unchanged; eco and reduced-motion still override. Key <code>suitehub_aurora_v1</code> · default on.',
      get: function () { return !!auroraCfg().dots; },
      set: function (on) { auroraSet('dots', on); } }
  ];

  function featureById(id) {
    for (var i = 0; i < FEATURES.length; i++) if (FEATURES[i].id === id) return FEATURES[i];
    return null;
  }
  function featureState() {
    var out = {};
    FEATURES.forEach(function (f) { try { out[f.id] = !!f.get(); } catch (e) { out[f.id] = false; } });
    return out;
  }
  function syncToggles() {
    document.querySelectorAll('[data-tl29-feature]').forEach(function (input) {
      var f = featureById(input.getAttribute('data-tl29-feature'));
      if (!f) return;
      try { input.checked = !!f.get(); } catch (e) {}
      var lbl = input.closest ? input.closest('.tl29-switch') : null;
      var state = lbl ? lbl.querySelector('[data-tl29-state]') : null;
      if (state) state.textContent = input.checked ? 'On' : 'Off';
    });
  }
  function setFeature(id, on) {
    var f = featureById(id);
    if (!f) return false;
    try { f.set(!!on); } catch (e) {}
    syncToggles();
    return !!f.get();
  }
  function resetDefaults() {
    FEATURES.forEach(function (f) {
      var d = typeof f.def === 'function' ? f.def() : f.def;
      try { f.set(!!d); } catch (e) {}
    });
    syncToggles();
    status('Tester Lab controls reset to defaults.');
    return featureState();
  }

  /* ---------- Separate TEST records ---------- */
  function isTesterRecord(r) {
    try {
      if (window.SuiteDataAssurance && window.SuiteDataAssurance.isTesterRecord) {
        return !!window.SuiteDataAssurance.isTesterRecord(r);
      }
    } catch (e) {}
    if (!r || typeof r !== 'object' || Array.isArray(r)) return false;
    if (r.tester === true || r.demo === true) return true;
    if (typeof r.origin === 'string' && /^(tester|demo|test)$/i.test(r.origin.trim())) return true;
    if (typeof r.id === 'string' && /^(tester|demo)[:\-]/i.test(r.id)) return true;
    return false;
  }
  function melbNow() {
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne', year: 'numeric',
        month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var hour = parts.hour === '24' ? '00' : parts.hour;
      return { date: parts.year + '-' + parts.month + '-' + parts.day, time: hour + ':' + parts.minute };
    } catch (e) {
      var d = new Date();
      return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
    }
  }
  function readNotebook() {
    var raw = lsGet(NOTEBOOK_KEY);
    if (raw === null || raw === '') return { ok: false, reason: 'missing', raw: raw, notebook: null };
    var nb = null;
    try { nb = JSON.parse(raw); } catch (e) { return { ok: false, reason: 'corrupt', raw: raw, notebook: null }; }
    var shapeOk = nb && typeof nb === 'object' && !Array.isArray(nb) && nb.version === 11 &&
      ['nests', 'records', 'seasons', 'starred', 'pins', 'cameras'].every(function (k) { return Array.isArray(nb[k]); }) &&
      nb.prefs && typeof nb.prefs === 'object';
    if (!shapeOk) return { ok: false, reason: 'corrupt', raw: raw, notebook: null };
    return { ok: true, reason: '', raw: raw, notebook: nb };
  }
  function recordCounts() {
    try {
      if (window.OrnOpsTesterLab29 && window.OrnOpsTesterLab29.counts) return window.OrnOpsTesterLab29.counts();
    } catch (e) {}
    var read = readNotebook();
    if (!read.ok) return { ok: false, reason: read.reason, total: 0, genuine: 0, tester: 0, testRecords: [] };
    var tests = read.notebook.records.filter(isTesterRecord);
    return { ok: true, reason: '', total: read.notebook.records.length,
      genuine: read.notebook.records.length - tests.length, tester: tests.length,
      testRecords: tests.map(function (r) { return { id: r.id, date: r.date, title: r.title }; }) };
  }
  function buildTestRecord(nb) {
    var nest = nb.nests.some(function (n) { return n && n.id === nb.nest; }) ? nb.nest
      : (nb.nests[0] && nb.nests[0].id);
    var season = null;
    nb.seasons.forEach(function (s) { if (s && s.id === nb.season) season = s; });
    if (!season) season = nb.seasons[0] || null;
    if (!nest || !season) return null;
    var now = melbNow();
    var date = now.date;
    if (typeof season.start === 'string' && date < season.start) date = season.start;
    if (typeof season.end === 'string' && date > season.end) date = season.end;
    var suffix = Date.now().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36);
    return {
      id: 'tester:' + suffix, nest: nest, season: season.id, date: date, time: now.time,
      title: 'TEST record — not an observation', actor: 'TEST', status: 'Unclear',
      confidence: 'TEST', source: 'Tester Lab 2.0 (TEST)', eggs: null, chicks: null,
      media: '', readonly: false, tester: true, origin: 'tester',
      note: 'TEST record created in Tester Lab 2.0 to verify tester/genuine separation. ' +
        'Not a real observation of Dusk or Kestrel. Safe to remove with "Delete all test records".'
    };
  }
  function addTestRecord() {
    try {
      if (window.OrnOpsTesterLab29 && window.OrnOpsTesterLab29.addTestRecord) {
        var viaApp = window.OrnOpsTesterLab29.addTestRecord(buildTestRecord);
        if (viaApp && viaApp.ok) status('TEST record added (' + viaApp.id + '). It is flagged tester and excluded from genuine-only exports.');
        else status('Could not add TEST record: ' + ((viaApp && viaApp.reason) || 'OrnOps session unavailable') + '.');
        refreshTestSection();
        return viaApp;
      }
    } catch (e) { status('Could not add TEST record: ' + e.message); return { ok: false, reason: String(e && e.message || e) }; }
    var read = readNotebook();
    if (!read.ok) {
      var why = read.reason === 'missing'
        ? 'no notebook in this browser yet — open OrnOps once first so the notebook exists'
        : 'the stored notebook is unreadable — use Data assurance recovery in OrnOps; nothing was overwritten';
      status('Could not add TEST record: ' + why + '.');
      return { ok: false, reason: read.reason };
    }
    var record = buildTestRecord(read.notebook);
    if (!record) { status('Could not add TEST record: notebook has no nest/season to attach it to.'); return { ok: false, reason: 'no-nest-season' }; }
    read.notebook.records.push(record);
    if (!lsSet(NOTEBOOK_KEY, JSON.stringify(read.notebook))) {
      status('Could not add TEST record: browser storage is unavailable or full.');
      return { ok: false, reason: 'storage' };
    }
    status('TEST record added (' + record.id + '). Flagged tester — excluded from genuine-only exports. Close other OrnOps tabs before saving there.');
    refreshTestSection();
    return { ok: true, id: record.id };
  }
  function deleteTestRecords() {
    try {
      if (window.OrnOpsTesterLab29 && window.OrnOpsTesterLab29.deleteTestRecords) {
        var viaApp = window.OrnOpsTesterLab29.deleteTestRecords();
        if (viaApp && viaApp.ok) status('Deleted ' + viaApp.removed + ' TEST record(s). Genuine records untouched.');
        else status('Could not delete TEST records: ' + ((viaApp && viaApp.reason) || 'OrnOps session unavailable') + '.');
        refreshTestSection();
        return viaApp;
      }
    } catch (e) { status('Could not delete TEST records: ' + e.message); return { ok: false, reason: String(e && e.message || e) }; }
    var read = readNotebook();
    if (!read.ok) {
      status('Could not delete TEST records: notebook ' + (read.reason === 'missing' ? 'not found in this browser' : 'is unreadable — nothing was overwritten') + '.');
      return { ok: false, reason: read.reason, removed: 0 };
    }
    var before = read.notebook.records.length;
    read.notebook.records = read.notebook.records.filter(function (r) { return !isTesterRecord(r); });
    var removed = before - read.notebook.records.length;
    if (removed && !lsSet(NOTEBOOK_KEY, JSON.stringify(read.notebook))) {
      status('Could not delete TEST records: browser storage is unavailable or full.');
      return { ok: false, reason: 'storage', removed: 0 };
    }
    status('Deleted ' + removed + ' TEST record(s). Genuine records untouched.');
    refreshTestSection();
    return { ok: true, removed: removed };
  }
  function refreshTestSection() {
    var host = document.getElementById('tl29TestBody');
    if (!host) return;
    var c = recordCounts();
    if (!c.ok) {
      host.innerHTML = '<p class="tl29-note">' + (c.reason === 'missing'
        ? 'No OrnOps notebook in this browser yet. Open OrnOps once (the Dusk &amp; Kestrel seed creates it), then TEST records can be added here.'
        : 'The stored notebook is unreadable, so TEST records cannot be managed here. Use Data assurance recovery in OrnOps — nothing here will overwrite it.') + '</p>';
      return;
    }
    var list = c.testRecords.slice(0, 10).map(function (r) {
      return '<li><strong>TEST</strong> ' + esc(r.id) + ' · ' + esc(r.date) + ' · ' + esc(r.title) + '</li>';
    }).join('');
    if (c.testRecords.length > 10) list += '<li>…and ' + (c.testRecords.length - 10) + ' more TEST record(s).</li>';
    host.innerHTML =
      '<p class="tl29-note">Notebook: <strong>' + c.genuine + ' genuine</strong> · <strong>' + c.tester +
      ' TEST</strong> · ' + c.total + ' total. TEST records carry <code>tester:true</code>, ' +
      '<code>origin:"tester"</code> and a <code>tester:</code> ID, so the Data assurance validator counts them ' +
      'separately and the genuine-only export excludes them. They are never counted as observations of Dusk or Kestrel.</p>' +
      (list ? '<ul class="tl29-testlist">' + list + '</ul>' : '<p class="tl29-note">No TEST records right now.</p>') +
      '<div class="tl29-btns">' +
      '<button type="button" class="tl29-btn" id="tl29AddTest">Add sample TEST record</button>' +
      '<button type="button" class="tl29-btn tl29-danger" id="tl29DelTest"' + (c.tester ? '' : ' disabled') + '>Delete all test records</button>' +
      '</div>';
    var add = document.getElementById('tl29AddTest');
    if (add) add.addEventListener('click', function () { addTestRecord(); });
    var del = document.getElementById('tl29DelTest');
    if (del) del.addEventListener('click', function () {
      var n = recordCounts().tester;
      if (!n) return;
      var ok = true;
      try { ok = window.confirm('Delete all ' + n + ' TEST record(s)? Genuine Dusk & Kestrel records are not touched.'); } catch (e) {}
      if (ok) deleteTestRecords();
    });
  }

  /* ---------- Diagnostics (read-only) ---------- */
  function fmtBytes(n) {
    if (!Number.isFinite(n) || n < 0) return 'unknown';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }
  function storageGroups() {
    var groups = { 'Notebook (ornops-v11-*)': 0, 'Suite settings (suitehub_*)': 0,
      'Tester (tester_*)': 0, 'WeatherOps (weatherops*/wo_*)': 0, 'OrnOps other (ornops*)': 0, 'Other': 0 };
    var counts = {}, total = 0, keys = 0;
    Object.keys(groups).forEach(function (g) { counts[g] = 0; });
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k) continue;
        var v = localStorage.getItem(k) || '';
        var bytes = (k.length + v.length) * 2; /* UTF-16 approximation */
        var g = k.indexOf('ornops-v11-') === 0 ? 'Notebook (ornops-v11-*)'
          : k.indexOf('suitehub_') === 0 ? 'Suite settings (suitehub_*)'
          : k.indexOf('tester_') === 0 ? 'Tester (tester_*)'
          : (k.indexOf('weatherops') === 0 || k.indexOf('wo_') === 0) ? 'WeatherOps (weatherops*/wo_*)'
          : k.indexOf('ornops') === 0 ? 'OrnOps other (ornops*)' : 'Other';
        groups[g] += bytes; counts[g] += 1; total += bytes; keys += 1;
      }
    } catch (e) {}
    return { groups: groups, counts: counts, total: total, keys: keys };
  }
  function fetchRelease(path) {
    return new Promise(function (resolve) {
      try {
        if (typeof fetch !== 'function') { resolve('unavailable'); return; }
        var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 3000) : 0;
        fetch(path, { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
          .then(function (r) { return r && r.ok ? r.json() : null; })
          .then(function (j) {
            if (timer) clearTimeout(timer);
            resolve(j && j.version ? String(j.version) + (j.app ? ' (' + j.app + ')' : '') : 'unavailable');
          })
          .catch(function () { if (timer) clearTimeout(timer); resolve('unavailable'); });
      } catch (e) { resolve('unavailable'); }
    });
  }
  function swDiagnostics() {
    return new Promise(function (resolve) {
      var out = { supported: false, controller: 'none', registrations: [], caches: [] };
      try {
        if (!('serviceWorker' in navigator)) { resolve(out); return; }
        out.supported = true;
        out.controller = navigator.serviceWorker.controller
          ? (navigator.serviceWorker.controller.scriptURL || 'active') : 'none (not controlled yet)';
        var regsP = navigator.serviceWorker.getRegistrations
          ? navigator.serviceWorker.getRegistrations() : Promise.resolve([]);
        var cachesP = (typeof caches !== 'undefined' && caches.keys) ? caches.keys() : Promise.resolve([]);
        Promise.all([regsP, cachesP]).then(function (pair) {
          out.registrations = (pair[0] || []).map(function (r) {
            function st(w) { return w ? w.state : '—'; }
            return { scope: r.scope, active: st(r.active), waiting: st(r.waiting), installing: st(r.installing) };
          });
          var names = pair[1] || [];
          return Promise.all(names.map(function (name) {
            return caches.open(name).then(function (cache) { return cache.keys(); })
              .then(function (reqs) {
                return Promise.all(reqs.slice(0, 60).map(function (req) {
                  return caches.match(req).then(function (res) {
                    return res ? res.clone().blob().then(function (b) { return b.size; }).catch(function () { return 0; }) : 0;
                  }).catch(function () { return 0; });
                })).then(function (sizes) {
                  return { name: name, entries: reqs.length,
                    bytes: sizes.reduce(function (a, b) { return a + b; }, 0),
                    sampled: reqs.length > 60 };
                });
              }).catch(function () { return { name: name, entries: -1, bytes: 0, sampled: false }; });
          }));
        }).then(function (cacheList) { out.caches = cacheList || []; resolve(out); })
          .catch(function () { resolve(out); });
      } catch (e) { resolve(out); }
    });
  }
  function collectDiagnostics() {
    var base = basePrefix();
    var estimateP = new Promise(function (resolve) {
      try {
        if (navigator.storage && navigator.storage.estimate) {
          navigator.storage.estimate().then(resolve).catch(function () { resolve(null); });
        } else resolve(null);
      } catch (e) { resolve(null); }
    });
    return Promise.all([
      fetchRelease(base + 'release.json'),
      fetchRelease(base + 'ornops/release.json'),
      fetchRelease(base + 'weatherops/release.json'),
      swDiagnostics(),
      estimateP
    ]).then(function (pair) {
      var storage = storageGroups();
      var counts = recordCounts();
      var diag = {
        version: VERSION,
        page: pageKind(),
        releases: { suite: pair[0], ornops: pair[1], weatherops: pair[2] },
        serviceWorker: pair[3],
        storage: storage,
        estimate: pair[4] ? { usage: pair[4].usage, quota: pair[4].quota } : null,
        records: counts,
        errors: errStore().list.length,
        device: {
          userAgent: (navigator.userAgent || 'unknown').slice(0, 220),
          platform: navigator.platform || 'unknown',
          language: navigator.language || 'unknown',
          online: typeof navigator.onLine === 'boolean' ? navigator.onLine : 'unknown',
          viewport: (window.innerWidth || 0) + '×' + (window.innerHeight || 0),
          devicePixelRatio: window.devicePixelRatio || 1,
          touchPoints: navigator.maxTouchPoints || 0,
          eco: ecoGet(),
          reducedMotion: reducedMotion(),
          colourScheme: (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light',
          visibility: document.visibilityState || 'unknown',
          refresh: null, perf: null
        },
        features: featureState()
      };
      try { if (window.SuiteRefresh && window.SuiteRefresh.state) diag.device.refresh = window.SuiteRefresh.state(); } catch (e) {}
      try { if (window.SuitePerf && window.SuitePerf.state) diag.device.perf = window.SuitePerf.state(); } catch (e) {}
      return diag;
    });
  }
  function diagRow(label, value) {
    return '<tr><th scope="row">' + esc(label) + '</th><td>' + value + '</td></tr>';
  }
  function renderDiagnostics() {
    var host = document.getElementById('tl29DiagBody');
    if (!host) return Promise.resolve(null);
    host.innerHTML = '<p class="tl29-note">Collecting diagnostics…</p>';
    return collectDiagnostics().then(function (d) {
      var sw = d.serviceWorker;
      var swText = !sw.supported ? 'Service workers not supported in this browser/context.'
        : 'Controller: ' + esc(sw.controller) + '<br>' +
          (sw.registrations.length
            ? sw.registrations.map(function (r) {
                return 'Scope ' + esc(r.scope) + ' — active ' + esc(r.active) +
                  ', waiting ' + esc(r.waiting) + ', installing ' + esc(r.installing);
              }).join('<br>')
            : 'No registrations yet (open an installed app / reload online).');
      var cacheText = sw.caches.length
        ? sw.caches.map(function (c) {
            return esc(c.name) + ' — ' + (c.entries < 0 ? 'unreadable' : c.entries + ' entries, ~' + fmtBytes(c.bytes) + (c.sampled ? ' (first 60 sampled)' : ''));
          }).join('<br>')
        : 'No Cache Storage entries readable.';
      var groupText = Object.keys(d.storage.groups).map(function (g) {
        return esc(g) + ': ' + fmtBytes(d.storage.groups[g]) + ' (' + d.storage.counts[g] + ' keys)';
      }).join('<br>');
      var estimateText = d.estimate
        ? 'usage ~' + fmtBytes(d.estimate.usage || 0) + ' of quota ~' + fmtBytes(d.estimate.quota || 0) +
          (d.estimate.quota ? ' (' + ((100 * (d.estimate.usage || 0)) / d.estimate.quota).toFixed(2) + '%)' : '')
        : 'navigator.storage.estimate unavailable.';
      var dev = d.device;
      host.innerHTML = '<table class="tl29-diag"><tbody>' +
        diagRow('Suite version', 'v' + esc(d.version) + ' · page: ' + esc(d.page)) +
        diagRow('release.json', 'Suite ' + esc(d.releases.suite) + '<br>OrnOps ' + esc(d.releases.ornops) +
          '<br>WeatherOps ' + esc(d.releases.weatherops)) +
        diagRow('Service worker', swText) +
        diagRow('Caches', cacheText) +
        diagRow('localStorage', 'Total ~' + fmtBytes(d.storage.total) + ' across ' + d.storage.keys +
          ' keys (UTF-16 estimate)<br>' + groupText) +
        diagRow('Storage quota', estimateText) +
        diagRow('Notebook records', d.records.ok
          ? d.records.genuine + ' genuine · ' + d.records.tester + ' TEST · ' + d.records.total + ' total'
          : 'Notebook ' + esc(d.records.reason || 'unavailable')) +
        diagRow('Device', esc(dev.platform) + ' · ' + esc(dev.language) + ' · online: ' + esc(dev.online) +
          '<br>' + esc(dev.userAgent)) +
        diagRow('Viewport', esc(dev.viewport) + ' CSS px · DPR ' + esc(dev.devicePixelRatio) +
          ' · touch points ' + esc(dev.touchPoints) + ' · ' + esc(dev.colourScheme) + ' scheme · ' + esc(dev.visibility)) +
        diagRow('Eco / motion', 'Eco ' + (dev.eco ? 'on' : 'off') + ' · reduced-motion ' +
          (dev.reducedMotion ? 'on' : 'off') +
          (dev.refresh ? '<br>Refresh: ' + esc(dev.refresh.label || dev.refresh.mode) : '') +
          (dev.perf ? '<br>SuitePerf v' + esc(dev.perf.version) + ': ' + dev.perf.writes + ' writes, ' +
            dev.perf.dedupedWrites + ' deduped, ' + dev.perf.hiddenPauses + ' hidden pauses' : '')) +
        diagRow('Captured errors', d.errors + ' in ring buffer (cap ' + ERR_CAP + ', this tab session)') +
        '</tbody></table>';
      renderErrorLog();
      return d;
    }).catch(function (e) {
      host.innerHTML = '<p class="tl29-note">Diagnostics unavailable: ' + esc(e && e.message || e) + '</p>';
      return null;
    });
  }

  /* ---------- Panel ---------- */
  function panelHTML() {
    var rows = FEATURES.map(function (f) {
      return '<div class="tl29-row"><div class="tl29-row-main">' +
        '<div class="tl29-row-name">' + esc(f.name) +
        ' <span class="tl29-badge' + (f.badge === 'Optional' ? ' tl29-opt' : '') + '">' + esc(f.badge) + '</span></div>' +
        '<div class="tl29-row-desc">' + f.desc + '</div></div>' +
        '<label class="tl29-switch"><input type="checkbox" data-tl29-feature="' + esc(f.id) +
        '" aria-label="' + esc(f.name) + ' (experimental)"><span data-tl29-state>Off</span></label></div>';
    }).join('');
    return '<details id="tl29Details"><summary>Tester Lab 2.0 — experimental controls, diagnostics &amp; TEST records ' +
      '<span class="tl29-badge">Experimental</span></summary>' +
      '<p class="tl29-note" style="margin-top:8px">v' + VERSION + ' · Every toggle below drives a real existing ' +
      'feature through its existing setting — nothing here is a placeholder. Experimental features are off by ' +
      'default unless noted. Dusk &amp; Kestrel genuine records are never changed by these controls.</p>' +
      '<div class="tl29-sec"><h3>Experimental feature controls</h3>' + rows +
      '<div class="tl29-btns"><button type="button" class="tl29-btn tl29-ghost" id="tl29Reset">Reset controls to defaults</button></div></div>' +
      '<div class="tl29-sec"><h3>Diagnostics (read-only)</h3><div id="tl29DiagBody">' +
      '<p class="tl29-note">Open the panel or press Refresh to collect diagnostics.</p></div>' +
      '<div class="tl29-btns"><button type="button" class="tl29-btn" id="tl29DiagRefresh">Refresh diagnostics</button>' +
      '<button type="button" class="tl29-btn tl29-ghost" id="tl29ErrCopy">Copy error log</button>' +
      '<button type="button" class="tl29-btn tl29-ghost" id="tl29ErrClear">Clear error log</button></div>' +
      '<div class="tl29-errlog" id="tl29ErrLog" aria-label="Recent captured errors"></div></div>' +
      '<div class="tl29-sec"><h3>Separate TEST records</h3><div id="tl29TestBody"></div></div>' +
      '<div class="tl29-status" id="tl29Status" role="status"></div></details>';
  }
  function bindPanel(panel) {
    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-tl29-feature')) {
        setFeature(t.getAttribute('data-tl29-feature'), !!t.checked);
      }
    });
    var details = panel.querySelector('#tl29Details');
    if (details) details.addEventListener('toggle', function () {
      if (details.open) { syncToggles(); refreshTestSection(); renderDiagnostics(); }
    });
    var reset = panel.querySelector('#tl29Reset');
    if (reset) reset.addEventListener('click', function () {
      var ok = true;
      try { ok = window.confirm('Reset all Tester Lab 2.0 controls to their defaults? Notebook records are not touched.'); } catch (e) {}
      if (ok) resetDefaults();
    });
    var refresh = panel.querySelector('#tl29DiagRefresh');
    if (refresh) refresh.addEventListener('click', function () { renderDiagnostics(); });
    var copy = panel.querySelector('#tl29ErrCopy');
    if (copy) copy.addEventListener('click', copyErrorLog);
    var clear = panel.querySelector('#tl29ErrClear');
    if (clear) clear.addEventListener('click', clearErrorLog);
  }
  function findAnchor() {
    if (pageKind() === 'vr') return null; /* no panel over the XR scene */
    return document.getElementById('wxopsSettingsCard')   /* OrnOps settings */
      || document.getElementById('sfxSystemCard')          /* WeatherOps settings */
      || document.getElementById('ornHaptics15256')        /* OrnOps haptics card */
      || document.getElementById('bentoQuickTile')         /* launcher quick jump */
      || null;
  }
  function mountPanel() {
    try {
      if (document.getElementById('testerLab29Panel')) { syncToggles(); return true; }
      var anchor = findAnchor();
      if (!anchor) return false;
      var panel = document.createElement('section');
      panel.id = 'testerLab29Panel';
      panel.className = 'tl29-panel';
      panel.setAttribute('aria-label', 'Tester Lab 2.0 experimental controls, diagnostics and test records');
      panel.innerHTML = panelHTML();
      anchor.appendChild(panel);
      bindPanel(panel);
      syncToggles();
      refreshTestSection();
      renderErrorLog();
      if (location.hash === '#tester-lab') openPanel();
      return true;
    } catch (e) { return false; }
  }
  function openPanel() {
    try {
      if (pageKind() === 'vr') { location.href = '../index.html#tester-lab'; return false; }
      if (!document.getElementById('testerLab29Panel')) {
        if (pageKind() === 'ornops' && location.hash !== '#settings') location.hash = '#settings';
        if (pageKind() === 'weatherops' && location.hash !== '#system') location.hash = '#system';
        armObserver();
        setTimeout(function () { if (mountPanel()) openPanel(); }, 450);
        return false;
      }
      var details = document.getElementById('tl29Details');
      if (details && !details.open) details.open = true;
      var panel = document.getElementById('testerLab29Panel');
      if (panel && panel.scrollIntoView) panel.scrollIntoView({ block: 'start' });
      syncToggles(); refreshTestSection(); renderDiagnostics();
      return true;
    } catch (e) { return false; }
  }
  function mountXrLink() {
    try {
      if (pageKind() !== 'vr' || document.getElementById('tl29XrLink')) return;
      var nav = document.querySelector('main nav');
      if (!nav) return;
      var a = document.createElement('a');
      a.id = 'tl29XrLink';
      a.href = '../index.html#tester-lab';
      a.textContent = 'Tester Lab diagnostics';
      nav.appendChild(a);
    } catch (e) {}
  }

  /* OrnOps/WeatherOps render settings anchors on route change: watch
     briefly after load and after each hash change, coalesced per frame,
     and stop as soon as the panel mounts (no perpetual observer). */
  var observer = null, observerTimer = 0;
  function armObserver() {
    try {
      if (pageKind() === 'vr' || document.getElementById('testerLab29Panel')) return;
      if (!window.MutationObserver || !document.body) return;
      if (observer) observer.disconnect();
      var queued = false;
      observer = new MutationObserver(function () {
        if (queued) return;
        queued = true;
        var run = function () {
          queued = false;
          if (mountPanel() && observer) { observer.disconnect(); observer = null; }
        };
        if (window.requestAnimationFrame) requestAnimationFrame(run);
        else setTimeout(run, 60);
      });
      observer.observe(document.body, { childList: true, subtree: true });
      clearTimeout(observerTimer);
      observerTimer = setTimeout(function () {
        if (observer) { observer.disconnect(); observer = null; }
      }, 8000);
    } catch (e) {}
  }

  function init() {
    errStore();
    window.addEventListener('suitehub:error29', renderErrorLog);
    mountXrLink();
    if (!mountPanel()) armObserver();
    window.addEventListener('hashchange', function () {
      if (location.hash === '#tester-lab') { openPanel(); return; }
      if (!document.getElementById('testerLab29Panel')) armObserver();
    });
    window.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      if (e.key.indexOf('suitehub_') === 0 || e.key === 'tester_mode_active_v17009') syncToggles();
      if (e.key === NOTEBOOK_KEY) refreshTestSection();
    });
  }

  window.SuiteTesterLab = {
    version: VERSION,
    features: FEATURES.map(function (f) { return { id: f.id, name: f.name, badge: f.badge }; }),
    featureState: featureState,
    setFeature: setFeature,
    resetDefaults: resetDefaults,
    collectDiagnostics: collectDiagnostics,
    renderDiagnostics: renderDiagnostics,
    errorLog: function () { return errStore().list.slice(); },
    errorLogText: errorLogText,
    clearErrorLog: clearErrorLog,
    recordCounts: recordCounts,
    addTestRecord: addTestRecord,
    deleteTestRecords: deleteTestRecords,
    isTesterRecord: isTesterRecord,
    mountPanel: mountPanel,
    openPanel: openPanel
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
