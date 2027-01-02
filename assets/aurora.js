/* OrnOps x WeatherOps v17.2.8.1 — Project Aurora (additive, guarded)
   Shared design-system layer: design tokens + aurora gradient identity +
   consistent card/button/chip styling hooks (assets/aurora.css), wired
   into launcher / OrnOps / WeatherOps / Horizon XR.

   Each effect is individually configurable and persisted in one key,
   suitehub_aurora_v1 (JSON): {enabled, gradient, cards, dots}, all
   default on. Tester Lab exposes the four toggles; window.SuiteAurora
   is the programmatic surface. Turning Aurora off removes every class
   and the glow layer, returning the exact pre-Aurora look.

   Deliberately NOT reimplemented here: the cursor aura (suitehub_aura_v1,
   Off/Soft/Strong), the atmosphere canvas (suitehub_atmos_fx_v1) and the
   floating ambient dots (suitehub_ambient_particles_v1) are the existing
   effects, duplicated nowhere and changed in no way. Aurora's dots
   toggle only adds/removes a hide class over those existing canvases.

   Eco mode (suitehub_eco_v1) and prefers-reduced-motion still the
   gradient and remove the glow; the static identity remains. Horizon XR
   gets the quiet variant: tokens, ribbon and gradient heading only —
   no glow layer and no panel over the scene. Every lookup is guarded;
   a failure here degrades Aurora only, never the app. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteAurora) return;

  var VERSION = '17.2.8.1';
  var KEY = 'suitehub_aurora_v1';
  var ECO_KEY = 'suitehub_eco_v1';
  var DEFAULTS = { enabled: true, gradient: true, cards: true, dots: true };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  function pageKind() {
    var p = '';
    try { p = location.pathname || ''; } catch (e) {}
    if (/\/ornops(\/|$)/i.test(p)) return 'ornops';
    if (/\/weatherops(\/|$)/i.test(p)) return 'weatherops';
    if (/\/vr(\/|$)/i.test(p)) return 'vr';
    return 'launcher';
  }
  function reducedMotion() {
    try {
      return !!(window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }
  function ecoOn() {
    var v = lsGet(ECO_KEY);
    if (v === '1' || v === 'true') return true;
    try {
      var de = document.documentElement;
      return !!(de && (de.classList.contains('eco-mode-162') ||
        de.classList.contains('eco-mode') || de.getAttribute('data-eco') === '1'));
    } catch (e) { return false; }
  }

  function config() {
    var out = { enabled: true, gradient: true, cards: true, dots: true };
    try {
      var raw = lsGet(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          ['enabled', 'gradient', 'cards', 'dots'].forEach(function (k) {
            if (typeof parsed[k] === 'boolean') out[k] = parsed[k];
          });
        }
      }
    } catch (e) {}
    return out;
  }
  function save(cfg) { lsSet(KEY, JSON.stringify(cfg)); }

  var glowEl = null;
  function ensureGlow(on) {
    try {
      if (!on) {
        if (glowEl && glowEl.parentNode) glowEl.parentNode.removeChild(glowEl);
        glowEl = null;
        return;
      }
      if (glowEl && glowEl.parentNode) return;
      if (!document.body) return;
      glowEl = document.createElement('div');
      glowEl.className = 'aurora-glow';
      glowEl.setAttribute('aria-hidden', 'true');
      glowEl.innerHTML = '<i></i><i></i><i></i>';
      document.body.insertBefore(glowEl, document.body.firstChild);
    } catch (e) {}
  }

  function apply() {
    var cfg = config();
    var kind = pageKind();
    var eco = ecoOn();
    try {
      var de = document.documentElement;
      de.classList.toggle('aurora-on', !!cfg.enabled);
      de.classList.toggle('aurora-gradient', !!(cfg.enabled && cfg.gradient));
      de.classList.toggle('aurora-cards', !!(cfg.enabled && cfg.cards));
      de.classList.toggle('aurora-dots-off', !!(cfg.enabled && !cfg.dots));
      de.classList.toggle('aurora-vr', kind === 'vr');
      de.classList.toggle('aurora-eco', eco);
      de.setAttribute('data-aurora', cfg.enabled ? VERSION : 'off');
    } catch (e) {}
    /* Glow: identity pages only, never in XR, never in eco/reduced-motion. */
    ensureGlow(!!(cfg.enabled && cfg.gradient && kind !== 'vr' && !eco && !reducedMotion()));
    return cfg;
  }

  function set(patch) {
    var cfg = config();
    if (patch && typeof patch === 'object') {
      ['enabled', 'gradient', 'cards', 'dots'].forEach(function (k) {
        if (typeof patch[k] === 'boolean') cfg[k] = patch[k];
      });
    }
    save(cfg);
    apply();
    try {
      window.dispatchEvent(new CustomEvent('suitehub:aurora', { detail: { config: config() } }));
    } catch (e) {}
    return config();
  }
  function setEffect(name, on) {
    if (['enabled', 'gradient', 'cards', 'dots'].indexOf(name) === -1) return config();
    var patch = {};
    patch[name] = !!on;
    return set(patch);
  }
  function reset() {
    save({ enabled: true, gradient: true, cards: true, dots: true });
    apply();
    return config();
  }
  function state() {
    return {
      version: VERSION,
      page: pageKind(),
      config: config(),
      eco: ecoOn(),
      reducedMotion: reducedMotion(),
      glow: !!(glowEl && glowEl.parentNode),
      defaults: { enabled: DEFAULTS.enabled, gradient: DEFAULTS.gradient, cards: DEFAULTS.cards, dots: DEFAULTS.dots }
    };
  }

  /* React to eco flips and cross-tab Aurora changes without a reload. */
  try {
    window.addEventListener('suitehub:eco', function () { apply(); });
    window.addEventListener('storage', function (e) {
      if (e && (e.key === KEY || e.key === ECO_KEY)) apply();
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq && mq.addEventListener) mq.addEventListener('change', function () { apply(); });
    }
  } catch (e) {}

  window.SuiteAurora = {
    version: VERSION,
    config: config,
    set: set,
    setEffect: setEffect,
    reset: reset,
    apply: apply,
    state: state
  };

  try {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', apply);
    }
    apply();
  } catch (e) {}
})();
