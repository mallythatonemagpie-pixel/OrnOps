/* OrnOps x WeatherOps v17.2.5.0 — Atmospheric effects (Phase 2 Aurora)
   One configurable ambient layer across launcher / OrnOps / WeatherOps:
   floating particles, soft aurora gradient drift, and a weather-reactive
   tint read from the existing cached Buninyong snapshot
   (localStorage wo_last_wx_v1516, written by WeatherOps; no new network,
   no new weather keys, graceful when absent or stale). Decoration only,
   clearly labelled as such in the panel — never presented as data.

   Intensity Off / Soft / Full persists in suitehub_atmo_fx_v1
   {intensity, weatherTint}. Defaults Soft. The existing cursor aura
   (suitehub_aura_v1), atmosphere canvas and floating dots are untouched
   and duplicated nowhere — this layer sits behind the UI (z-index 0,
   pointer-events none) and never steals taps or obscures data.

   Respects prefers-reduced-motion (still gradient, zero particles),
   eco mode (suitehub_eco_v1: still, zero particles), hidden tabs
   (animation paused), battery saver where the Battery API reports it
   (drops to still), and phone performance caps (particle count scaled
   by viewport area, hard caps, DPR capped at 1.5). Horizon XR is quiet:
   no layer, no pill, no panel. Every lookup is guarded; a failure here
   degrades this layer only, never the app. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteAtmosphericEffects) return;

  var VERSION = '17.2.5.0';
  var KEY = 'suitehub_atmo_fx_v1';
  var ECO_KEY = 'suitehub_eco_v1';
  var WX_KEY = 'wo_last_wx_v1516';
  var INTENSITIES = ['off', 'soft', 'full'];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function pageKind() {
    var p = '';
    try { p = location.pathname || ''; } catch (e) {}
    if (/\/ornops(\/|$)/i.test(p)) return 'ornops';
    if (/\/weatherops(\/|$)/i.test(p)) return 'weatherops';
    if (/\/vr(\/|$)/i.test(p)) return 'vr';
    if (/\/roadmap(\/|$)/i.test(p)) return 'roadmap';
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
    var out = { intensity: 'soft', weatherTint: true };
    try {
      var raw = lsGet(KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && INTENSITIES.indexOf(p.intensity) >= 0) out.intensity = p.intensity;
        if (p && typeof p.weatherTint === 'boolean') out.weatherTint = p.weatherTint;
      }
    } catch (e) {}
    return out;
  }
  function saveConfig(cfg) { lsSet(KEY, JSON.stringify(cfg)); }

  /* Weather tint from the cached snapshot only. Pure + testable. */
  function tintFor(wx, nowMs) {
    var base = { id: 'aurora', label: 'Aurora (default)',
      c1: 'rgba(52,211,153,.20)', c2: 'rgba(56,189,248,.16)', c3: 'rgba(167,139,250,.14)',
      drift: 1, fresh: false };
    if (!wx || typeof wx !== 'object') return base;
    var t = Date.parse(wx.updatedAt || '');
    if (!isFinite(t) || (nowMs || Date.now()) - t > 3600000) return base;
    base.fresh = true;
    var temp = (typeof wx.temp === 'number') ? wx.temp : null;
    var wind = (typeof wx.gust === 'number') ? wx.gust
      : ((typeof wx.wind === 'number') ? wx.wind : null);
    var hum = (typeof wx.humidity === 'number') ? wx.humidity : null;
    if (temp !== null && temp >= 30) {
      base.id = 'heat'; base.label = 'Warm tint (hot in Buninyong, cached)';
      base.c1 = 'rgba(251,191,36,.22)'; base.c2 = 'rgba(249,115,22,.16)';
      base.c3 = 'rgba(52,211,153,.12)';
    } else if (temp !== null && temp <= 8) {
      base.id = 'cold'; base.label = 'Cool tint (cold in Buninyong, cached)';
      base.c1 = 'rgba(125,211,252,.20)'; base.c2 = 'rgba(96,165,250,.16)';
      base.c3 = 'rgba(167,139,250,.14)';
    } else if (hum !== null && hum >= 85) {
      base.id = 'mist'; base.label = 'Misty tint (humid in Buninyong, cached)';
      base.c1 = 'rgba(148,196,205,.18)'; base.c2 = 'rgba(125,180,190,.14)';
      base.c3 = 'rgba(52,211,153,.10)';
    }
    if (wind !== null && wind >= 40) { base.drift = 2.2; base.label += ' · faster drift (gusty)'; }
    return base;
  }
  function readWx() {
    try {
      var raw = lsGet(WX_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  var cfg = config();
  var kind = pageKind();
  var layer = null, canvas = null, ctx = null, pill = null, panel = null;
  var particles = [], raf = 0, running = false, lastT = 0;
  var batterySaver = false, tint = tintFor(null);

  function still() {
    return cfg.intensity === 'off' || reducedMotion() || ecoOn() || batterySaver;
  }
  function particleCap() {
    if (still()) return 0;
    var area = Math.max(1, (window.innerWidth || 390) * (window.innerHeight || 844));
    var phone = (window.innerWidth || 390) <= 600;
    var per = cfg.intensity === 'full' ? 26000 : 52000;
    var cap = Math.round(area / per);
    return Math.max(0, Math.min(cap, phone ? (cfg.intensity === 'full' ? 42 : 24)
      : (cfg.intensity === 'full' ? 90 : 48)));
  }
  function seedParticles() {
    var n = particleCap(), w = window.innerWidth || 390, h = window.innerHeight || 844;
    particles = [];
    for (var i = 0; i < n; i++) {
      particles.push({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.8 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 6, vy: -(3 + Math.random() * 8),
        a: 0.12 + Math.random() * 0.4, ph: Math.random() * 6.283
      });
    }
  }
  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round((window.innerWidth || 390) * dpr);
    canvas.height = Math.round((window.innerHeight || 844) * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw(now) {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (document.hidden) { lastT = now; return; }
    var dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016);
    lastT = now;
    if (!ctx || !canvas) return;
    var w = window.innerWidth || 390, h = window.innerHeight || 844;
    ctx.clearRect(0, 0, w, h);
    var drift = tint.drift || 1;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += (p.vx * drift + Math.sin(now / 2400 + p.ph) * 3) * dt;
      p.y += p.vy * dt;
      if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
      if (p.x < -4) p.x = w + 4; else if (p.x > w + 4) p.x = -4;
      var tw = 0.75 + 0.25 * Math.sin(now / 1600 + p.ph);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = 'rgba(190,242,220,' + (p.a * tw).toFixed(3) + ')';
      ctx.fill();
    }
  }
  function startStop() {
    var want = !still() && particles.length > 0 && !document.hidden;
    if (want && !running) { running = true; lastT = 0; raf = requestAnimationFrame(draw); }
    if (!want && running) { running = false; cancelAnimationFrame(raf); }
    if (ctx && canvas && still()) {
      ctx.clearRect(0, 0, window.innerWidth || 390, window.innerHeight || 844);
    }
  }
  function apply() {
    cfg = config();
    tint = cfg.weatherTint ? tintFor(readWx()) : tintFor(null);
    if (layer) {
      layer.style.display = cfg.intensity === 'off' ? 'none' : '';
      layer.setAttribute('data-intensity', cfg.intensity);
      layer.setAttribute('data-still', still() ? '1' : '0');
      layer.style.setProperty('--atmo-c1', tint.c1);
      layer.style.setProperty('--atmo-c2', tint.c2);
      layer.style.setProperty('--atmo-c3', tint.c3);
    }
    if (pill) {
      pill.textContent = '✦ Atmosphere: ' +
        cfg.intensity.charAt(0).toUpperCase() + cfg.intensity.slice(1);
      pill.setAttribute('aria-label',
        'Atmospheric effects settings, currently ' + cfg.intensity);
    }
    seedParticles();
    startStop();
    renderPanelState();
  }
  function setIntensity(v) {
    if (INTENSITIES.indexOf(v) < 0) return false;
    cfg.intensity = v; saveConfig(cfg); apply();
    return true;
  }
  function cycle() {
    var i = INTENSITIES.indexOf(cfg.intensity);
    return setIntensity(INTENSITIES[(i + 1) % INTENSITIES.length]);
  }
  function openPanel() {
    if (!panel) buildPanel();
    if (!panel) return false;
    panel.hidden = false;
    renderPanelState();
    var b = panel.querySelector('[aria-pressed="true"]') || panel.querySelector('button');
    if (b) try { b.focus(); } catch (e) {}
    return true;
  }
  function closePanel() { if (panel) panel.hidden = true; }
  function renderPanelState() {
    if (!panel) return;
    var btns = panel.querySelectorAll('[data-atmo-intensity]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed',
        btns[i].getAttribute('data-atmo-intensity') === cfg.intensity ? 'true' : 'false');
    }
    var chk = panel.querySelector('[data-atmo-weather]');
    if (chk) chk.checked = !!cfg.weatherTint;
    var note = panel.querySelector('[data-atmo-note]');
    if (note) {
      note.textContent = (reducedMotion() ? 'Reduced motion is on, so effects are still. ' : '') +
        (ecoOn() ? 'Eco mode is on, so effects are still. ' : '') +
        'Tint: ' + tint.label + '. Decoration only, not weather data.';
    }
  }
  function buildPanel() {
    try {
      panel = document.createElement('div');
      panel.className = 'atmo-fx-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Atmospheric effects settings');
      panel.hidden = true;
      panel.innerHTML =
        '<h2>Atmospheric effects</h2>' +
        '<p>Floating particles and aurora drift behind the app. ' +
        'The cursor aura is unchanged.</p>' +
        '<div class="atmo-fx-seg" role="group" aria-label="Intensity">' +
        '<button type="button" data-atmo-intensity="off">Off</button>' +
        '<button type="button" data-atmo-intensity="soft">Soft</button>' +
        '<button type="button" data-atmo-intensity="full">Full</button></div>' +
        '<label class="atmo-fx-check"><input type="checkbox" data-atmo-weather> ' +
        'Weather-reactive tint (cached Buninyong reading)</label>' +
        '<div class="atmo-fx-note" data-atmo-note></div>';
      document.body.appendChild(panel);
      panel.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest
          ? ev.target.closest('[data-atmo-intensity]') : null;
        if (b) setIntensity(b.getAttribute('data-atmo-intensity'));
      });
      var chk = panel.querySelector('[data-atmo-weather]');
      if (chk) chk.addEventListener('change', function () {
        cfg.weatherTint = !!chk.checked; saveConfig(cfg); apply();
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
    if (kind === 'vr' || kind === 'roadmap') return; /* quiet there */
    try {
      layer = document.createElement('div');
      layer.className = 'atmo-fx-layer';
      layer.setAttribute('aria-hidden', 'true');
      var glow = document.createElement('div');
      glow.className = 'atmo-fx-glow';
      canvas = document.createElement('canvas');
      canvas.className = 'atmo-fx-canvas';
      layer.appendChild(glow);
      layer.appendChild(canvas);
      document.body.insertBefore(layer, document.body.firstChild);
      ctx = canvas.getContext ? canvas.getContext('2d') : null;
      sizeCanvas();

      pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'atmo-fx-toggle';
      pill.setAttribute('aria-haspopup', 'dialog');
      pill.addEventListener('click', function () {
        if (panel && !panel.hidden) closePanel(); else openPanel();
      });
      document.body.appendChild(pill);
      if (window.SuiteFloatingToolbar && window.SuiteFloatingToolbar.refresh) {
        try { window.SuiteFloatingToolbar.refresh(); } catch (e) {}
      }

      var resizeT = 0;
      window.addEventListener('resize', function () {
        clearTimeout(resizeT);
        resizeT = setTimeout(function () { sizeCanvas(); apply(); }, 180);
      }, { passive: true });
      document.addEventListener('visibilitychange', startStop);
      try {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq && mq.addEventListener) mq.addEventListener('change', apply);
      } catch (e) {}
      try {
        if (navigator.getBattery) {
          navigator.getBattery().then(function (b) {
            function upd() {
              batterySaver = !!(b && !b.charging && b.level <= 0.2);
              apply();
            }
            if (b && b.addEventListener) {
              b.addEventListener('levelchange', upd);
              b.addEventListener('chargingchange', upd);
            }
            upd();
          }).catch(function () {});
        }
      } catch (e) {}
      /* Re-check eco/weather tint occasionally without polling hard. */
      setInterval(function () { apply(); }, 60000);
      apply();
    } catch (e) { /* degrade this layer only */ }
  }

  window.SuiteAtmosphericEffects = {
    version: VERSION,
    config: config,
    setIntensity: setIntensity,
    cycle: cycle,
    openPanel: openPanel,
    closePanel: closePanel,
    tintFor: tintFor,
    particleCount: function () { return particles.length; },
    state: function () {
      return { kind: kind, intensity: cfg.intensity, weatherTint: cfg.weatherTint,
        still: still(), running: running, particles: particles.length,
        tint: tint.id, tintLabel: tint.label };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else init();
})();
