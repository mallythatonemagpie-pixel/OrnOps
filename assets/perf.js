/* OrnOps x WeatherOps v17.2.6.1 — Performance layer (additive, guarded)
   Shared helpers for the v28 performance pass: eco / reduced-motion /
   hidden-tab checks, particle caps, debounce/throttle, identical-write
   storage dedupe, and pausing CSS animations while the tab is hidden.
   No data is changed: dedupe only skips a write whose value is already
   stored byte-for-byte, and nothing here touches observation records. */
(function () {
  'use strict';
  if (window.SuitePerf) return;

  var ECO_KEY = 'suitehub_eco_v1';
  var stats = { writes: 0, dedupedWrites: 0, hiddenPauses: 0 };

  function ecoOn() {
    try {
      var v = localStorage.getItem(ECO_KEY);
      if (v === '1' || v === 'true') return true;
    } catch (e) {}
    try {
      var de = document.documentElement;
      return !!(de && (de.classList.contains('eco-mode-162') ||
        de.classList.contains('eco-mode') || de.getAttribute('data-eco') === '1'));
    } catch (e) { return false; }
  }
  function reducedMotion() {
    try {
      return !!(window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }
  function hidden() {
    try { return document.hidden === true || document.visibilityState === 'hidden'; }
    catch (e) { return false; }
  }
  /* Particle budget: eco / reduced-motion stops decorative particles,
     small screens get a capped count, desktop counts are unchanged. */
  function particleCap(base) {
    var n = Math.max(0, Math.floor(Number(base) || 0));
    if (!n || ecoOn() || reducedMotion()) return 0;
    var w = 0;
    try { w = window.innerWidth || 0; } catch (e) {}
    if (w && w < 600) return Math.min(n, Math.max(10, Math.ceil(n * 0.55)));
    return n;
  }
  function debounce(fn, ms) {
    var t = 0, lastArgs = null, lastThis = null;
    function wrapped() {
      lastArgs = arguments; lastThis = this;
      if (t) clearTimeout(t);
      t = setTimeout(function () { t = 0; fn.apply(lastThis, lastArgs); }, ms);
    }
    wrapped.flush = function () {
      if (!t) return;
      clearTimeout(t); t = 0; fn.apply(lastThis, lastArgs);
    };
    wrapped.cancel = function () { if (t) clearTimeout(t); t = 0; };
    return wrapped;
  }
  /* Leading + trailing throttle: first call runs now, bursts collapse
     into one trailing call with the latest arguments. */
  function throttle(fn, ms) {
    var last = 0, t = 0, lastArgs = null, lastThis = null;
    function run() { last = Date.now(); fn.apply(lastThis, lastArgs); }
    function wrapped() {
      lastArgs = arguments; lastThis = this;
      var wait = ms - (Date.now() - last);
      if (wait <= 0) { if (t) { clearTimeout(t); t = 0; } run(); }
      else if (!t) t = setTimeout(function () { t = 0; run(); }, wait);
    }
    wrapped.flush = function () {
      if (!t) return;
      clearTimeout(t); t = 0; run();
    };
    wrapped.cancel = function () { if (t) clearTimeout(t); t = 0; };
    return wrapped;
  }

  /* Identical-write dedupe. Several layers re-save the same preference
     value on init, sync and slider input; writing the bytes that are
     already stored is pure storage churn. Only an exact key+value match
     is skipped, so stored data and read-after-write behaviour are
     unchanged. Guarded: any failure leaves storage untouched. */
  try {
    var proto = window.Storage && window.Storage.prototype;
    if (proto && typeof proto.setItem === 'function' && !proto.__perf28Dedupe) {
      var origSet = proto.setItem;
      proto.setItem = function (key, value) {
        try {
          var v = String(value);
          if (this.getItem(key) === v) { stats.dedupedWrites += 1; return; }
          stats.writes += 1;
          return origSet.call(this, key, v);
        } catch (e) {
          return origSet.call(this, key, value);
        }
      };
      proto.__perf28Dedupe = true;
    }
  } catch (e) {}

  /* Pause CSS animations while hidden (they resume on return); the
     class also gives other layers a cheap hidden check. */
  function applyHiddenClass() {
    try {
      var on = hidden();
      document.documentElement.classList.toggle('perf28-hidden', on);
      if (on) stats.hiddenPauses += 1;
    } catch (e) {}
  }
  try {
    if (!document.getElementById('perf28-css')) {
      var st = document.createElement('style');
      st.id = 'perf28-css';
      st.textContent =
        'html.perf28-hidden *,html.perf28-hidden *::before,html.perf28-hidden *::after' +
        '{animation-play-state:paused!important}' +
        /* Eco: decorative layers are hidden as well as stopped, so a
           frozen last frame never lingers after an in-page eco toggle. */
        'html.eco-mode-162 #ambient1609,html.eco-mode-162 #atmosFx1514,' +
        'html.eco-mode-162 .aura-v3-orb-1512,html.eco-mode-162 canvas.ambient-dots' +
        '{display:none!important}';
      (document.head || document.documentElement).appendChild(st);
    }
    document.addEventListener('visibilitychange', applyHiddenClass);
    applyHiddenClass();
    /* In-page eco toggles only flip a class (no storage event in the same
       tab); broadcast it so particle/aura layers stop and resume. */
    try {
      var lastEcoClass = document.documentElement.classList.contains('eco-mode-162');
      new MutationObserver(function () {
        var now = document.documentElement.classList.contains('eco-mode-162');
        if (now === lastEcoClass) return;
        lastEcoClass = now;
        try {
          window.dispatchEvent(new CustomEvent('suitehub:eco', { detail: { eco: now } }));
        } catch (e) {}
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  } catch (e) {}

  function state() {
    return {
      version: '17.2.6.1',
      eco: ecoOn(),
      reducedMotion: reducedMotion(),
      hidden: hidden(),
      writes: stats.writes,
      dedupedWrites: stats.dedupedWrites,
      hiddenPauses: stats.hiddenPauses
    };
  }

  window.SuitePerf = {
    version: '17.2.6.1',
    ecoOn: ecoOn,
    reducedMotion: reducedMotion,
    hidden: hidden,
    particleCap: particleCap,
    debounce: debounce,
    throttle: throttle,
    state: state
  };
})();
