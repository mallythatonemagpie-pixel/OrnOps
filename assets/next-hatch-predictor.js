/* OrnOps x WeatherOps v17.3.2.1 — Next Hatch Predictor (additive, guarded)
   Henry's ask: "Is there a module where it predicts when the next hatch
   will be?" — approved "Go ahead".

   Transparent rule-based estimate for Nest #1, per Egg 1 / 2 / 3:
     - Laid 18 / 19 / 20 Dec 2026, steady incubation from 20 Dec 2026.
       Blackbird incubation is about 12-14 days, so the hatch window is
       1-3 Jan 2027.
     - Hatch order usually follows laying order, but incubation began
       gradually before the last egg, so the spread is compressed:
       modelled here as roughly 12 hours between eggs (estimate).
     - Anchored on Henry's genuine 1 Jan observations: hatching first
       seen 08:30, beak poking ~09:06, crack line on the bottom egg
       09:12 (which numbered egg is UNKNOWN), chick still not confirmed
       out at the 17:18 check. Pipping-to-out typically takes hours,
       sometimes about a day, so the first completion window is centred
       on 1 Jan afternoon to 2 Jan morning.
     - Dusk's recesses (about 10:30-10:40, ~15:28-15:45 during the
       camera battery swap, ~16:54-17:00 blind scare, off at the 17:18
       check) are context, not a delay input: short recesses are normal
       and she returned and resettled each time she was seen back.

   Henry can tap signs per egg (pip seen / crack / chick out / shell
   removed); taps persist in suitehub_next_hatch_v1 and recalculate the
   windows. Taps are Henry's reports, shown as such. Predictions are
   labelled "Prediction, not an observation" and are never written to
   the observation register. window.SuiteNextHatch.predictAt(ms, inputs)
   is the pure engine, exposed for mocked-time testing. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteNextHatch) return;

  var VERSION = '17.3.2.1';
  var KEY = 'suitehub_next_hatch_v1';
  var HOUR = 3600000;

  /* Melbourne wall time -> epoch. January is AEDT (UTC+11); the hatch
     window this module models sits entirely in AEDT. */
  function melbEpoch(date, time) {
    var d = date.split('-'), t = (time || '00:00').split(':');
    return Date.UTC(+d[0], +d[1] - 1, +d[2], +t[0] - 11, +t[1] || 0);
  }
  function melbParts(ms) {
    try {
      var f = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit',
        day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date(ms));
      var p = {};
      f.forEach(function (x) { p[x.type] = x.value; });
      return { date: p.year + '-' + p.month + '-' + p.day,
               hour: parseInt(p.hour, 10) % 24, minute: parseInt(p.minute, 10) };
    } catch (e) {
      var d = new Date(ms + 11 * HOUR);
      return { date: d.toISOString().slice(0, 10), hour: d.getUTCHours(), minute: d.getUTCMinutes() };
    }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(ms) {
    var p = melbParts(ms);
    var d = new Date(Date.parse(p.date + 'T00:00:00Z'));
    return DAYS[d.getUTCDay()] + ' ' + (+p.date.slice(8, 10)) + ' ' +
      MONTHS[+p.date.slice(5, 7) - 1] + ' ' + pad(p.hour) + ':' + pad(p.minute);
  }
  function fmtRange(a, b) {
    var pa = melbParts(a), pb = melbParts(b);
    if (pa.date === pb.date) return fmt(a) + '–' + pad(pb.hour) + ':' + pad(pb.minute);
    return fmt(a) + ' – ' + fmt(b);
  }
  function fmtDur(ms) {
    var mins = Math.round(Math.abs(ms) / 60000);
    if (mins < 60) return mins + ' min';
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h < 48) return h + 'h' + (m ? ' ' + m + 'm' : '');
    return Math.floor(h / 24) + 'd ' + (h % 24) + 'h';
  }

  var FACTS = [
    { when: '1 Jan 08:30', text: 'Hatching first seen, Dusk off nest' },
    { when: '1 Jan ~09:06', text: 'Beak poking out of an egg (Henry thinks)' },
    { when: '1 Jan 09:12', text: 'Crack line on the bottom egg — which numbered egg is unknown' },
    { when: '1 Jan ~15:34', text: 'Camera batteries swapped during a Dusk recess; camera back online' },
    { when: '1 Jan ~15:45', text: 'Dusk back in nest and resettled' },
    { when: '1 Jan 17:00', text: 'Dusk back in nest after the ~16:54 blind scare' },
    { when: '1 Jan 17:18', text: 'No Dusk in nest at check; chick still not confirmed out' }
  ];
  var SIGNS = [
    'Dusk standing and looking down under herself again and again',
    'Shell being carried away, or shell fragments being eaten',
    'Kestrel arriving with food in his beak',
    'Soft cheeping from the nest',
    'A wet, pink chick visible when Dusk shifts'
  ];

  /* Base completion windows (Melbourne). Egg 1 centred on the observed
     1 Jan pip; later eggs offset ~12 h each (compressed asynchrony). */
  var EGGS = [
    { n: 1, laidLabel: '18 Dec 2026', confidence: 'Medium',
      earliest: melbEpoch('2027-01-01', '10:30'),
      likelyStart: melbEpoch('2027-01-01', '14:30'),
      likelyEnd: melbEpoch('2027-01-02', '08:30'),
      latest: melbEpoch('2027-01-02', '20:30'),
      note: 'Most likely the egg seen hatching on 1 Jan — estimate only, the cracking egg was never numbered.' },
    { n: 2, laidLabel: '19 Dec 2026', confidence: 'Medium',
      earliest: melbEpoch('2027-01-01', '20:30'),
      likelyStart: melbEpoch('2027-01-02', '02:30'),
      likelyEnd: melbEpoch('2027-01-02', '20:30'),
      latest: melbEpoch('2027-01-03', '08:30'),
      note: 'Usually hatches after Egg 1; the gap is often shorter than the laying gap.' },
    { n: 3, laidLabel: '20 Dec 2026', confidence: 'Low',
      earliest: melbEpoch('2027-01-02', '08:30'),
      likelyStart: melbEpoch('2027-01-02', '14:30'),
      likelyEnd: melbEpoch('2027-01-03', '08:30'),
      latest: melbEpoch('2027-01-03', '20:30'),
      note: 'Last laid, usually last out; widest uncertainty of the three.' }
  ];

  function cleanInputs(raw) {
    var out = {};
    [1, 2, 3].forEach(function (n) {
      var r = (raw && raw[n]) || {};
      out[n] = {};
      ['pip', 'crack', 'out', 'shell'].forEach(function (k) {
        if (typeof r[k] === 'number' && isFinite(r[k]) && r[k] > 0) out[n][k] = r[k];
      });
    });
    return out;
  }

  function predictAt(input, rawInputs) {
    var now = input instanceof Date ? input.getTime()
      : (typeof input === 'number' ? input : Date.parse(String(input)));
    if (!isFinite(now)) now = Date.now();
    var inputs = cleanInputs(rawInputs);
    var eggs = EGGS.map(function (e) {
      var inp = inputs[e.n];
      var w = { n: e.n, laidLabel: e.laidLabel, confidence: e.confidence, note: e.note,
                earliest: e.earliest, likelyStart: e.likelyStart,
                likelyEnd: e.likelyEnd, latest: e.latest,
                signs: inp, status: 'In shell (predicted)', hatchedAt: null };
      if (inp.pip) {
        w.earliest = inp.pip + 1 * HOUR;
        w.likelyStart = inp.pip + 3 * HOUR;
        w.likelyEnd = inp.pip + 18 * HOUR;
        w.latest = inp.pip + 30 * HOUR;
        w.status = 'Pipping (Henry reported)';
        w.confidence = 'Medium';
      }
      if (inp.crack) {
        w.earliest = inp.crack + 0.5 * HOUR;
        w.likelyStart = inp.crack + 2 * HOUR;
        w.likelyEnd = inp.crack + 14 * HOUR;
        w.latest = inp.crack + 24 * HOUR;
        w.status = 'Cracking (Henry reported)';
        w.confidence = 'Medium';
      }
      var outAt = inp.out || inp.shell || null;
      if (outAt) {
        w.hatchedAt = outAt;
        w.status = inp.shell ? 'Hatched — shell removed (Henry reported)'
                             : 'Hatched (Henry reported)';
        w.confidence = 'Reported';
      }
      return w;
    });
    /* A confirmed hatch shifts the following eggs: next usually follows
       within about a day, not instantly. */
    for (var i = 0; i < eggs.length - 1; i++) {
      if (!eggs[i].hatchedAt) continue;
      var nxt = eggs[i + 1];
      if (nxt.hatchedAt) continue;
      nxt.earliest = Math.max(nxt.earliest, eggs[i].hatchedAt + 2 * HOUR);
      nxt.likelyStart = Math.max(nxt.likelyStart, eggs[i].hatchedAt + 6 * HOUR);
      nxt.likelyEnd = Math.max(nxt.likelyEnd, nxt.likelyStart + 12 * HOUR);
      nxt.latest = Math.max(nxt.latest, nxt.likelyEnd + 12 * HOUR);
    }
    eggs.forEach(function (w) {
      if (w.hatchedAt) { w.phase = 'hatched'; return; }
      if (now < w.earliest) w.phase = 'before-earliest';
      else if (now < w.likelyStart) w.phase = 'possible';
      else if (now <= w.likelyEnd) w.phase = 'likely-window';
      else if (now <= w.latest) w.phase = 'late-in-window';
      else w.phase = 'past-estimate';
      if (!w.signs.pip && !w.signs.crack) {
        w.status = w.phase === 'likely-window' ? 'Most-likely window open (predicted)'
          : w.phase === 'past-estimate' ? 'Past estimate — check signs'
          : 'In shell (predicted)';
      }
    });
    var next = null;
    for (var j = 0; j < eggs.length; j++) if (!eggs[j].hatchedAt) { next = eggs[j]; break; }
    var countdown = null;
    if (next) {
      if (now < next.likelyStart) {
        countdown = { state: 'before', ms: next.likelyStart - now,
          text: 'Most-likely window opens in ' + fmtDur(next.likelyStart - now) +
                ' (' + fmt(next.likelyStart) + ' Melbourne)' };
      } else if (now <= next.likelyEnd) {
        countdown = { state: 'open', ms: next.likelyEnd - now,
          text: 'Most-likely window is OPEN now — ' + fmtDur(next.likelyEnd - now) +
                ' left in it (to ' + fmt(next.likelyEnd) + ')' };
      } else if (now <= next.latest) {
        countdown = { state: 'late', ms: next.latest - now,
          text: 'Past the most-likely window, still inside the latest estimate (' +
                fmt(next.latest) + '). Estimates slip — Dusk’s behaviour is the real signal.' };
      } else {
        countdown = { state: 'past', ms: now - next.latest,
          text: 'Past the latest estimate by ' + fmtDur(now - next.latest) +
                '. Check the signs below; tap what you see and the windows recalculate.' };
      }
    }
    var parts = melbParts(now);
    return {
      version: VERSION, nowMs: now,
      melbourneTime: pad(parts.hour) + ':' + pad(parts.minute),
      melbourneDate: parts.date,
      eggs: eggs, next: next, countdown: countdown,
      facts: FACTS, signs: SIGNS, inputs: inputs,
      reasoning: [
        'Laid 18 / 19 / 20 Dec, steady incubation from 20 Dec; blackbird incubation about 12–14 days gives the 1–3 Jan hatch window.',
        'Hatch order usually follows laying order, compressed because incubation ramped up before the last egg — modelled as about 12 hours between eggs.',
        'Anchored on 1 Jan: hatching seen 08:30, beak ~09:06, crack 09:12, chick not confirmed out at 17:18. Pipping to fully out takes hours, sometimes about a day.',
        'Dusk’s recesses today were short and she returned and resettled, so no delay is added for them.',
        'Which numbered egg is cracking is unknown; Egg 1 is only the most likely candidate.'
      ],
      disclaimer: 'Prediction, not an observation'
    };
  }

  /* ---------- State ---------- */
  function loadInputs() {
    try { return cleanInputs(JSON.parse(localStorage.getItem(KEY) || 'null')); }
    catch (e) { return cleanInputs(null); }
  }
  function saveInputs(inputs) {
    try { localStorage.setItem(KEY, JSON.stringify(inputs)); } catch (e) {}
  }

  /* ---------- Rendering ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var SIGN_DEFS = [
    { k: 'pip', label: 'Pip seen' },
    { k: 'crack', label: 'Crack' },
    { k: 'out', label: 'Chick out' },
    { k: 'shell', label: 'Shell removed' }
  ];
  function eggCard(w, isNext, full) {
    var confCls = w.confidence === 'Reported' ? 'reported'
      : w.confidence.toLowerCase();
    var html = '<article class="nh-egg' + (isNext ? ' nh-egg-next' : '') +
      '" aria-label="Egg ' + w.n + ' hatch prediction">' +
      '<div class="nh-egg-head"><span class="nh-egg-badge" aria-hidden="true">' + w.n + '</span>' +
      '<h3>Egg ' + w.n + '</h3><span class="nh-laid">laid ' + w.laidLabel + '</span>' +
      (isNext ? '<span class="nh-next-tag">Next hatch</span>' : '') +
      '<span class="nh-conf nh-conf-' + confCls + '">' + w.confidence +
      (w.confidence === 'Reported' ? '' : ' confidence') + '</span></div>' +
      '<p class="nh-status">' + esc(w.status) + '</p>';
    if (w.hatchedAt) {
      html += '<p class="nh-window">Out at <strong>' + fmt(w.hatchedAt) +
        '</strong> Melbourne (Henry reported)</p>';
    } else {
      html += '<p class="nh-window">Most likely: <strong>' +
        fmtRange(w.likelyStart, w.likelyEnd) + '</strong> Melbourne</p>' +
        '<p class="nh-bounds">Earliest ' + fmt(w.earliest) +
        ' · Latest ' + fmt(w.latest) + '</p>';
    }
    html += '<p class="nh-note">' + esc(w.note) + '</p>';
    if (full) {
      html += '<div class="nh-signs" role="group" aria-label="Tap signs you have seen for Egg ' + w.n + '">';
      SIGN_DEFS.forEach(function (s) {
        var on = !!w.signs[s.k];
        html += '<button type="button" class="nh-sign' + (on ? ' nh-sign-on' : '') +
          '" data-nh-egg="' + w.n + '" data-nh-sign="' + s.k +
          '" aria-pressed="' + on + '">' + s.label +
          (on ? ' ✓ ' + fmt(w.signs[s.k]) : '') + '</button>';
      });
      html += '</div>';
    }
    return html + '</article>';
  }
  function headHTML(p) {
    return '<div class="nh-head"><div><p class="nh-kicker">Next hatch predictor · Nest #1</p>' +
      '<h2 tabindex="-1" id="nextHatchTitle">When is the next hatch?</h2>' +
      '<p class="nh-sub">' + p.melbourneTime + ' Melbourne · updates every minute</p></div>' +
      '<span class="nh-badge">Prediction, not an observation</span></div>';
  }
  function fullHTML(p) {
    var nextHtml = p.next
      ? '<p class="nh-countdown nh-countdown-' + p.countdown.state + '" role="status">' +
        '<strong>Egg ' + p.next.n + ' is next.</strong> ' + esc(p.countdown.text) + '</p>'
      : '<p class="nh-countdown nh-countdown-done" role="status">All three eggs reported hatched. ' +
        'Next job: first feeds — log what you actually see.</p>';
    return headHTML(p) + nextHtml +
      '<div class="nh-eggs">' +
      p.eggs.map(function (w) { return eggCard(w, p.next && w.n === p.next.n, true); }).join('') +
      '</div>' +
      '<p class="nh-tap-note">Tap a sign when you see it and the windows recalculate. ' +
      'Tap again to undo. Taps are your reports, kept on this device — ' +
      'predictions are never written into the observation register.</p>' +
      '<div class="nh-cols"><div class="nh-facts"><h3>Seen so far (fact)</h3><ul>' +
      p.facts.map(function (f) { return '<li><strong>' + f.when + '</strong> ' + esc(f.text) + '</li>'; }).join('') +
      '</ul></div>' +
      '<div class="nh-confirm"><h3>Signs that confirm a hatch</h3><ul>' +
      p.signs.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') +
      '</ul></div></div>' +
      '<details class="nh-why"><summary>Why these windows?</summary><ul>' +
      p.reasoning.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') +
      '</ul></details>' +
      '<button type="button" class="nh-reset" data-nh-reset="1">Reset tapped signs</button>';
  }
  function summaryHTML(p) {
    var nextHtml = p.next
      ? '<p class="nh-countdown nh-countdown-' + p.countdown.state + '" role="status">' +
        '<strong>Egg ' + p.next.n + ' next:</strong> most likely ' +
        fmtRange(p.next.likelyStart, p.next.likelyEnd) + ' Melbourne. ' +
        esc(p.countdown.text) + '</p>'
      : '<p class="nh-countdown nh-countdown-done" role="status">All three eggs reported hatched.</p>';
    return headHTML(p) + nextHtml +
      '<div class="nh-egg-chips" aria-label="Per-egg hatch windows summary">' +
      p.eggs.map(function (w) {
        return '<span class="nh-egg-chip"><strong>Egg ' + w.n + '</strong> ' +
          (w.hatchedAt ? 'hatched ' + fmt(w.hatchedAt)
                       : fmtRange(w.likelyStart, w.likelyEnd)) + '</span>';
      }).join('') + '</div>' +
      '<p class="nh-note">Full windows, earliest/latest bounds and tap-to-report signs live in ' +
      '<a href="./ornops/#nextHatchPanel">OrnOps</a>.</p>';
  }

  var lastSig = '';
  function render() {
    try {
      if (document.hidden) return;
      var isOrnOps = /\/ornops\//.test(location.pathname);
      var anchor = document.getElementById('livePredictionsPanel') ||
                   document.getElementById('hatchCountdownCard');
      if (!anchor || !anchor.parentNode) return;
      var inputs = loadInputs();
      var p = predictAt(Date.now(), inputs);
      var sig = [p.melbourneDate, p.melbourneTime, isOrnOps,
                 JSON.stringify(inputs)].join('|');
      var panel = document.getElementById('nextHatchPanel');
      if (panel && sig === lastSig) return;
      var focusKey = null;
      if (panel && document.activeElement && panel.contains(document.activeElement)) {
        var ae = document.activeElement;
        focusKey = ae.getAttribute('data-nh-egg') + ':' + ae.getAttribute('data-nh-sign');
      }
      lastSig = sig;
      if (!panel) {
        panel = document.createElement('section');
        panel.id = 'nextHatchPanel';
        panel.className = 'next-hatch aurora-card';
        panel.setAttribute('role', 'region');
        panel.setAttribute('aria-label',
          'Next hatch predictor for Egg 1, Egg 2 and Egg 3. Predictions, not observations.');
        anchor.parentNode.insertBefore(panel, anchor.nextSibling);
      }
      panel.innerHTML = isOrnOps ? fullHTML(p) : summaryHTML(p);
      if (focusKey && focusKey !== 'null:null') {
        var parts = focusKey.split(':');
        var btn = panel.querySelector('[data-nh-egg="' + parts[0] +
                                      '"][data-nh-sign="' + parts[1] + '"]');
        if (btn) btn.focus();
      }
    } catch (e) {}
  }

  function onTap(ev) {
    try {
      var t = ev.target;
      if (!t || !t.getAttribute) return;
      var inputs = loadInputs();
      if (t.getAttribute('data-nh-reset')) {
        saveInputs(cleanInputs(null));
      } else {
        var egg = t.getAttribute('data-nh-egg');
        var sign = t.getAttribute('data-nh-sign');
        if (!egg || !sign) return;
        if (inputs[egg][sign]) delete inputs[egg][sign];
        else inputs[egg][sign] = Date.now();
        saveInputs(inputs);
      }
      lastSig = '';
      render();
      try {
        if (window.SuiteTactile && window.SuiteTactile.tick) window.SuiteTactile.tick();
      } catch (e) {}
    } catch (e) {}
  }

  function openPanel() {
    try {
      lastSig = ''; render();
      var panel = document.getElementById('nextHatchPanel');
      if (!panel) return false;
      var reduced = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      var title = document.getElementById('nextHatchTitle');
      if (title) title.focus({ preventScroll: true });
      return true;
    } catch (e) { return false; }
  }

  window.SuiteNextHatch = {
    version: VERSION, predictAt: predictAt, render: render,
    openPanel: openPanel, loadInputs: loadInputs,
    fmt: fmt, fmtRange: fmtRange, facts: FACTS, signs: SIGNS
  };

  try {
    document.addEventListener('click', onTap);
    render();
    setInterval(render, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });
    var work = document.getElementById('work');
    if (work && window.MutationObserver) {
      new MutationObserver(function () {
        if (!document.getElementById('nextHatchPanel')) { lastSig = ''; render(); }
      }).observe(work, { childList: true });
    }
    if (location.hash === '#nextHatchPanel') setTimeout(openPanel, 400);
  } catch (e) {}
})();
