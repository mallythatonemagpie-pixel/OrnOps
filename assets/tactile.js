/* OrnOps x WeatherOps v17.3.8.0 — Tactile experience (additive, guarded)
   Haptic feedback, sound settings and interaction consistency.

   Haptics: launcher / OrnOps / WeatherOps already ship the shared
   SuiteHaptics engine (suitehub_haptics_v1 + profile, trusted-click
   routing, quiet-hours and reduced-motion guards). This layer adds the
   missing eco gate (suitehub_eco_v1) around SuiteHaptics.trigger, plus
   (v17.1.4.0) an iPhone/iPad path: iOS Safari has no navigator.vibrate,
   but iOS 17.4+ Safari fires the Taptic Engine when a native switch
   (<input type="checkbox" switch>) toggles, so on iOS the same trigger
   calls tick a hidden switch instead — one subtle tick, no intensity or
   pattern control. Android/other keep the vibrate path; desktop no-op.
   Horizon XR has no SuiteHaptics, so a guarded fallback with the same
   storage keys and subtle nav/toggle/confirm patterns is provided there.

   Sound: shared volume/mute controls on top of assets/sfx.js
   (suitehub_sfx_volume_v1 + suitehub_sfx_mute_v1, mirrored to the legacy
   weatherops_settings_v15 volume so existing WeatherOps UI stays in sync).

   Settings: one compact "Tactile & sound" panel injected into the existing
   settings areas (WeatherOps settings card, OrnOps haptics card, launcher
   quick-jump tile). Horizon XR gets no panel over the scene.
   Everything is feature-detected and try/catch guarded. */
(function () {
  'use strict';
  if (window.SuiteTactile) return;

  var HAP_KEY = 'suitehub_haptics_v1';
  var ECO_KEY = 'suitehub_eco_v1';
  var SFX_KEY = 'weatherops_sfx_v15';
  var VOL_KEY = 'suitehub_sfx_volume_v1';
  var MUTE_KEY = 'suitehub_sfx_mute_v1';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ecoOn() { var v = lsGet(ECO_KEY); return v === '1' || v === 'true'; }
  function reducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }
  function vibrateSupported() {
    try { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; }
    catch (e) { return false; }
  }
  function hapticsEnabled() {
    try {
      if (window.SuiteHaptics && window.SuiteHaptics.isEnabled) return !!window.SuiteHaptics.isEnabled();
    } catch (e) {}
    var v = lsGet(HAP_KEY);
    return v !== '0' && v !== 'false';
  }
  function setHapticsEnabled(on) {
    try {
      if (window.SuiteHaptics && window.SuiteHaptics.setEnabled) { window.SuiteHaptics.setEnabled(!!on); }
      else lsSet(HAP_KEY, on ? '1' : '0');
    } catch (e) { lsSet(HAP_KEY, on ? '1' : '0'); }
    syncPanel();
  }


  /* ---- iPhone/iPad haptics (v17.1.4.0) ----
     iOS Safari exposes no navigator.vibrate. Since iOS 17.4, Safari
     plays a Taptic tick when a native switch control toggles, so we
     keep one visually-hidden switch in the DOM and click its label.
     The synthetic click/change are untrusted, so the SuiteHaptics
     trusted-click routing ignores them — no feedback loop, no double
     fire. Guards mirror SuiteHaptics.requestPattern: enabled/profile,
     reduced motion, quiet-hours mute, visibility, 100ms throttle
     (150ms for detent). A forced test bypasses the preference guards,
     matching the existing forced-test behaviour. */
  var QUIET_KEY = 'suitehub_haptics_quiet_mute_v1';
  var iosSwitchLabel = null;
  var iosLastTick = 0, iosLastDetent = 0, iosLastResult = 'idle';
  function isIOS() {
    try {
      var ua = navigator.userAgent || '';
      if (/iPhone|iPad|iPod/.test(ua)) return true;
      // iPadOS 13+ Safari reports as Macintosh; touch points give it away.
      return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    } catch (e) { return false; }
  }
  function iosVersionOK() {
    try {
      var m = /OS (\d+)[_.](\d+)/.exec(navigator.userAgent || '');
      if (!m) return true; // unparseable (e.g. iPad desktop UA): attempt, harmless if unsupported
      var major = Number(m[1]), minor = Number(m[2]);
      return major > 17 || (major === 17 && minor >= 4);
    } catch (e) { return false; }
  }
  function iosHapticsSupported() {
    // Real iOS Safari never exposes navigator.vibrate; keying off the
    // iOS detection alone also keeps behaviour deterministic if a
    // browser spoofs a UA while exposing vibrate.
    return isIOS() && iosVersionOK();
  }
  function ensureIosSwitch() {
    try {
      if (iosSwitchLabel && document.body && document.body.contains(iosSwitchLabel)) return iosSwitchLabel;
      if (!document.body) return null;
      var label = document.createElement('label');
      label.setAttribute('aria-hidden', 'true');
      label.setAttribute('data-suite-ios-haptic', '1');
      // Visually hidden but rendered (display:none switches may not tick),
      // out of layout flow, never focusable or tappable.
      label.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;'
        + 'opacity:0;overflow:hidden;pointer-events:none;margin:0;padding:0;';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('switch', '');
      input.setAttribute('aria-hidden', 'true');
      input.tabIndex = -1;
      input.style.cssText = 'width:1px;height:1px;margin:0;padding:0;';
      label.appendChild(input);
      document.body.appendChild(label);
      iosSwitchLabel = label;
      return label;
    } catch (e) { return null; }
  }
  function quietNow() {
    try {
      if (lsGet(QUIET_KEY) !== '1') return false;
      var hr = Number(new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Melbourne', hour: '2-digit', hour12: false
      }).format(new Date()));
      return hr >= 22 || hr < 7;
    } catch (e) { return false; }
  }
  function profileOff() {
    try {
      return !!(window.SuiteHaptics && window.SuiteHaptics.getProfile
        && window.SuiteHaptics.getProfile() === 'off');
    } catch (e) { return false; }
  }
  function iosTick(kind, force) {
    try {
      if (!iosHapticsSupported()) { iosLastResult = 'unsupported'; return false; }
      if (document.visibilityState === 'hidden') { iosLastResult = 'hidden'; return false; }
      var now = Date.now();
      if (!force) {
        if (!hapticsEnabled() || profileOff()) { iosLastResult = 'off'; return false; }
        if (ecoOn()) { iosLastResult = 'eco'; return false; }
        if (reducedMotion()) { iosLastResult = 'reduced-motion'; return false; }
        if (quietNow()) { iosLastResult = 'quiet-hours'; return false; }
        if (kind === 'detent') {
          if (now - iosLastDetent < 150) { iosLastResult = 'throttled'; return false; }
          iosLastDetent = now;
        }
        if (now - iosLastTick < 100) { iosLastResult = 'throttled'; return false; }
      }
      var label = ensureIosSwitch();
      if (!label) { iosLastResult = 'no-switch'; return false; }
      label.click(); // toggles the native switch -> Taptic tick on iOS 17.4+
      iosLastTick = now;
      iosLastResult = 'ticked';
      return true;
    } catch (e) { iosLastResult = 'error'; return false; }
  }


  /* The inline SuiteHaptics engine routes trusted clicks through its
     internal trigger() closure, which bypasses the wrapper above, so
     on iOS this layer mirrors that routing (same kinds, same
     exclusions) and ticks the switch. The 100ms throttle dedupes
     against direct SuiteHaptics.trigger calls from the same tap's
     handlers (drawer nav, theme toggle, quick-log), so one tap is
     always one tick. Panel controls own their feedback and are
     excluded, as are the engine's test/profile buttons. */
  function installIosRouting() {
    document.addEventListener('click', function (e) {
      try {
        if (e.isTrusted !== true || !iosHapticsSupported()) return;
        var b = e.target && e.target.closest
          ? e.target.closest('button,a,summary,[role="button"],[role="tab"]') : null;
        if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
        if (b.closest && b.closest('#tactile26Panel')) return;
        if (b.matches('#hapStrongBuzzBtn1515,[data-hap-test1606],[data-orn-hp],[data-orn-tp],[data-wo-hprof],[data-wo-testpat],#sfxTestChimeBtn')) return;
        var action = b.getAttribute('data-action');
        var kind = (action === 'go' || action === 'menu'
            || b.matches('a,.navbtn,.nav-btn,[data-nav],#mobileMenu1601,#menuBtn')) ? 'nav'
          : b.matches('summary,[role="tab"],[aria-pressed]') ? 'toggle' : 'tap';
        iosTick(kind, false);
      } catch (err) {}
    }, true);
    document.addEventListener('change', function (e) {
      try {
        if (e.isTrusted !== true || !iosHapticsSupported()) return;
        var t = e.target;
        if (!t || !t.matches || !t.matches('input[type="checkbox"],input[type="radio"],select')) return;
        if (t.matches('#ornHapEn,#woSetHaptics,[data-tactile="haptics"]')) return;
        if (t.closest && t.closest('#tactile26Panel,[data-suite-ios-haptic]')) return;
        iosTick('toggle', false);
      } catch (err) {}
    }, true);
    document.addEventListener('input', function (e) {
      try {
        if (e.isTrusted !== true || !iosHapticsSupported()) return;
        var t = e.target;
        if (!t || !t.matches || !t.matches('input[type="range"]')) return;
        if (t.closest && t.closest('#tactile26Panel')) return;
        iosTick('detent', false);
      } catch (err) {}
    }, true);
  }

  /* ---- Eco gate around the existing SuiteHaptics engine ----
     Normal feedback is suppressed in eco mode; an explicit forced test
     (Test vibration button) still goes through, matching the existing
     reduced-motion behaviour for forced tests. */
  function gateExistingHaptics() {
    try {
      var sh = window.SuiteHaptics;
      if (!sh || sh.__tactileEcoGated || typeof sh.trigger !== 'function') return false;
      var orig = sh.trigger;
      sh.trigger = function (kind, force) {
        if (!force && ecoOn()) return false;
        // iPhone/iPad: no vibrate API — tick the hidden native switch
        // instead of calling the engine (which would just report
        // "unavailable"). Same guards/throttle inside iosTick.
        if (iosHapticsSupported()) return iosTick(kind || 'tap', !!force);
        return orig.call(sh, kind, force);
      };
      if (typeof sh.testStrongBuzz === 'function' && !sh.__tactileIosTest) {
        var origTest = sh.testStrongBuzz;
        sh.testStrongBuzz = function () {
          if (iosHapticsSupported()) return iosTick('confirm', true);
          return origTest.call(sh);
        };
        sh.__tactileIosTest = true;
      }
      sh.__tactileEcoGated = true;
      return true;
    } catch (e) { return false; }
  }

  /* ---- Horizon XR fallback (no SuiteHaptics there) ----
     Subtle patterns for key interactions only: nav taps, toggles and
     confirmations — not every click. Same storage keys as the suite. */
  var PATTERNS = { nav: 30, toggle: 32, confirm: [20, 38, 26], tap: 25 };
  var lastPulse = 0;
  function fallbackTrigger(kind, force) {
    try {
      if (iosHapticsSupported()) return iosTick(kind || 'tap', !!force);
      if (!vibrateSupported()) return false;
      if (document.visibilityState === 'hidden') return false;
      if (!force) {
        if (!hapticsEnabled() || ecoOn() || reducedMotion()) return false;
        var now = Date.now();
        if (now - lastPulse < 100) return false;
        lastPulse = now;
      }
      return !!navigator.vibrate(PATTERNS[kind] != null ? PATTERNS[kind] : PATTERNS.tap);
    } catch (e) { return false; }
  }
  function installFallback() {
    if (window.SuiteHaptics) return false;
    try {
      window.SuiteHaptics = {
        isSupported: function () { return vibrateSupported() || iosHapticsSupported(); },
        isEnabled: hapticsEnabled,
        setEnabled: function (on) { lsSet(HAP_KEY, on ? '1' : '0'); syncPanel(); },
        getProfile: function () { return 'dynamic'; },
        trigger: fallbackTrigger,
        testStrongBuzz: function () { return fallbackTrigger('confirm', true); },
        updateDiagUI: function () {},
        __tactileFallback: true
      };
      document.addEventListener('click', function (e) {
        try {
          if (e.isTrusted !== true) return;
          var t = e.target && e.target.closest ? e.target.closest('a, button, summary, [role="tab"], [aria-pressed]') : null;
          if (!t || t.disabled) return;
          if (t.closest && t.closest('#tactile26Panel')) return; // panel owns its feedback
          var kind = t.matches('a') ? 'nav'
            : t.matches('summary, [role="tab"], [aria-pressed]') ? 'toggle'
            : /enter|confirm|save/i.test((t.id || '') + ' ' + (t.textContent || '')) ? 'confirm'
            : null; // other buttons: no buzz — key interactions only
          if (kind) fallbackTrigger(kind, false);
        } catch (err) {}
      }, true);
      return true;
    } catch (e) { return false; }
  }

  /* ---- Sound settings (shared keys, via SuiteSFX when present) ---- */
  function soundEnabled() {
    try {
      if (window.SuiteSFX && window.SuiteSFX.getEnabled) return !!window.SuiteSFX.getEnabled();
    } catch (e) {}
    var v = lsGet(SFX_KEY);
    return v !== '0' && v !== 'false';
  }
  function setSoundEnabled(on) {
    try {
      if (window.SuiteSFX && window.SuiteSFX.setEnabled) window.SuiteSFX.setEnabled(!!on);
      else lsSet(SFX_KEY, on ? '1' : '0');
    } catch (e) { lsSet(SFX_KEY, on ? '1' : '0'); }
    syncPanel();
  }
  function muted() {
    try {
      if (window.SuiteSFX && window.SuiteSFX.isMuted) return !!window.SuiteSFX.isMuted();
    } catch (e) {}
    return lsGet(MUTE_KEY) === '1';
  }
  function setMuted(on) {
    try {
      if (window.SuiteSFX && window.SuiteSFX.setMuted) window.SuiteSFX.setMuted(!!on);
      else lsSet(MUTE_KEY, on ? '1' : '0');
    } catch (e) { lsSet(MUTE_KEY, on ? '1' : '0'); }
    syncPanel();
  }
  function volume() {
    if (typeof pendingVol === 'number') return pendingVol;
    try {
      if (window.SuiteSFX && window.SuiteSFX.getVolume) return window.SuiteSFX.getVolume();
    } catch (e) {}
    var v = Number(lsGet(VOL_KEY));
    return (isFinite(v) && v >= 0 && v <= 1) ? v : 0.85;
  }
  function setVolume(v) {
    var n = Math.max(0, Math.min(1, Number(v)));
    if (!isFinite(n)) return;
    pendingVol = null;
    try {
      if (window.SuiteSFX && window.SuiteSFX.setVolume) window.SuiteSFX.setVolume(n);
      else lsSet(VOL_KEY, String(n));
    } catch (e) { lsSet(VOL_KEY, String(n)); }
    syncPanel();
  }
  /* v17.0.0.28: slider drags fire input continuously and each event used
     to write storage twice (shared + legacy mirror). Coalesce to at most
     one write per 150ms with a trailing flush on change/pagehide; the
     panel readout still updates immediately from the pending value. */
  var pendingVol = null, volTimer = 0, volLastWrite = 0;
  function scheduleVolume(v) {
    var n = Math.max(0, Math.min(1, Number(v)));
    if (!isFinite(n)) return;
    pendingVol = n;
    syncPanel();
    var wait = 150 - (Date.now() - volLastWrite);
    if (wait <= 0) { flushVolume(); return; }
    if (!volTimer) volTimer = setTimeout(flushVolume, wait);
  }
  function flushVolume() {
    if (volTimer) { clearTimeout(volTimer); volTimer = 0; }
    if (pendingVol === null) return;
    volLastWrite = Date.now();
    setVolume(pendingVol);
  }

  /* ---- Eco state on <html> for tactile.css press-state handling ---- */
  function applyEcoAttr() {
    try {
      if (ecoOn()) document.documentElement.setAttribute('data-tactile-eco', '1');
      else document.documentElement.removeAttribute('data-tactile-eco');
    } catch (e) {}
  }

  /* ---- Settings panel ---- */
  function panelHTML() {
    return '<div class="tactile26-title">Tactile &amp; sound</div>'
      + '<div class="tactile26-row">'
      + '<label><input type="checkbox" data-tactile="haptics"> Haptic feedback</label>'
      + '<label><input type="checkbox" data-tactile="sound"> Sound effects</label>'
      + '<label><input type="checkbox" data-tactile="mute"> Mute</label>'
      + '</div>'
      + '<div class="tactile26-row">'
      + '<label>Volume <input type="range" min="0" max="100" step="5" data-tactile="volume" aria-label="Sound volume">'
      + ' <output data-tactile="volume-out">85%</output></label>'
      + '<button type="button" class="tactile26-test" data-tactile="test">Test buzz + chime</button>'
      + '</div>'
      + '<p class="tactile26-note">Shared across launcher, OrnOps and WeatherOps. '
      + 'Haptics pause in eco mode and with reduced motion. '
      + (iosHapticsSupported()
          ? 'On this iPhone/iPad, haptics are a subtle single Taptic tick on nav taps, buttons and toggles (needs iOS 17.4+ Safari; intensity and patterns cannot be controlled on iPhone).'
          : vibrateSupported() ? 'This browser exposes vibration.'
          : 'This browser has no vibration API, so buzzes are skipped. On iPhone, haptics need iOS 17.4+ Safari and are a subtle single tick only.')
      + '</p>';
  }
  function syncPanel() {
    try {
      var panel = document.getElementById('tactile26Panel');
      if (!panel) return;
      var hap = panel.querySelector('[data-tactile="haptics"]');
      var snd = panel.querySelector('[data-tactile="sound"]');
      var mut = panel.querySelector('[data-tactile="mute"]');
      var vol = panel.querySelector('[data-tactile="volume"]');
      var out = panel.querySelector('[data-tactile="volume-out"]');
      if (hap) hap.checked = hapticsEnabled();
      if (snd) snd.checked = soundEnabled();
      if (mut) mut.checked = muted();
      var pct = Math.round(volume() * 100);
      if (vol && document.activeElement !== vol) vol.value = String(pct);
      if (out) out.textContent = pct + '%';
      // Keep the existing WeatherOps volume slider/label in sync.
      var woVol = document.getElementById('woSetVol');
      var woVal = document.getElementById('woSetVolVal');
      if (woVol && document.activeElement !== woVol) woVol.value = String(Math.max(10, pct));
      if (woVal) woVal.textContent = pct + '%';
    } catch (e) {}
  }
  function bindPanel(panel) {
    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      var kind = t.getAttribute('data-tactile');
      if (kind === 'haptics') {
        setHapticsEnabled(!!t.checked);
        if (t.checked) haptic('toggle');
      } else if (kind === 'sound') {
        setSoundEnabled(!!t.checked);
        if (t.checked) playChime();
      } else if (kind === 'mute') {
        setMuted(!!t.checked);
      }
    });
    panel.addEventListener('input', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-tactile') === 'volume') {
        scheduleVolume(Number(t.value) / 100);
      }
    });
    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-tactile') === 'volume') flushVolume();
    });
    panel.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-tactile="test"]') : null;
      if (!t) return;
      haptic('confirm', true);
      playChime(true);
    });
  }
  function findAnchor() {
    // Existing settings areas, most specific first. Horizon XR: none.
    return document.getElementById('sfxSystemCard')        // WeatherOps settings
      || document.getElementById('ornHaptics15256')        // OrnOps haptics card
      || document.getElementById('bentoQuickTile')         // launcher quick jump
      || null;
  }
  function mountPanel() {
    try {
      if (document.getElementById('tactile26Panel')) { syncPanel(); return true; }
      var anchor = findAnchor();
      if (!anchor) return false;
      var panel = document.createElement('section');
      panel.id = 'tactile26Panel';
      panel.className = 'tactile26-panel';
      panel.setAttribute('aria-label', 'Tactile and sound settings');
      panel.innerHTML = panelHTML();
      anchor.appendChild(panel);
      bindPanel(panel);
      syncPanel();
      return true;
    } catch (e) { return false; }
  }

  function haptic(kind, force) {
    try {
      if (window.SuiteHaptics && window.SuiteHaptics.trigger) {
        return !!window.SuiteHaptics.trigger(kind || 'tap', !!force);
      }
    } catch (e) {}
    return fallbackTrigger(kind || 'tap', !!force);
  }
  function playChime(force) {
    try {
      if (window.SuiteSFX && window.SuiteSFX.play) return !!window.SuiteSFX.play('confirm', !!force);
    } catch (e) {}
    return false;
  }

  function init() {
    applyEcoAttr();
    installIosRouting();
    if (!gateExistingHaptics()) installFallback();
    mountPanel();
    // OrnOps renders its settings/haptics card on route change; watch for
    // the anchor appearing. v17.0.0.28: the MutationObserver alone covers
    // route renders, so the old 600ms polling interval (which fired for
    // ~12s on pages whose anchor only appears on a settings route, and on
    // Horizon XR where there is no panel at all) is removed. Observer
    // callbacks are coalesced to one mount attempt per frame.
    try {
      if (window.MutationObserver && document.body) {
        var queued = false;
        var obs = new MutationObserver(function () {
          if (queued || document.getElementById('tactile26Panel')) return;
          queued = true;
          var run = function () { queued = false; mountPanel(); };
          if (window.requestAnimationFrame) requestAnimationFrame(run);
          else setTimeout(run, 60);
        });
        obs.observe(document.body, { childList: true, subtree: true });
        setTimeout(function () { try { obs.disconnect(); } catch (e) {} }, 30000);
      }
    } catch (e) {}
  }

  // Existing controls write the legacy keys; mirror them into the shared
  // keys so launcher/OrnOps/WeatherOps never drift apart.
  document.addEventListener('input', function (e) {
    try {
      if (e.target && e.target.id === 'woSetVol') scheduleVolume(Number(e.target.value) / 100);
    } catch (err) {}
  }, true);
  document.addEventListener('change', function (e) {
    try {
      if (e.target && e.target.id === 'woSetVol') flushVolume();
      if (e.target && (e.target.id === 'woSetSfx' || e.target.id === 'woSetHaptics' || e.target.id === 'ornHapEn')) {
        setTimeout(syncPanel, 0);
      }
    } catch (err) {}
  }, true);
  window.addEventListener('pagehide', flushVolume);

  // Eco toggles in-page don't fire 'storage'; refresh the CSS gate after clicks.
  document.addEventListener('click', function () { setTimeout(applyEcoAttr, 60); }, true);

  window.addEventListener('storage', function (e) {
    if (!e || [HAP_KEY, ECO_KEY, SFX_KEY, VOL_KEY, MUTE_KEY].indexOf(e.key) !== -1) {
      applyEcoAttr();
      syncPanel();
    }
  });

  window.SuiteTactile = {
    version: '17.3.7.0',
    haptic: haptic,
    hapticsEnabled: hapticsEnabled,
    setHapticsEnabled: setHapticsEnabled,
    soundEnabled: soundEnabled,
    setSoundEnabled: setSoundEnabled,
    muted: muted,
    setMuted: setMuted,
    volume: volume,
    setVolume: setVolume,
    ecoOn: ecoOn,
    vibrateSupported: vibrateSupported,
    iosHaptics: {
      supported: iosHapticsSupported,
      isIOS: isIOS,
      tick: iosTick,
      lastResult: function () { return iosLastResult; },
      switchPresent: function () {
        return !!(iosSwitchLabel && document.body && document.body.contains(iosSwitchLabel));
      }
    },
    syncPanel: syncPanel,
    mountPanel: mountPanel
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
