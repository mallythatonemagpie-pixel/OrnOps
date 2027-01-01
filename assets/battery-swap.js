/* OrnOps x WeatherOps v17.1.5.0 — Battery Swap Plan (additive, guarded)
   Henry: "Introduce a batteries swapping plan". Nest camera sits ABOVE the
   staghorn nest, so a swap means reaching over a hatching chick: this panel
   is the plan — readiness checklist, go/no-go helper, committed timer
   (target <60 s, hard abort 120 s), recess tracker and battery log.
   Safety first: never swap mid-hatch, never touch fern/nest, abort and walk
   away if Dusk returns or alarms. State persists in suitehub_battery_swap_v1.
   Genuine seeded facts only (labelled approx where Henry estimated). */
(function () {
  'use strict';
  if (window.SuiteBatterySwap) return;
  var VERSION = '17.1.5.0';
  var KEY = 'suitehub_battery_swap_v1';
  var TARGET_S = 60, ABORT_S = 120;

  var CHECKS = [
    { id: 'batteries', label: 'Fresh batteries in hand, ready to go' },
    { id: 'practised', label: 'Practised the swap on the ground first' },
    { id: 'chick-out', label: 'Chick fully out and dry — NOT mid-hatch' },
    { id: 'gone', label: 'Watched 2–3 minutes: Dusk properly gone, not on a nearby branch' },
    { id: 'quiet', label: 'Quiet approach planned, no touching the fern or nest' },
    { id: 'abort', label: 'Abort plan clear: if she returns or alarms, walk away at once' }
  ];

  function seedState() {
    return {
      checks: {},
      chick: 'mid-hatch',           /* 1 Jan: beak/crack seen, chick not confirmed out */
      weather: 'unknown',
      goneSince: null,              /* epoch ms when Henry taps "Dusk left" */
      recesses: [
        { left: '2027-01-01T10:30', back: '2027-01-01T10:40', approx: true,
          note: 'Henry: left around 10:30ish, back nearing 10:40 (photo). About a 10-minute recess.' }
      ],
      batteryLog: [
        { date: '2026-12-28', note: 'Henry replaced the nest camera battery (morning, incubation day 8).' }
      ],
      swaps: []
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return seedState();
      var s = JSON.parse(raw), d = seedState();
      if (!s || typeof s !== 'object') return d;
      s.checks = (s.checks && typeof s.checks === 'object') ? s.checks : {};
      if (!Array.isArray(s.recesses) || !s.recesses.length) s.recesses = d.recesses;
      if (!Array.isArray(s.batteryLog) || !s.batteryLog.length) s.batteryLog = d.batteryLog;
      if (!Array.isArray(s.swaps)) s.swaps = [];
      if (['mid-hatch', 'unknown', 'out-dry', 'feeding'].indexOf(s.chick) < 0) s.chick = 'unknown';
      if (['calm', 'windy', 'hot', 'rain', 'unknown'].indexOf(s.weather) < 0) s.weather = 'unknown';
      if (typeof s.goneSince !== 'number') s.goneSince = null;
      return s;
    } catch (e) { return seedState(); }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  /* Pure go/no-go decision — exported for tests.
     input: {chick, goneMinutes (null if Dusk present/unknown), weather, checksDone, checksTotal} */
  function decide(input) {
    var reasons = [], verdict = 'GO';
    function noGo(r) { verdict = 'NO-GO'; reasons.push(r); }
    function wait(r) { if (verdict === 'GO') verdict = 'WAIT'; reasons.push(r); }
    if (input.chick === 'mid-hatch') noGo('Chick is mid-hatch — never swap now. Wait until it is fully out and dry.');
    else if (input.chick === 'unknown') noGo('Chick status unknown — check first. If it may still be hatching, do not swap.');
    else reasons.push('Chick is out — the mid-hatch block is clear.');
    if (input.goneMinutes == null) noGo('Dusk is on or near the nest — no window yet.');
    else if (input.goneMinutes < 2) wait('Dusk only just left (' + Math.floor(input.goneMinutes) + ' min) — watch until 2–3 minutes properly gone.');
    else if (input.goneMinutes < 3) wait('Nearly there — give it the full 3 minutes properly gone.');
    else reasons.push('Dusk properly gone for ' + Math.floor(input.goneMinutes) + ' minutes.');
    if (input.weather === 'rain') noGo('Rain — wet hands, wet camera, chilled chick. Wait for a dry recess.');
    else if (input.weather === 'windy') wait('Windy — fern movement and a startled return are more likely. Prefer a calmer recess.');
    else if (input.weather === 'hot') wait('Hot — Dusk may return sooner and the chick heats fast. Prefer a cooler recess.');
    else if (input.weather === 'unknown') wait('Weather not checked — glance outside / WeatherOps first.');
    else reasons.push('Weather calm.');
    if (input.checksDone < input.checksTotal) wait('Checklist ' + input.checksDone + '/' + input.checksTotal + ' — finish readiness first.');
    else reasons.push('Checklist complete.');
    if (verdict === 'GO') reasons.push('GO: in, swap, out — under 60 seconds, abort by 120.');
    return { verdict: verdict, reasons: reasons };
  }

  function melbNow() {
    try {
      var f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne',
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date());
      var p = {}; f.forEach(function (x) { p[x.type] = x.value; });
      return { date: p.year + '-' + p.month + '-' + p.day,
               time: (parseInt(p.hour, 10) % 24 < 10 ? '0' : '') + (parseInt(p.hour, 10) % 24) + ':' + p.minute };
    } catch (e) { var d = new Date(); return { date: d.toISOString().slice(0, 10), time: d.toTimeString().slice(0, 5) }; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function haptic(kind) {
    try { if (window.SuiteHaptics && window.SuiteHaptics.trigger) window.SuiteHaptics.trigger(kind || 'tap'); } catch (e) {}
  }
  function reducedMotion() {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      return localStorage.getItem('suitehub_eco_v1') === '1';
    } catch (e) { return false; }
  }
  function fmtDur(mins) {
    if (mins == null || isNaN(mins)) return '—';
    if (mins < 60) return Math.round(mins) + ' min';
    return Math.floor(mins / 60) + ' h ' + Math.round(mins % 60) + ' min';
  }
  function recessMins(r) {
    var a = Date.parse(r.left), b = r.back ? Date.parse(r.back) : NaN;
    return (isNaN(a) || isNaN(b)) ? null : (b - a) / 60000;
  }

  var state = load();
  var timer = { running: false, startedAt: 0, raf: 0, interval: 0, fired: {} };

  function checksDone() { return CHECKS.filter(function (c) { return !!state.checks[c.id]; }).length; }
  function goneMinutes() {
    return state.goneSince ? Math.max(0, (Date.now() - state.goneSince) / 60000) : null;
  }
  function currentDecision() {
    return decide({ chick: state.chick, goneMinutes: goneMinutes(), weather: state.weather,
                    checksDone: checksDone(), checksTotal: CHECKS.length });
  }

  function panelHTML(full) {
    var d = currentDecision();
    var lastBatt = state.batteryLog[state.batteryLog.length - 1];
    var lastRecess = state.recesses[state.recesses.length - 1];
    var verdictCls = d.verdict === 'GO' ? 'go' : (d.verdict === 'WAIT' ? 'wait' : 'nogo');
    var h = '';
    h += '<div class="bsp-head"><div><h3>🔋 Battery Swap Plan</h3>' +
      '<p class="bsp-sub">Nest camera sits above the nest — plan the swap, protect the chick.</p></div>' +
      '<span class="bsp-verdict bsp-' + verdictCls + '" role="status" aria-label="Go no-go verdict: ' + d.verdict + '">' + d.verdict + '</span></div>';
    if (!full) {
      h += '<p class="bsp-line">Last battery change: <strong>' + esc(lastBatt.date) + '</strong>. ' +
        'Latest recess: ' + esc(lastRecess.left.slice(5).replace('T', ' ')) + ' → ' +
        esc(lastRecess.back ? lastRecess.back.slice(11) : 'still out') +
        (lastRecess.approx ? ' (approx)' : '') + ', ' + fmtDur(recessMins(lastRecess)) + '.</p>' +
        '<p class="bsp-line">Target under 60 seconds at the camera, hard abort at 120. Never mid-hatch.</p>' +
        '<a class="bsp-btn bsp-btn-primary" href="./ornops/#batterySwapPanel">Open the full plan in OrnOps</a>';
      return h;
    }
    h += '<div class="bsp-grid">';
    /* Checklist */
    h += '<section class="bsp-card" aria-label="Readiness checklist"><h4>Readiness checklist <span class="bsp-count">' +
      checksDone() + '/' + CHECKS.length + '</span></h4><ul class="bsp-checks">';
    CHECKS.forEach(function (c) {
      h += '<li><label><input type="checkbox" data-bsp-check="' + c.id + '"' +
        (state.checks[c.id] ? ' checked' : '') + '> <span>' + esc(c.label) + '</span></label></li>';
    });
    h += '</ul><button type="button" class="bsp-btn" data-bsp="reset-checks">Reset checklist</button></section>';
    /* Go / no-go */
    h += '<section class="bsp-card" aria-label="Go no-go decision helper"><h4>Go / no-go</h4>' +
      '<label class="bsp-field">Chick status<select data-bsp="chick" aria-label="Chick status">' +
      [['mid-hatch', 'Mid-hatch (beak / crack seen)'], ['unknown', 'Unknown — cannot see'],
       ['out-dry', 'Fully out and dry'], ['feeding', 'Out, feeding trips under way']]
        .map(function (o) { return '<option value="' + o[0] + '"' + (state.chick === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="bsp-field">Weather<select data-bsp="weather" aria-label="Weather">' +
      [['unknown', 'Not checked'], ['calm', 'Calm and dry'], ['windy', 'Windy'], ['hot', 'Hot'], ['rain', 'Raining']]
        .map(function (o) { return '<option value="' + o[0] + '"' + (state.weather === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select></label>' +
      '<p class="bsp-line" data-bsp-gone>' + (state.goneSince
        ? 'Dusk gone for <strong>' + fmtDur(goneMinutes()) + '</strong> (timer running).'
        : 'Dusk not marked gone — tap “Dusk left” in the recess tracker when she flies.') + '</p>' +
      '<ul class="bsp-reasons">' + d.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></section>';
    /* Committed timer */
    h += '<section class="bsp-card bsp-timer-card" aria-label="Committed swap timer"><h4>Committed timer</h4>' +
      '<div class="bsp-ring-wrap"><svg class="bsp-ring" viewBox="0 0 120 120" role="img" aria-label="Swap timer ring, target 60 seconds, abort at 120">' +
      '<circle class="bsp-ring-bg" cx="60" cy="60" r="52"></circle>' +
      '<circle class="bsp-ring-fg" data-bsp-ring cx="60" cy="60" r="52"></circle></svg>' +
      '<div class="bsp-ring-centre"><span class="bsp-elapsed" data-bsp-elapsed aria-live="off">0s</span>' +
      '<span class="bsp-ring-note" data-bsp-note>target &lt;60s · abort 120s</span></div></div>' +
      '<div class="bsp-row"><button type="button" class="bsp-btn bsp-btn-primary" data-bsp="timer-start">I\'m committed — start</button>' +
      '<button type="button" class="bsp-btn" data-bsp="timer-done" disabled>Done — swapped</button>' +
      '<button type="button" class="bsp-btn bsp-btn-danger" data-bsp="timer-abort" disabled>Abort — walk away</button></div>' +
      '<p class="bsp-line" data-bsp-timer-msg role="status">Start only when your hands are on the camera. Haptic ticks at 30, 60 and 120 seconds.</p></section>';
    /* Recess tracker */
    h += '<section class="bsp-card" aria-label="Recess tracker"><h4>Recess tracker</h4>' +
      '<div class="bsp-row"><button type="button" class="bsp-btn" data-bsp="left-now">Dusk left — now</button>' +
      '<button type="button" class="bsp-btn" data-bsp="back-now">Dusk back — now</button></div><ul class="bsp-log">';
    state.recesses.slice().reverse().forEach(function (r) {
      h += '<li><strong>' + esc(r.left.replace('T', ' ')) + '</strong> → ' +
        esc(r.back ? r.back.replace('T', ' ') : 'still out') +
        (r.approx ? ' <span class="bsp-approx">approx</span>' : '') +
        ' · ' + fmtDur(recessMins(r)) + (r.note ? '<br><span class="bsp-note">' + esc(r.note) + '</span>' : '') + '</li>';
    });
    h += '</ul></section>';
    /* Battery log + safety */
    h += '<section class="bsp-card" aria-label="Battery log and safety rules"><h4>Battery log</h4><ul class="bsp-log">';
    state.batteryLog.slice().reverse().forEach(function (b) {
      h += '<li><strong>' + esc(b.date) + '</strong>' + (b.note ? ' — ' + esc(b.note) : '') + '</li>';
    });
    h += '</ul><button type="button" class="bsp-btn" data-bsp="record-swap">Record a swap today</button>' +
      '<h4 class="bsp-safety-h">Safety rules</h4><ul class="bsp-safety">' +
      '<li>Camera is above the nest: never reach over a mid-hatch chick.</li>' +
      '<li>No touching the fern or nest. In, swap, out — under 60 seconds.</li>' +
      '<li>Not done by 120 seconds: put it back as it was and walk away.</li>' +
      '<li>Dusk returns or alarms: stop immediately, leave, try next recess.</li>' +
      '<li>Goal: she returns to a nest that looks like nobody was ever there.</li></ul></section>';
    h += '</div>';
    return h;
  }

  var panel = null, fullMode = false;
  function render() {
    if (!panel) return;
    var wasRunning = timer.running;
    panel.innerHTML = panelHTML(fullMode);
    wire();
    if (wasRunning) { /* keep timer UI alive across re-renders */
      var s = panel.querySelector('[data-bsp="timer-start"]');
      var dn = panel.querySelector('[data-bsp="timer-done"]');
      var ab = panel.querySelector('[data-bsp="timer-abort"]');
      if (s) s.disabled = true; if (dn) dn.disabled = false; if (ab) ab.disabled = false;
      tickTimer();
    }
  }

  function setTimerMsg(msg) {
    var el = panel && panel.querySelector('[data-bsp-timer-msg]');
    if (el) el.textContent = msg;
  }
  function tickTimer() {
    if (!timer.running || !panel) return;
    var elapsed = (Date.now() - timer.startedAt) / 1000;
    var ring = panel.querySelector('[data-bsp-ring]');
    var label = panel.querySelector('[data-bsp-elapsed]');
    var note = panel.querySelector('[data-bsp-note]');
    var C = 2 * Math.PI * 52;
    if (ring) {
      ring.style.strokeDasharray = C.toFixed(1);
      ring.style.strokeDashoffset = (C * (1 - Math.min(1, elapsed / ABORT_S))).toFixed(1);
      ring.classList.toggle('bsp-ring-over', elapsed > TARGET_S);
      ring.classList.toggle('bsp-ring-abort', elapsed >= ABORT_S);
    }
    if (label) label.textContent = Math.floor(elapsed) + 's';
    [30, 60, 120].forEach(function (mark) {
      if (elapsed >= mark && !timer.fired[mark]) {
        timer.fired[mark] = true; haptic(mark >= 120 ? 'alert' : 'tap');
        if (note) note.textContent = mark === 30 ? '30s — halfway to target'
          : mark === 60 ? '60s — target passed, wrap up now' : '120s — ABORT. Walk away.';
        if (mark === 120) setTimerMsg('120 seconds. Abort now: put it back as it was and walk away. Next recess.');
      }
    });
    if (elapsed >= ABORT_S + 30) stopTimer();
  }
  function stopTimer() { timer.running = false; if (timer.raf) cancelAnimationFrame(timer.raf); if (timer.interval) { clearInterval(timer.interval); timer.interval = 0; } }

  function wire() {
    if (!panel) return;
    panel.querySelectorAll('[data-bsp-check]').forEach(function (box) {
      box.addEventListener('change', function () {
        state.checks[box.getAttribute('data-bsp-check')] = !!box.checked;
        save(state); haptic('tap'); render();
      });
    });
    var chickSel = panel.querySelector('[data-bsp="chick"]');
    if (chickSel) chickSel.addEventListener('change', function () { state.chick = chickSel.value; save(state); render(); });
    var wxSel = panel.querySelector('[data-bsp="weather"]');
    if (wxSel) wxSel.addEventListener('change', function () { state.weather = wxSel.value; save(state); render(); });
    panel.querySelectorAll('[data-bsp]').forEach(function (btn) {
      if (btn.tagName === 'SELECT') return;
      btn.addEventListener('click', function () {
        var action = btn.getAttribute('data-bsp');
        var now = melbNow();
        if (action === 'reset-checks') { state.checks = {}; save(state); haptic('tap'); render(); }
        else if (action === 'left-now') {
          state.goneSince = Date.now();
          state.recesses.push({ left: now.date + 'T' + now.time, back: null, approx: false, note: 'Logged live in OrnOps.' });
          save(state); haptic('tap'); render();
        } else if (action === 'back-now') {
          var open = null;
          for (var i = state.recesses.length - 1; i >= 0; i--) if (!state.recesses[i].back) { open = state.recesses[i]; break; }
          if (open) open.back = now.date + 'T' + now.time;
          else state.recesses.push({ left: now.date + 'T' + now.time, back: now.date + 'T' + now.time, approx: true, note: 'Back logged without a left time.' });
          state.goneSince = null; save(state); haptic('tap'); render();
        } else if (action === 'record-swap') {
          state.batteryLog.push({ date: now.date, note: 'Swap recorded in OrnOps at ' + now.time + ' (Melbourne).' });
          save(state); haptic('confirm'); render();
        } else if (action === 'timer-start') {
          timer.running = true; timer.startedAt = Date.now(); timer.fired = {};
          haptic('tap'); render();
          setTimerMsg('Committed. Swap now — target under 60 seconds.');
          tickTimer();
          if (timer.interval) clearInterval(timer.interval);
          timer.interval = setInterval(tickTimer, 200);
        } else if (action === 'timer-done') {
          var secs = Math.round((Date.now() - timer.startedAt) / 1000);
          stopTimer();
          state.swaps.push({ date: now.date, time: now.time, seconds: secs, outcome: 'done' });
          state.batteryLog.push({ date: now.date, note: 'Swap completed in ' + secs + 's at ' + now.time + ' (Melbourne).' });
          save(state); haptic('confirm'); render();
          setTimerMsg('Done in ' + secs + ' seconds. Logged. Walk away quietly and let Dusk settle.');
        } else if (action === 'timer-abort') {
          var secsA = Math.round((Date.now() - timer.startedAt) / 1000);
          stopTimer();
          state.swaps.push({ date: now.date, time: now.time, seconds: secsA, outcome: 'aborted' });
          save(state); haptic('alert'); render();
          setTimerMsg('Aborted at ' + secsA + ' seconds. Good call — walk away, try next recess.');
        }
      });
    });
  }

  function mount() {
    try {
      if (document.getElementById('batterySwapPanel')) return;
      fullMode = /\/ornops(\/|$)/.test(location.pathname);
      panel = document.createElement('section');
      panel.id = 'batterySwapPanel';
      panel.className = 'bsp-panel' + (fullMode ? '' : ' bsp-summary') + (reducedMotion() ? ' bsp-still' : '');
      panel.setAttribute('aria-label', 'Battery swap plan for the nest camera');
      var anchor = document.getElementById('livePredictionsPanel') ||
                   document.getElementById('hatchCountdownCard');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(panel, anchor.nextSibling);
      else {
        var work = document.getElementById('work') || document.querySelector('main') || document.body;
        if (!work) return;
        work.appendChild(panel);
      }
      render();
      /* Keep "gone for" + verdict fresh while a recess is running. */
      setInterval(function () { if (state.goneSince && !timer.running) render(); }, 30000);
    } catch (e) { /* guarded: never break the host app */ }
  }

  window.SuiteBatterySwap = {
    version: VERSION, decide: decide, checks: CHECKS,
    targetSeconds: TARGET_S, abortSeconds: ABORT_S,
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    refresh: render
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
