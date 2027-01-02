/* OrnOps x WeatherOps v17.3.8.0 — iPhone install hint (additive, guarded)
   iOS Safari has no automatic install prompt (no beforeinstallprompt), so
   installing on iPhone is manual: Share -> Add to Home Screen. This layer
   shows one honest, dismissible hint explaining exactly that, ONLY when
   all of these hold:
     - iOS device (iPhone/iPad/iPod, incl. iPadOS desktop-UA), and
     - Safari (not Chrome/Firefox/Edge/Opera on iOS, which cannot add to
       the Home Screen the same way), and
     - not already installed (navigator.standalone / display-mode), and
     - not dismissed within the snooze window (30 days, persisted).
   Android/desktop get the real install prompt via assets/pwa2.js instead
   and never see this. Horizon XR is not wired (quiet, no panels).
   The hint floats above the bottom safe area below drawers/menus, so it
   never blocks the hatch countdown or navigation, and it has no
   animation in eco mode or with prefers-reduced-motion.
   window.SuiteIOSInstall.shouldShow(env) is the pure decision logic. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteIOSInstall) return;

  var VERSION = '17.3.7.0';
  var KEY = 'suitehub_ios_install_hint_v1';
  var SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;
  var doc = document, win = window;

  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  function isIOS(env) {
    var ua = env.ua || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    /* iPadOS 13+ reports a Macintosh UA; touch points give it away. */
    return /Macintosh/i.test(ua) && (env.maxTouchPoints || 0) > 1;
  }
  function isSafari(env) {
    var ua = env.ua || '';
    if (/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|YaBrowser/i.test(ua)) return false;
    return /Safari/i.test(ua);
  }
  function shouldShow(env) {
    env = env || {};
    if (env.standalone) return false;
    if (!isIOS(env) || !isSafari(env)) return false;
    var dismissedAt = Number(env.dismissedAt || 0);
    var now = Number(env.now || Date.now());
    if (dismissedAt && now - dismissedAt < SNOOZE_MS) return false;
    return true;
  }
  function currentEnv() {
    var standalone = false;
    try {
      standalone = win.navigator.standalone === true ||
        (win.matchMedia && win.matchMedia('(display-mode: standalone)').matches);
    } catch (e) {}
    return {
      ua: (win.navigator && win.navigator.userAgent) || '',
      maxTouchPoints: (win.navigator && win.navigator.maxTouchPoints) || 0,
      standalone: standalone,
      dismissedAt: Number(lsGet(KEY) || 0),
      now: Date.now()
    };
  }
  function appTitle() {
    try {
      var meta = doc.querySelector('meta[name="apple-mobile-web-app-title"]');
      var t = meta && (meta.getAttribute('content') || '').trim();
      return t || 'this app';
    } catch (e) { return 'this app'; }
  }

  var hint = null;
  function dismiss() {
    lsSet(KEY, String(Date.now()));
    if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
    hint = null;
  }
  function show() {
    if (hint || !doc.body) return false;
    hint = doc.createElement('div');
    hint.className = 'ios-install-hint';
    hint.setAttribute('role', 'note');
    hint.setAttribute('aria-label', 'Install on iPhone');
    var text = doc.createElement('div');
    text.className = 'ios-install-text';
    var strong = doc.createElement('strong');
    strong.textContent = 'Install ' + appTitle() + ' on your iPhone';
    var steps = doc.createElement('span');
    steps.className = 'ios-install-steps';
    steps.textContent = 'iOS has no automatic install prompt — it is manual: ' +
      'tap Share, then “Add to Home Screen”.';
    text.appendChild(strong); text.appendChild(steps);
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'ios-install-dismiss';
    btn.setAttribute('aria-label', 'Dismiss install hint');
    btn.textContent = '×';
    btn.addEventListener('click', dismiss);
    hint.appendChild(text); hint.appendChild(btn);
    doc.body.appendChild(hint);
    return true;
  }
  function maybeShow() {
    try { if (shouldShow(currentEnv())) show(); } catch (e) {}
  }
  function init() {
    /* Give the page (and hatch countdown) a moment first; not naggy. */
    setTimeout(maybeShow, 2500);
  }

  win.SuiteIOSInstall = {
    version: VERSION,
    shouldShow: shouldShow,
    isIOS: isIOS,
    isSafari: isSafari,
    env: currentEnv,
    show: show,
    dismiss: dismiss,
    snoozeDays: 30
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
