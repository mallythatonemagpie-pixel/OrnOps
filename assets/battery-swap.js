/* OrnOps x WeatherOps v17.3.5.0 — Battery Swap Plan (additive, guarded)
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
  var VERSION = '17.3.5.0';
  var KEY = 'suitehub_battery_swap_v1';
  var TARGET_S = 60, ABORT_S = 120;

  var CHECKS = [
    { id: 'batteries', label: 'Fresh pair in hand: 2× AA 1.5V lithium (Energizer Ultimate Lithium L91) — NOT rechargeable — plus a flat opening tool' },
    { id: 'practised', label: 'Practised the Blink Outdoor 2K+ swap on the ground first (slide off mount, notch, snap-click)' },
    { id: 'chick-out', label: 'Chick fully out and dry — NOT mid-hatch' },
    { id: 'gone', label: 'Watched 2–3 minutes: Dusk properly gone, not on a nearby branch' },
    { id: 'quiet', label: 'Quiet approach planned: slide camera off mount above nest, step back away from nest to swap, no touching fern' },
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
          note: 'Henry: left around 10:30ish, back nearing 10:40 (photo). About a 10-minute recess.' },
        { left: '2027-01-01T15:28', back: '2027-01-01T15:45', approx: true,
          note: 'Henry: Dusk away by about 15:28, camera batteries swapped about 15:34, Dusk back about 15:45 and resettled.' },
        { left: '2027-01-01T16:54', back: '2027-01-01T17:00', approx: true,
          note: 'Henry: blind opened about 16:54, Dusk flew off; back in nest at 17:00.' }
      ],
      batteryLog: [
        { date: '2026-12-28', note: 'Henry replaced the nest camera battery (morning, incubation day 8).' },
        { date: '2027-01-01', note: 'Henry swapped the Blink Outdoor 2K+ batteries about 15:34 during a Dusk recess; camera back online, Dusk back about 15:45. Chick not confirmed out.' }
      ],
      swaps: [], practiceBest: null, practiceRuns: 0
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
      /* v17.3.5.0: merge genuine 1 Jan swap/recess facts into existing
         state once (insert-only-missing, Henry's own entries untouched). */
      d.batteryLog.forEach(function (b) {
        if (!s.batteryLog.some(function (x) { return x && x.date === b.date && x.note === b.note; }))
          s.batteryLog.push(b);
      });
      d.recesses.forEach(function (r) {
        if (!s.recesses.some(function (x) { return x && x.left === r.left; }))
          s.recesses.push(r);
      });
      if (!Array.isArray(s.swaps)) s.swaps = [];
      if (typeof s.practiceBest !== 'number') s.practiceBest = null;
      if (typeof s.practiceRuns !== 'number') s.practiceRuns = 0;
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
  save(state); /* persist seed/merge (v17.3.5.0 swap log) even before first tap */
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
    h += '<div class="bsp-head"><div><h3>🔋 Battery Swap Studio</h3>' +
      '<p class="bsp-sub">Blink Outdoor 2K+ above the nest — 2× AA 1.5V lithium (L91). Rehearse the exact swap in 3D, protect the chick.</p></div>' +
      '<span class="bsp-verdict bsp-' + verdictCls + '" role="status" aria-label="Go no-go verdict: ' + d.verdict + '">' + d.verdict + '</span></div>';
    if (!full) {
      h += '<p class="bsp-line">Last battery change: <strong>' + esc(lastBatt.date) + '</strong>. ' +
        'Latest recess: ' + esc(lastRecess.left.slice(5).replace('T', ' ')) + ' → ' +
        esc(lastRecess.back ? lastRecess.back.slice(11) : 'still out') +
        (lastRecess.approx ? ' (approx)' : '') + ', ' + fmtDur(recessMins(lastRecess)) + '.</p>' +
        '<p class="bsp-line">Target under 60 seconds at the camera, hard abort at 120. Never mid-hatch.</p>' +
        '<p class="bsp-line">🎬 Blink Outdoor 2K+ exact-match Studio in OrnOps — 2× AA lithium L91, slide-off mount, back-cover notch, snap-click seal, app check' +
        (state.practiceBest ? ' (your best: ' + state.practiceBest.toFixed(1) + 's)' : '') + '.</p>' +
        '<a class="bsp-btn bsp-btn-primary" href="./ornops/#batterySwapPanel">Open the full plan in OrnOps</a>';
      return h;
    }
    h += studioHTML();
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
      '<li>Blink Outdoor 2K+: TWO AA 1.5V lithium cells only (L91 recommended), never rechargeables.</li>' +
      '<li>Snap the back cover firmly until it clicks — that click is the weather seal.</li>' +
      '<li>Camera comes off the mount above the nest: step back away from the nest to swap, never fumble over the nest, remount at the same angle.</li>' +
      '<li>Goal: she returns to a nest that looks like nobody was ever there.</li></ul></section>';
    h += '</div>';
    return h;
  }

  /* ---- Battery Swap Studio (v17.3.5.0) Blink Outdoor 2K+ exact match: 3D scene, rehearsal, practice ----
     Pure CSS 3D + inline SVG, no libraries, offline-safe. The camera and
     Henry's camera confirmed Blink Outdoor 2K+: TWO AA 1.5V lithium (L91), slide off ball-joint mount, flat tool in back-cover notch, snap-click weather seal. */
  var STEPS = [
    { id: 'watch', chip: '1 Watch', check: 'gone',
      caption: 'Step 1 — Watch 2–3 minutes. Dusk properly gone, not on a nearby branch. Chick fully out and dry — never mid-hatch. Fresh pair of AA lithium L91 cells and flat opening tool in hand.',
      scene: { door: 0, oldOut: 0, newIn: 0, led: false, alarm: false, zoom: 1, offMount: 0, tool: 0, app: false } },
    { id: 'slide-off', chip: '2 Slide off mount', check: 'quiet',
      caption: 'Step 2 — Approach quietly, no touching the fern. Carefully slide the Blink Outdoor 2K+ off its ball-joint mount above the nest, then step back away from the nest to swap batteries — never fumble over the nest. Committed timer starts: target under 60 seconds.',
      scene: { door: 0, oldOut: 0, newIn: 0, led: false, alarm: false, zoom: 1.07, offMount: 1, tool: 0, app: false } },
    { id: 'notch', chip: '3 Tool in notch', check: 'practised',
      caption: 'Step 3 — Stepped back away from the nest: flat opening tool into the notch at the bottom of the back cover. Gently pry and twist until the cover pops off. No forcing, no sharp edges.',
      scene: { door: 1, oldOut: 0, newIn: 0, led: false, alarm: false, zoom: 1.07, offMount: 1, tool: 1, app: false } },
    { id: 'old-out', chip: '4 Old pair out', check: 'practised',
      caption: 'Step 4 — Still stepped back: note the +/− polarity marks, then lift the old pair of AA cells out. Pocket them, nothing dropped into the fern.',
      scene: { door: 1, oldOut: 1, newIn: 0, led: false, alarm: false, zoom: 1.07, offMount: 1, tool: 0, app: false } },
    { id: 'new-in', chip: '5 New pair in +/−', check: 'batteries',
      caption: 'Step 5 — Fresh pair in: 2× AA 1.5V lithium (Energizer Ultimate Lithium L91), NOT rechargeable. Match + to + and − to −, both cells seated flat.',
      scene: { door: 1, oldOut: 1, newIn: 1, led: false, alarm: false, zoom: 1.07, offMount: 1, tool: 0, app: false } },
    { id: 'snap', chip: '6 Snap-click seal', check: 'practised',
      caption: 'Step 6 — Back cover on and pressed firmly until it clicks. That snap-click is the weather seal — no click, no seal.',
      scene: { door: 0, oldOut: 1, newIn: 1, led: true, alarm: false, zoom: 1.07, offMount: 1, tool: 0, app: false } },
    { id: 'remount', chip: '7 Slide back on', check: 'quiet',
      caption: 'Step 7 — Step in once, slide the camera back onto the ball-joint mount above the nest until seated, remounted at the same angle as before.',
      scene: { door: 0, oldOut: 1, newIn: 1, led: true, alarm: false, zoom: 1.03, offMount: 0, tool: 0, app: false } },
    { id: 'app-check', chip: '8 Blink app check', check: 'abort',
      caption: 'Step 8 — Walk away quietly, then check the Blink app: camera back online within about 30 seconds to 1 minute.',
      scene: { door: 0, oldOut: 1, newIn: 1, led: true, alarm: false, zoom: 1, offMount: 0, tool: 0, app: true } },
    { id: 'abort', chip: '⚠ Abort path', check: 'abort',
      caption: 'Abort path — Dusk returns, alarms, or 120 seconds hits: stop, cover back on / camera back as it was, walk away. Next recess.',
      scene: { door: 0.4, oldOut: 0.4, newIn: 0, led: false, alarm: true, zoom: 1, offMount: 0.4, tool: 0, app: false } }
  ];
  var PRACTICE = [
    { id: 'watch', label: '👀 Watch 2–3 min', step: 0 },
    { id: 'slide-off', label: '📷 Slide off mount', step: 1 },
    { id: 'notch', label: '🪛 Tool in notch', step: 2 },
    { id: 'old-out', label: '🪫 Old pair out', step: 3 },
    { id: 'new-in', label: '🔋 New L91 pair +/−', step: 4 },
    { id: 'snap', label: '🔒 Snap-click seal', step: 5 },
    { id: 'remount', label: '🎯 Slide back on', step: 6 },
    { id: 'app-check', label: '📱 Blink app check', step: 7 }
  ];
  var studio = {
    rotX: -12, rotY: -18, explode: 0, auto: false, step: 0, playing: false,
    scene: { door: 0, oldOut: 0, newIn: 0, led: false, alarm: false, zoom: 1, offMount: 0, tool: 0, app: false },
    playTimer: 0, autoTimer: 0, practiceTimer: 0,
    practice: { active: false, idx: 0, startedAt: 0, drillAt: -1, drill: false, msg: '' }
  };

  /* ---- Studio sound effects (v17.3.5.0, Henry: "That'll make me a bit
     more happier") — WebAudio synthesized, no files, offline. Default on,
     toggle persisted; only ever starts after a user tap (autoplay policy /
     iPhone Safari unlock). Respects shared volume/mute, eco, quiet hours,
     reduced motion and tab visibility. ---- */
  var SOUND_KEY = 'suitehub_battery_swap_sound_v1';
  var audioCtx = null, soundUnlocked = false, lastSfx = '';
  function soundOn() {
    try { return localStorage.getItem(SOUND_KEY) !== '0'; } catch (e) { return true; }
  }
  function sfxVolume() {
    try {
      var raw = localStorage.getItem('suitehub_sfx_volume_v1');
      var v = Number(raw);
      if (raw !== null && isFinite(v) && v >= 0 && v <= 1) return v;
    } catch (e) {}
    return 0.85;
  }
  function quietHoursNow() {
    try {
      var sfxQuiet = localStorage.getItem('suitehub_sfx_quiet_mute_v1') === '1';
      var hapQuiet = localStorage.getItem('suitehub_haptics_quiet_mute_v1') === '1';
      if (!sfxQuiet && !hapQuiet) return false;
      var hr = Number(new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Melbourne', hour: '2-digit', hour12: false
      }).format(new Date()));
      return hr >= 22 || hr < 7;
    } catch (e) { return false; }
  }
  function sfxAllowed() {
    if (!soundOn()) return false;
    try {
      if (localStorage.getItem('suitehub_sfx_mute_v1') === '1') return false;
      if (localStorage.getItem('weatherops_sfx_v15') === '0') return false;
      if (localStorage.getItem('suitehub_eco_v1') === '1') return false;
    } catch (e) {}
    if (reducedMotion()) return false;
    if (quietHoursNow()) return false;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return false;
    return sfxVolume() > 0;
  }
  function unlockAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') {
        var p = audioCtx.resume();
        if (p && p.catch) p.catch(function () {});
      }
      soundUnlocked = true;
      return true;
    } catch (e) { return false; }
  }
  function tone(freq, dur, type, gain, delay, slideTo) {
    var t0 = audioCtx.currentTime + (delay || 0);
    var osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    var peak = Math.max(0.001, Math.min(0.22, gain * sfxVolume()));
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }
  function noiseBurst(dur, freq, gain, delay, slideTo) {
    var t0 = audioCtx.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
    var buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = audioCtx.createBufferSource(); src.buffer = buf;
    var filter = audioCtx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(freq, t0);
    if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, Math.min(0.22, gain * sfxVolume())), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter); filter.connect(g); g.connect(audioCtx.destination);
    src.start(t0);
  }
  function sfx(name) {
    lastSfx = name;
    if (!sfxAllowed() || !soundUnlocked || !audioCtx) return false;
    try {
      if (audioCtx.state === 'suspended') { unlockAudio(); }
      switch (name) {
        case 'watch': tone(520, 0.12, 'sine', 0.07); tone(660, 0.14, 'sine', 0.06, 0.09); break;
        case 'slide-off': noiseBurst(0.28, 500, 0.12, 0, 1600); tone(190, 0.06, 'square', 0.05, 0.24); break;
        case 'notch': tone(320, 0.14, 'sine', 0.13, 0, 95); noiseBurst(0.07, 2200, 0.10); break;
        case 'old-out': tone(145, 0.16, 'triangle', 0.16, 0, 90); noiseBurst(0.09, 700, 0.08); break;
        case 'new-in': tone(175, 0.15, 'triangle', 0.15, 0, 110); tone(880, 0.16, 'sine', 0.08, 0.10); tone(1318, 0.20, 'sine', 0.07, 0.19); break;
        case 'snap': noiseBurst(0.05, 3200, 0.16); tone(230, 0.10, 'triangle', 0.14, 0.02, 150); break;
        case 'remount': noiseBurst(0.26, 1600, 0.11, 0, 520); tone(210, 0.06, 'square', 0.05, 0.22); break;
        case 'app-check': tone(1046, 0.12, 'sine', 0.09); tone(1318, 0.18, 'sine', 0.08, 0.11); break;
        case 'abort': [0, 0.16, 0.32].forEach(function (d) { tone(720, 0.06, 'triangle', 0.06, d); }); break;
        case 'tap': tone(560, 0.07, 'sine', 0.07); break;
        case 'wrong': tone(165, 0.20, 'sawtooth', 0.06, 0, 130); break;
        case 'fanfare': [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.24, 'triangle', 0.11, i * 0.11); }); noiseBurst(0.35, 2600, 0.05, 0.1, 4200); break;
        case 'confirm': tone(659, 0.13, 'sine', 0.09); tone(880, 0.18, 'sine', 0.08, 0.09); break;
        case 'explode': noiseBurst(0.32, 400, 0.12, 0, 2000); tone(300, 0.14, 'sine', 0.08, 0.05, 90); break;
        case 'timer-30': tone(740, 0.08, 'sine', 0.07); break;
        case 'timer-60': tone(740, 0.08, 'sine', 0.07); tone(740, 0.08, 'sine', 0.07, 0.13); break;
        case 'timer-120': [0, 0.15, 0.30, 0.45].forEach(function (d) { tone(700, 0.06, 'triangle', 0.06, d); }); break;
        default: tone(520, 0.08, 'sine', 0.06);
      }
      return true;
    } catch (e) { return false; }
  }
  var STEP_SFX = { watch: 'watch', 'slide-off': 'slide-off', notch: 'notch',
    'old-out': 'old-out', 'new-in': 'new-in', snap: 'snap', remount: 'remount',
    'app-check': 'app-check', abort: 'abort' };

  function cellHTML(kind, i) {
    var pol = i % 2 === 0 ? '+' : '−';
    return '<div class="bsp-cell bsp-cell-' + kind + '" data-bsp-cell="' + kind + i + '" aria-hidden="true">' +
      '<span class="bsp-cell-cap"></span><span class="bsp-cell-label">' +
      (kind === 'old' ? 'OLD' : 'NEW') + ' AA L91</span><span class="bsp-cell-pol">' + pol + '</span></div>';
  }
  function studioHTML() {
    var h = '<section class="bsp-studio" aria-label="Battery Swap Studio: 3D rehearsal">' +
      '<div class="bsp-studio-head"><h4>🎬 Battery Swap Studio</h4>' +
      '<span class="bsp-illus">Blink Outdoor 2K+ · 2× AA 1.5V lithium (L91)</span></div>' +
      '<div class="bsp-stage" data-bsp-stage tabindex="0" role="application" ' +
      'aria-label="3D Blink Outdoor 2K+ battery scene: camera above the staghorn nest, nest below it over the back deck. Dusk appears in view on abort. Drag or use arrow keys to rotate. Press E for exploded view, P to play or pause the rehearsal.">' +
      '<div class="bsp-scene" data-bsp-scene>' +
      '<div class="bsp-deck" aria-hidden="true"><span class="bsp-deck-planks"></span>' +
      '<span class="bsp-deck-rail"></span><span class="bsp-deck-label">back deck</span></div>' +
      '<div class="bsp-fern-decor" aria-hidden="true">🌿</div>' +
      '<div class="bsp-nest" aria-hidden="true"><svg viewBox="0 0 260 150">' +
      '<g fill="none" stroke="#2f7d5b" stroke-width="7" stroke-linecap="round" opacity=".85">' +
      '<path d="M130 140 C90 110 55 105 18 118"/><path d="M130 140 C100 100 70 82 30 78"/>' +
      '<path d="M130 140 C115 95 95 65 62 48"/><path d="M130 140 C145 95 165 65 198 48"/>' +
      '<path d="M130 140 C160 100 190 82 230 78"/><path d="M130 140 C170 110 205 105 242 118"/></g>' +
      '<path d="M78 108 Q130 148 182 108 L172 92 Q130 118 88 92 Z" fill="#5b4632"/>' +
      '<ellipse cx="112" cy="100" rx="13" ry="10" fill="#9fd8c9"/><ellipse cx="132" cy="96" rx="13" ry="10" fill="#b7e6d8"/>' +
      '<ellipse cx="150" cy="101" rx="13" ry="10" fill="#8fd0bd"/>' +
      '<g fill="#6b543a"><circle cx="118" cy="98" r="1.8"/><circle cx="138" cy="94" r="1.8"/><circle cx="146" cy="103" r="1.8"/></g>' +
      '</svg><span class="bsp-nest-label">staghorn nest — do not touch</span></div>' +
      '<div class="bsp-cam" aria-hidden="true">' +
      '<div class="bsp-cam-face bsp-cam-top"></div><div class="bsp-cam-face bsp-cam-side"></div>' +
      '<div class="bsp-cam-face bsp-cam-front"><span class="bsp-lens"></span>' +
      '<span class="bsp-led" data-bsp-led></span><span class="bsp-cam-brand">blink Outdoor 2K+</span>' +
      '<span class="bsp-bay"></span></div>' +
      '<div class="bsp-door" data-bsp-door><span>BACK COVER</span><span class="bsp-notch" aria-hidden="true"></span></div>' +
      '<div class="bsp-mount" data-bsp-mount aria-hidden="true"><span class="bsp-ball"></span><span class="bsp-mount-label">ball-joint mount</span></div>' +
      '<div class="bsp-tool" data-bsp-tool aria-hidden="true">opening tool</div>' +
      '<div class="bsp-app" data-bsp-app hidden>📱 Blink app: camera online ✓</div>' +
      [0, 1].map(function (i) { return cellHTML('old', i); }).join('') +
      [0, 1].map(function (i) { return cellHTML('new', i); }).join('') +
      '</div></div>' +
      '<div class="bsp-dusk" data-bsp-dusk hidden aria-hidden="true">' +
      '<svg viewBox="0 0 120 90"><ellipse cx="58" cy="52" rx="34" ry="22" fill="#3a2e28"/>' +
      '<circle cx="88" cy="34" r="15" fill="#4a3a30"/><path d="M100 32 L118 38 L100 44 Z" fill="#d97706"/>' +
      '<circle cx="92" cy="31" r="3" fill="#fff"/><circle cx="92" cy="31" r="1.6" fill="#111"/>' +
      '<path d="M30 58 L4 78 L38 72 Z" fill="#2b211c"/>' +
      '<path class="bsp-dusk-wing" d="M48 44 Q70 18 92 40 Q66 52 48 44Z" fill="#5b4636"/>' +
      '<path d="M58 72 L56 84 M70 72 L72 84" stroke="#d97706" stroke-width="3" stroke-linecap="round"/></svg>' +
      '<span class="bsp-dusk-label">Dusk returns!</span></div>' +
      '<div class="bsp-alarm" data-bsp-alarm hidden>⚠ DUSK RETURNS — ABORT, WALK AWAY</div>' +
      '<p class="bsp-caption" data-bsp-caption aria-live="polite"></p></div>' +
      '<div class="bsp-row bsp-studio-controls">' +
      '<button type="button" class="bsp-btn bsp-btn-primary" data-bsp-studio="play">▶ Play rehearsal</button>' +
      '<button type="button" class="bsp-btn" data-bsp-studio="auto" aria-pressed="false">⟳ Auto-rotate</button>' +
      '<button type="button" class="bsp-btn" data-bsp-studio="explode">💥 Exploded view</button>' +
      '<button type="button" class="bsp-btn" data-bsp-studio="reset-view">Reset view</button>' +
      '<button type="button" class="bsp-btn" data-bsp-studio="sound" aria-pressed="' + soundOn() + '">' +
      (soundOn() ? '🔊 Sound on' : '🔇 Sound off') + '</button></div>' +
      '<label class="bsp-field bsp-scrub">Exploded amount' +
      '<input type="range" min="0" max="100" value="0" data-bsp-explode aria-label="Exploded view amount"></label>' +
      '<label class="bsp-field bsp-scrub">Rehearsal step' +
      '<input type="range" min="0" max="' + (STEPS.length - 1) + '" step="1" value="0" data-bsp-scrub aria-label="Scrub rehearsal steps"></label>' +
      '<div class="bsp-chips" role="group" aria-label="Rehearsal steps">' +
      STEPS.map(function (s, i) {
        return '<button type="button" class="bsp-chip" data-bsp-step="' + i + '" aria-pressed="' +
          (i === studio.step) + '">' + esc(s.chip) + '</button>';
      }).join('') + '</div>' +
      '<div class="bsp-practice" aria-label="Practice mode">' +
      '<div class="bsp-practice-head"><h5>🏆 Practice mode — ground rehearsal</h5>' +
      '<span class="bsp-best" data-bsp-best>' + bestText() + '</span></div>' +
      '<p class="bsp-line" data-bsp-practice-msg role="status">' + esc(studio.practice.msg ||
        'Timed tap-through of the whole swap. Beat the 60-second target — and watch for the random Dusk-returns abort drill.') + '</p>' +
      '<p class="bsp-practice-clock" data-bsp-practice-clock aria-live="off">0.0s</p>' +
      '<div class="bsp-row"><button type="button" class="bsp-btn bsp-btn-primary" data-bsp-studio="practice-start">' +
      (studio.practice.active ? 'Restart practice' : 'Start practice') + '</button>' +
      '<button type="button" class="bsp-btn bsp-btn-danger bsp-abort-drill" data-bsp-studio="practice-abort">⚠ Abort — walk away</button></div>' +
      '<div class="bsp-targets" data-bsp-targets>' +
      PRACTICE.map(function (t, i) {
        return '<button type="button" class="bsp-target" data-bsp-target="' + i + '">' + esc(t.label) + '</button>';
      }).join('') + '</div></div></section>';
    return h;
  }
  function bestText() {
    return state.practiceBest ? 'Best: ' + state.practiceBest.toFixed(1) + 's · runs: ' + (state.practiceRuns || 0)
      : 'No practice run yet';
  }
  function q(sel) { return panel ? panel.querySelector(sel) : null; }
  function applyScene() {
    if (!panel) return;
    var sceneEl = q('[data-bsp-scene]'), s = studio.scene;
    if (sceneEl) sceneEl.style.transform = 'scale(' + s.zoom + ') rotateX(' + studio.rotX + 'deg) rotateY(' + studio.rotY + 'deg)';
    var door = q('[data-bsp-door]');
    if (door) door.style.transform = 'translateZ(36px) rotateY(' + (-112 * s.door) + 'deg)';
    var led = q('[data-bsp-led]');
    if (led) led.classList.toggle('bsp-led-on', !!s.led);
    var alarm = q('[data-bsp-alarm]');
    if (alarm) alarm.hidden = !s.alarm;
    var stage = q('[data-bsp-stage]');
    if (stage) stage.classList.toggle('bsp-stage-alarm', !!s.alarm);
    var duskEl = q('[data-bsp-dusk]');
    if (duskEl) { duskEl.hidden = !s.alarm; duskEl.classList.toggle('bsp-dusk-in', !!s.alarm); }
    var cam = q('.bsp-cam');
    if (cam) cam.style.transform = 'translate3d(' + ((s.offMount || 0) * 34) + 'px,' + ((s.offMount || 0) * -16) + 'px,' + ((s.offMount || 0) * 26) + 'px)';
    var tool = q('[data-bsp-tool]');
    if (tool) { tool.style.opacity = s.tool ? '1' : '0'; tool.style.transform = 'translate3d(' + ((s.tool || 0) * -18) + 'px,0,60px) rotateZ(-24deg)'; }
    var appEl = q('[data-bsp-app]');
    if (appEl) appEl.hidden = !s.app;
    for (var i = 0; i < 2; i++) {
      var oldC = q('[data-bsp-cell="old' + i + '"]'), newC = q('[data-bsp-cell="new' + i + '"]');
      var baseX = 18, baseY = -14 + i * 27;
      if (oldC) {
        oldC.style.transform = 'translate3d(' + (baseX + s.oldOut * 138) + 'px,' +
          (baseY - s.oldOut * (10 + i * 7)) + 'px,' + (46 + s.oldOut * 30) + 'px) rotateZ(' + (s.oldOut * -14) + 'deg)';
        oldC.style.opacity = s.oldOut >= 1 && s.newIn >= 1 ? '0.25' : '1';
      }
      if (newC) {
        var waitX = -150, inX = baseX;
        var x = waitX + (inX - waitX) * s.newIn;
        newC.style.transform = 'translate3d(' + x + 'px,' + baseY + 'px,46px)';
        newC.style.opacity = s.newIn > 0 ? '1' : '0';
        newC.classList.toggle('bsp-cell-glow', s.newIn > 0.6 && s.door > 0.5);
      }
    }
    var cap = q('[data-bsp-caption]');
    if (cap && !studio.practice.active) cap.textContent = STEPS[studio.step].caption;
    panel.querySelectorAll('[data-bsp-step]').forEach(function (chip, i) {
      chip.classList.toggle('bsp-chip-on', i === studio.step);
      chip.setAttribute('aria-pressed', String(i === studio.step));
    });
    var scrub = q('[data-bsp-scrub]'); if (scrub) scrub.value = studio.step;
    var ex = q('[data-bsp-explode]'); if (ex) ex.value = Math.round(studio.explode * 100);
    var autoBtn = q('[data-bsp-studio="auto"]');
    if (autoBtn) autoBtn.setAttribute('aria-pressed', String(studio.auto));
    var playBtn = q('[data-bsp-studio="play"]');
    if (playBtn) playBtn.textContent = studio.playing ? '⏸ Pause rehearsal' : '▶ Play rehearsal';
    /* Checklist sync: highlight the checklist row this step belongs to. */
    panel.querySelectorAll('[data-bsp-check]').forEach(function (box) {
      var label = box.closest ? box.closest('label') : null;
      if (label) label.classList.toggle('bsp-check-sync',
        box.getAttribute('data-bsp-check') === STEPS[studio.step].check);
    });
    syncPracticeUI();
  }
  function setStep(i, silent) {
    studio.step = Math.max(0, Math.min(STEPS.length - 1, i));
    studio.scene = JSON.parse(JSON.stringify(STEPS[studio.step].scene));
    studio.explode = studio.scene.door;
    if (!silent) { haptic(STEPS[studio.step].id === 'abort' ? 'alert' : 'tap'); sfx(STEP_SFX[STEPS[studio.step].id] || 'tap'); }
    applyScene();
  }
  function setExplode(t) {
    studio.explode = Math.max(0, Math.min(1, t));
    studio.scene = { door: studio.explode, oldOut: studio.explode,
      newIn: studio.explode * 0.45, led: false, alarm: false, zoom: 1, offMount: studio.explode, tool: studio.explode, app: false };
    applyScene();
  }
  function stopPlay() {
    studio.playing = false;
    if (studio.playTimer) { clearInterval(studio.playTimer); studio.playTimer = 0; }
  }
  function togglePlay() {
    if (studio.playing) { stopPlay(); applyScene(); return; }
    if (reducedMotion()) { setStep((studio.step + 1) % STEPS.length); return; }
    studio.playing = true; haptic('tap'); applyScene();
    studio.playTimer = setInterval(function () {
      if (!panel || !document.body.contains(panel)) { stopPlay(); return; }
      if (studio.step >= STEPS.length - 1) { stopPlay(); applyScene(); return; }
      setStep(studio.step + 1);
    }, 2400);
  }
  function setAuto(on) {
    studio.auto = !!on && !reducedMotion();
    if (studio.autoTimer) { clearInterval(studio.autoTimer); studio.autoTimer = 0; }
    if (studio.auto) {
      studio.autoTimer = setInterval(function () {
        if (!panel || !document.body.contains(panel) || document.hidden) return;
        studio.rotY = (studio.rotY + 0.7) % 360; applyScene();
      }, 50);
    }
    applyScene();
  }
  function confetti() {
    var stage = q('[data-bsp-stage]'); if (!stage || reducedMotion()) return;
    for (var i = 0; i < 26; i++) {
      var p = document.createElement('span');
      p.className = 'bsp-confetti';
      p.style.left = (8 + Math.random() * 84) + '%';
      p.style.background = ['#6ee7b7', '#fcd34d', '#7dd3fc', '#f9a8d4'][i % 4];
      p.style.animationDelay = (Math.random() * 0.25) + 's';
      stage.appendChild(p);
      (function (el) { setTimeout(function () { el.remove(); }, 1600); })(p);
    }
  }
  function syncPracticeUI() {
    if (!panel) return;
    var msg = q('[data-bsp-practice-msg]');
    if (msg && studio.practice.msg) msg.textContent = studio.practice.msg;
    var best = q('[data-bsp-best]'); if (best) best.textContent = bestText();
    panel.querySelectorAll('[data-bsp-target]').forEach(function (btn, i) {
      btn.classList.toggle('bsp-target-next', studio.practice.active && i === studio.practice.idx && !studio.practice.drill);
      btn.classList.toggle('bsp-target-done', studio.practice.active && i < studio.practice.idx);
      btn.disabled = !studio.practice.active;
    });
    var abortBtn = q('[data-bsp-studio="practice-abort"]');
    if (abortBtn) abortBtn.classList.toggle('bsp-abort-live', !!studio.practice.drill);
  }
  function practiceClock() {
    var el = q('[data-bsp-practice-clock]');
    if (el && studio.practice.active)
      el.textContent = ((Date.now() - studio.practice.startedAt) / 1000).toFixed(1) + 's / 60s target';
  }
  function endPractice(msg, success) {
    studio.practice.active = false; studio.practice.drill = false;
    studio.practice.msg = msg;
    if (studio.practiceTimer) { clearInterval(studio.practiceTimer); studio.practiceTimer = 0; }
    haptic(success ? 'confirm' : 'alert');
    if (success) { confetti(); sfx('fanfare'); } else sfx('wrong');
    applyScene();
  }
  function startPractice() {
    stopPlay();
    studio.practice = { active: true, idx: 0, startedAt: Date.now(),
      drillAt: Math.random() < 0.55 ? 2 + Math.floor(Math.random() * 4) : -1,
      drill: false, msg: 'Go! Tap each step in order. If Dusk returns, hit Abort instead.' };
    setStep(0, true); haptic('tap');
    if (studio.practiceTimer) clearInterval(studio.practiceTimer);
    studio.practiceTimer = setInterval(practiceClock, 100);
    practiceClock(); applyScene();
  }
  function practiceTap(i) {
    var pr = studio.practice;
    if (!pr.active) return;
    if (pr.drill) {
      endPractice('✗ Dusk had returned — that tap would have flushed her. Drill failed: Abort first, always. Run it again.', false);
      setStep(8, true); return;
    }
    if (i !== pr.idx) {
      sfx('wrong'); pr.msg = 'Wrong step — next is “' + PRACTICE[pr.idx].label + '”. Clock is still running!';
      haptic('alert'); applyScene(); return;
    }
    pr.idx++; haptic('tap'); sfx(STEP_SFX[PRACTICE[i].id] || 'tap');
    setStep(PRACTICE[i].step, true);
    if (pr.idx >= PRACTICE.length) {
      var secs = (Date.now() - pr.startedAt) / 1000;
      state.practiceRuns = (state.practiceRuns || 0) + 1;
      if (!state.practiceBest || secs < state.practiceBest) state.practiceBest = Math.round(secs * 10) / 10;
      save(state);
      var grade = secs < 12 ? 'S — lightning, calm hands' : secs < 25 ? 'A — well under target'
        : secs < 60 ? 'B — under the 60s target' : 'C — over target, practise more';
      endPractice('🏆 Swap rehearsed in ' + secs.toFixed(1) + 's (target <60s). Grade ' + grade +
        '. Best: ' + state.practiceBest.toFixed(1) + 's.', secs < 60);
      return;
    }
    if (pr.idx === pr.drillAt) {
      pr.drill = true;
      pr.msg = '⚠ DUSK RETURNS! Alarm calls — hit ABORT now, not the next step!';
      studio.scene.alarm = true; haptic('alert'); sfx('abort');
    } else {
      pr.msg = 'Good. Next: ' + PRACTICE[pr.idx].label;
    }
    applyScene();
  }
  function practiceAbort() {
    var pr = studio.practice;
    if (!pr.active) { studio.practice.msg = 'Start a practice run first — Abort is for the drill.'; applyScene(); return; }
    var secs = (Date.now() - pr.startedAt) / 1000;
    if (pr.drill) {
      state.practiceRuns = (state.practiceRuns || 0) + 1; save(state);
      setStep(8, true);
      endPractice('✅ Perfect abort at ' + secs.toFixed(1) + 's. That is exactly right: walk away, try next recess. Dusk keeps her nest.', true);
    } else {
      endPractice('Aborted at ' + secs.toFixed(1) + 's with no alarm. Safe, but the swap did not happen — run it again.', false);
    }
  }
  function wireStudio() {
    if (!panel || !fullMode) return;
    panel.addEventListener('pointerdown', unlockAudio);
    var stage = q('[data-bsp-stage]');
    if (stage) {
      var drag = null;
      stage.addEventListener('pointerdown', function (e) {
        drag = { x: e.clientX, y: e.clientY, rotX: studio.rotX, rotY: studio.rotY };
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      });
      stage.addEventListener('pointermove', function (e) {
        if (!drag) return;
        studio.rotY = drag.rotY + (e.clientX - drag.x) * 0.45;
        studio.rotX = Math.max(-55, Math.min(35, drag.rotX - (e.clientY - drag.y) * 0.35));
        applyScene();
      });
      ['pointerup', 'pointercancel'].forEach(function (ev) {
        stage.addEventListener(ev, function () { drag = null; });
      });
      stage.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowLeft') studio.rotY -= 8;
        else if (k === 'ArrowRight') studio.rotY += 8;
        else if (k === 'ArrowUp') studio.rotX = Math.max(-55, studio.rotX - 6);
        else if (k === 'ArrowDown') studio.rotX = Math.min(35, studio.rotX + 6);
        else if (k === 'e' || k === 'E') { setExplode(studio.explode > 0.5 ? 0 : 1); haptic('tap'); return; }
        else if (k === 'p' || k === 'P') { togglePlay(); return; }
        else return;
        e.preventDefault(); applyScene();
      });
    }
    panel.querySelectorAll('[data-bsp-studio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        unlockAudio();
        var a = btn.getAttribute('data-bsp-studio');
        if (a === 'sound') {
          try { localStorage.setItem(SOUND_KEY, soundOn() ? '0' : '1'); } catch (e) {}
          btn.setAttribute('aria-pressed', String(soundOn()));
          btn.textContent = soundOn() ? '🔊 Sound on' : '🔇 Sound off';
          if (soundOn()) sfx('confirm');
          return;
        }
        if (a === 'play') togglePlay();
        else if (a === 'auto') { setAuto(!studio.auto); haptic('tap'); }
        else if (a === 'explode') { stopPlay(); setExplode(studio.explode > 0.5 ? 0 : 1); haptic('tap'); sfx('explode'); }
        else if (a === 'reset-view') { studio.rotX = -12; studio.rotY = -18; setStep(0); }
        else if (a === 'practice-start') startPractice();
        else if (a === 'practice-abort') practiceAbort();
      });
    });
    panel.querySelectorAll('[data-bsp-step]').forEach(function (chip, i) {
      chip.addEventListener('click', function () { stopPlay(); setStep(i); });
    });
    panel.querySelectorAll('[data-bsp-target]').forEach(function (btn, i) {
      btn.addEventListener('click', function () { practiceTap(i); });
    });
    var ex = q('[data-bsp-explode]');
    if (ex) ex.addEventListener('input', function () { stopPlay(); setExplode(ex.value / 100); });
    var scrub = q('[data-bsp-scrub]');
    if (scrub) scrub.addEventListener('input', function () { stopPlay(); setStep(parseInt(scrub.value, 10) || 0); });
    applyScene();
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
        timer.fired[mark] = true; haptic(mark >= 120 ? 'alert' : 'tap'); sfx('timer-' + mark);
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
    wireStudio();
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
    camera: { model: 'Blink Outdoor 2K+', cells: 2, cellType: 'AA 1.5V lithium (Energizer Ultimate Lithium L91)', rechargeable: false },
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    refresh: render,
    studio: { steps: STEPS, practice: PRACTICE, setStep: setStep, setExplode: setExplode,
      sceneState: function () { return JSON.parse(JSON.stringify(studio.scene)); },
      stepIndex: function () { return studio.step; }, sfx: sfx, soundOn: soundOn,
      sfxAllowed: sfxAllowed, unlockAudio: unlockAudio, lastSfx: function () { return lastSfx; } }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
