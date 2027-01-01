/* OrnOps x WeatherOps v17.2.2.0 — Estimated hatch countdown (additive, guarded)
   Nest #1 (staghorn fern, back deck): Dusk & Kestrel, 3 eggs, incubation
   from 20 Dec 2026, estimated hatch window 1-3 Jan 2027, Melbourne time.

   This supersedes the older static day-count hatch card in OrnOps
   (#hatchCountdownCard, still created by the overview wrapper) by
   upgrading that same card in place to a live, second-by-second
   estimate — no duplicate card, no second countdown. On the launcher it
   inserts one card under the existing hero timeline panel. WeatherOps
   and Horizon XR are left alone.

   States (Melbourne time, AEDT = UTC+11 in January):
     before 1 Jan 2027 00:00  -> live countdown to the window opening
     1-3 Jan 2027             -> hatch window open, day X of 3, elapsed
                                 and remaining time in the window,
                                 estimated hatch any time
     from 4 Jan 2027 00:00    -> estimated chick age counted from the
                                 window opening
   Always labelled an estimate, never a guarantee, and it writes no
   observation data. window.SuiteHatchCountdown.stateAt(date) is the pure
   date-state logic, exposed so it can be tested with mocked dates. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteHatchCountdown) return;

  var VERSION = '17.2.2.0';
  /* Melbourne midnights in UTC (AEDT, UTC+11, throughout the window). */
  var WINDOW_OPEN_MS = Date.parse('2026-12-31T13:00:00Z');  /* 1 Jan 2027 00:00 Melbourne */
  var WINDOW_CLOSE_MS = Date.parse('2027-01-03T13:00:00Z'); /* 4 Jan 2027 00:00 Melbourne */
  var INCUBATION_START = '2026-12-20';

  function melbDateStr(ms) {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit', day: '2-digit'
      }).format(new Date(ms));
    } catch (e) {
      return new Date(ms).toISOString().slice(0, 10);
    }
  }
  function daysBetween(a, b) {
    return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* "2d 04:11:09" / "04:11:09" for a non-negative duration. */
  function fmtDuration(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    var hms = pad(h) + ':' + pad(m) + ':' + pad(sec);
    return d > 0 ? d + 'd ' + hms : hms;
  }
  function fmtDaysHours(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    if (d > 0) return d + (d === 1 ? ' day ' : ' days ') + h + (h === 1 ? ' hr' : ' hrs');
    var m = Math.floor((s % 3600) / 60);
    if (h > 0) return h + (h === 1 ? ' hr ' : ' hrs ') + m + ' min';
    return m + ' min';
  }

  function stateAt(input) {
    var ms = input instanceof Date ? input.getTime()
      : (typeof input === 'number' ? input : Date.parse(String(input)));
    if (!isFinite(ms)) ms = Date.now();
    var today = melbDateStr(ms);
    var incubationDay = daysBetween(INCUBATION_START, today);
    var base = {
      version: VERSION,
      nowMs: ms,
      melbourneDate: today,
      incubationDay: incubationDay,
      windowOpenMs: WINDOW_OPEN_MS,
      windowCloseMs: WINDOW_CLOSE_MS
    };
    if (ms < WINDOW_OPEN_MS) {
      var toWindow = WINDOW_OPEN_MS - ms;
      var days = Math.ceil(toWindow / 86400000);
      base.phase = 'before';
      base.msToWindow = toWindow;
      base.headline = days >= 2
        ? 'Estimated hatch window opens in ' + days + ' days'
        : 'Estimated hatch window opens in under a day';
      base.sub = 'Day ' + incubationDay + ' of incubation · Dusk & Kestrel · 3 eggs · Nest #1';
      base.clock = fmtDuration(toWindow);
      base.clockLabel = 'until window opens · 1 Jan';
      base.chips = [
        'Window <strong>1–3 Jan 2027</strong>',
        'Incubation day <strong>' + incubationDay + '</strong>',
        '<strong>3 eggs</strong> · Dusk &amp; Kestrel'
      ];
      base.pct = Math.max(2, Math.min(98, Math.round(incubationDay / 12 * 100)));
    } else if (ms < WINDOW_CLOSE_MS) {
      var elapsed = ms - WINDOW_OPEN_MS;
      var remaining = WINDOW_CLOSE_MS - ms;
      var windowDay = Math.min(3, Math.floor(elapsed / 86400000) + 1);
      base.phase = 'in';
      base.windowDay = windowDay;
      base.msElapsedInWindow = elapsed;
      base.msRemainingInWindow = remaining;
      base.headline = 'Hatch window open — day ' + windowDay + ' of 3';
      base.sub = 'Estimated hatch any time · Dusk & Kestrel · 3 eggs · Nest #1 · watch remotely for pipping, shell fragments and brooding shifts';
      base.clock = fmtDuration(elapsed);
      base.clockLabel = 'into the hatch window';
      base.chips = [
        'Elapsed in window <strong>' + fmtDaysHours(elapsed) + '</strong>',
        'Window closes in <strong>' + fmtDaysHours(remaining) + '</strong>',
        'Incubation day <strong>' + incubationDay + '</strong>'
      ];
      base.pct = Math.max(2, Math.min(100, Math.round(elapsed / (WINDOW_CLOSE_MS - WINDOW_OPEN_MS) * 100)));
    } else {
      var sinceOpen = ms - WINDOW_OPEN_MS;
      var ageDays = Math.floor(sinceOpen / 86400000);
      base.phase = 'after';
      base.msSinceWindowOpen = sinceOpen;
      base.estimatedAgeDays = ageDays;
      base.headline = 'Estimated chick age: ' + ageDays + (ageDays === 1 ? ' day' : ' days');
      base.sub = 'Counted from the hatch window opening on 1 Jan · Dusk & Kestrel · Nest #1 · log what you actually see — feeding visits, shell fragments, or quiet';
      base.clock = fmtDuration(sinceOpen);
      base.clockLabel = 'since window opened · 1 Jan';
      base.chips = [
        'Window was <strong>1–3 Jan 2027</strong>',
        'Since window opened <strong>' + fmtDaysHours(sinceOpen) + '</strong>',
        '<strong>3 eggs</strong> · Dusk &amp; Kestrel'
      ];
      base.pct = 100;
    }
    base.note = 'Estimate only, not a guarantee · incubation from 20 Dec 2026 · blackbirds typically hatch at 12–14 days · Melbourne time';
    return base;
  }

  /* ---------- Live rendering (guarded; upgrades the existing card) ---------- */
  function skeleton(card) {
    card.classList.add('aurora-hatch');
    card.setAttribute('data-ah-live', VERSION);
    card.innerHTML =
      '<div class="ah-top"><div>' +
      '<div class="ah-kicker">Estimated hatch countdown · Nest #1</div>' +
      '<h2 class="ah-headline"></h2>' +
      '<p class="ah-sub"></p></div>' +
      '<div class="ah-clock" role="timer" aria-label="Estimated hatch countdown clock"><span class="ah-clock-value"></span><small class="ah-clock-label"></small></div>' +
      '</div>' +
      '<div class="ah-chips"></div>' +
      '<div class="ah-track" aria-hidden="true"><div class="ah-fill"></div></div>' +
      '<p class="ah-note"></p>';
  }
  function renderInto(card, st) {
    try {
      if (card.getAttribute('data-ah-live') !== VERSION) skeleton(card);
      var q = function (sel) { return card.querySelector(sel); };
      var headline = q('.ah-headline'), sub = q('.ah-sub');
      var clock = q('.ah-clock-value'), clockLabel = q('.ah-clock-label');
      var chips = q('.ah-chips'), fill = q('.ah-fill'), note = q('.ah-note');
      if (headline) headline.textContent = st.headline;
      if (sub) sub.textContent = st.sub;
      if (clock) clock.textContent = st.clock;
      if (clockLabel) clockLabel.textContent = st.clockLabel;
      if (chips) {
        chips.innerHTML = st.chips.map(function (c) {
          return '<span class="aurora-chip">' + c + '</span>';
        }).join('');
      }
      if (fill) fill.style.width = st.pct + '%';
      if (note) note.textContent = st.note;
      card.setAttribute('data-ah-phase', st.phase);
    } catch (e) {}
  }
  function findOrInsertCard() {
    var card = document.getElementById('hatchCountdownCard');
    if (card) return card;
    /* Launcher: one prominent card under the existing hero timeline. */
    try {
      var hero = document.querySelector('.hero-panel');
      if (hero && hero.parentNode) {
        card = document.createElement('section');
        card.id = 'hatchCountdownCard';
        hero.parentNode.insertBefore(card, hero.nextSibling);
        return card;
      }
    } catch (e) {}
    /* OrnOps on a non-overview route: the overview wrapper creates the
       card when the overview renders; the tick upgrades it then. */
    return null;
  }
  function tick() {
    try {
      if (document.hidden) return;
      var card = findOrInsertCard();
      if (card) renderInto(card, stateAt(Date.now()));
    } catch (e) {}
  }

  window.SuiteHatchCountdown = {
    version: VERSION,
    stateAt: stateAt,
    fmtDuration: fmtDuration,
    windowOpenMs: WINDOW_OPEN_MS,
    windowCloseMs: WINDOW_CLOSE_MS,
    tick: tick
  };

  try {
    tick();
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tick();
    });
    /* OrnOps overview re-renders replace the card; upgrade the fresh
       static card immediately instead of waiting for the next tick. */
    var work = document.getElementById('work');
    if (work && window.MutationObserver) {
      new MutationObserver(function () { tick(); })
        .observe(work, { childList: true });
    }
  } catch (e) {}
})();
