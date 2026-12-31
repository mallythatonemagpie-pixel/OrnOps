/* OrnOps x WeatherOps v17.1.3.0 — Tactile experience (additive, guarded)
   Haptic feedback, sound settings and interaction consistency.

   Haptics: launcher / OrnOps / WeatherOps already ship the shared
   SuiteHaptics engine (suitehub_haptics_v1 + profile, trusted-click
   routing, quiet-hours and reduced-motion guards). This layer does NOT
   add a second vibration path there — it only adds the missing eco gate
   (suitehub_eco_v1) around SuiteHaptics.trigger. Horizon XR has no
   SuiteHaptics, so a guarded fallback with the same storage keys and
   subtle nav/toggle/confirm patterns is provided there only.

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
        return orig.call(sh, kind, force);
      };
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
        isSupported: vibrateSupported,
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
      + 'Haptics pause in eco mode and with reduced motion; '
      + (vibrateSupported() ? 'this browser exposes vibration.' : 'this browser has no vibration API, so buzzes are skipped.')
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
    version: '17.1.3.0',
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
    syncPanel: syncPanel,
    mountPanel: mountPanel
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
