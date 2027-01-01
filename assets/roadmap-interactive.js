/* OrnOps x WeatherOps v17.2.4.0 — Interactive roadmap engine.
   Separate page (roadmap/index.html), laid out like OrnOps/Aurora.
   AUTO-UPDATING: done/current/next status is derived live from the suite
   version — fetched from ../release.json, falling back to the declared
   version in roadmap-data.js. As versions ship, the timeline marker,
   progress bars and next-release card advance by themselves. The
   "What's new" feed is read live from assets/whats-new.js.
   Data lives in assets/roadmap-data.js (single file to update).
   v17.2.4.0: Henry asked for MORE animations and tapping — animated
   timeline + count-ups, spring accordions, ripples/press glow, swipe
   chips, scroll-reveal, hatch egg pulse, pin/star favourites,
   filter FLIP/fade, confetti-lite. Reduced-motion/eco disables all. */
(function () {
  'use strict';
  var D = window.SuiteRoadmapData;
  if (!D) return;
  var LS = 'suitehub_roadmap_v1';
  var state = { q: '', phase: 'all', status: 'all', track: 'all', openPhases: {}, openRels: {}, pinned: {} };
  try {
    var saved = JSON.parse(localStorage.getItem(LS) || 'null');
    if (saved && typeof saved === 'object') {
      ['q', 'phase', 'status', 'track'].forEach(function (k) { if (saved[k] != null) state[k] = saved[k]; });
      state.openPhases = saved.openPhases || {};
      state.openRels = saved.openRels || {};
      state.pinned = saved.pinned || {};
    }
  } catch (e) {}
  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function esc(s) { return String(s == null ? '' : s); }
  function parseV(v) {
    var p = String(v || '0').replace(/^v/i, '').split('.').map(function (x) { return parseInt(x, 10) || 0; });
    while (p.length < 4) p.push(0);
    return p.slice(0, 4);
  }
  function cmpV(a, b) {
    var x = parseV(a), y = parseV(b);
    for (var i = 0; i < 4; i++) { if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; }
    return 0;
  }
  /* A roadmap release counts as shipped once the suite version reaches it;
     a patch of it (17.1.4.3) means 17.2.4.0 is the current release. */
  function statusFor(ver, current, nextVer) {
    var a = parseV(ver), b = parseV(current);
    if (a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === 0 && b[3] > 0) return 'current';
    var c = cmpV(ver, current);
    if (c < 0) return 'done';
    if (c === 0) return 'current';
    return ver === nextVer ? 'next' : 'upcoming';
  }
  function tick() {
    try {
      if (window.SuiteHaptics && window.SuiteHaptics.trigger) window.SuiteHaptics.trigger('tap');
      else if (window.SuiteTactile && window.SuiteTactile.trigger) window.SuiteTactile.trigger('tap');
    } catch (e) {}
  }

  /* ---- v17.2.4.0 motion layer ---- */
  function ecoMode() {
    try { return localStorage.getItem('suitehub_eco_v1') === '1'; } catch (e) { return false; }
  }
  function motionOK() { return !reducedMotion() && !ecoMode(); }
  var SPRING = 'cubic-bezier(.22,1.28,.36,1)';
  var EASE = 'cubic-bezier(.22,.9,.28,1)';
  /* Spring accordion: WAAPI height+opacity, one element at a time. */
  function setOpen(card, body, head, open, animate) {
    card.classList.toggle('open', open);
    if (head) head.setAttribute('aria-expanded', String(open));
    if (!body) return;
    if (body.getAnimations) body.getAnimations().forEach(function (a) { a.cancel(); });
    if (!animate || !motionOK() || !body.animate) { body.style.height = ''; return; }
    if (open) {
      body.style.height = '0px';
      var h = body.scrollHeight;
      var a = body.animate(
        [{ height: '0px', opacity: 0.35 }, { height: h + 'px', opacity: 1 }],
        { duration: 400, easing: SPRING });
      a.onfinish = function () { if (card.classList.contains('open')) body.style.height = ''; };
      a.oncancel = function () { body.style.height = ''; };
    } else {
      var h2 = body.scrollHeight;
      body.style.height = h2 + 'px';
      var a2 = body.animate(
        [{ height: h2 + 'px', opacity: 1 }, { height: '0px', opacity: 0.35 }],
        { duration: 300, easing: EASE });
      a2.onfinish = function () { if (!card.classList.contains('open')) body.style.height = ''; };
      a2.oncancel = function () { body.style.height = ''; };
    }
  }
  function flashId(id) {
    var n = document.getElementById(id);
    if (!n || !motionOK()) return;
    n.classList.remove('rm-flash');
    void n.offsetWidth;
    n.classList.add('rm-flash');
    setTimeout(function () { n.classList.remove('rm-flash'); }, 1700);
  }
  /* Confetti-lite: one reusable canvas, transform-only particles. */
  var confetti = null;
  function burst(x, y, count, colors) {
    if (!motionOK()) return;
    if (!confetti) {
      var cv = el('canvas', 'rm-confetti');
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
      confetti = { cv: cv, ctx: cv.getContext('2d'), parts: [], raf: 0 };
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    confetti.cv.width = window.innerWidth * dpr;
    confetti.cv.height = window.innerHeight * dpr;
    confetti.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = colors || ['#76e9c0', '#2dd4bf', '#83c8ff', '#b79cff', '#f5c451'];
    for (var i = 0; i < (count || 56); i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 2.2 + Math.random() * 5.2;
      confetti.parts.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 3.4,
        s: 4 + Math.random() * 5, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        c: cols[i % cols.length], life: 1, decay: 0.011 + Math.random() * 0.012 });
    }
    if (!confetti.raf) {
      var step = function () {
        var c = confetti.ctx;
        c.clearRect(0, 0, window.innerWidth, window.innerHeight);
        confetti.parts = confetti.parts.filter(function (p) { return p.life > 0; });
        confetti.parts.forEach(function (p) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.vx *= 0.985; p.r += p.vr; p.life -= p.decay;
          c.save(); c.translate(p.x, p.y); c.rotate(p.r);
          c.globalAlpha = Math.max(p.life, 0); c.fillStyle = p.c;
          c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          c.restore();
        });
        if (confetti.parts.length) confetti.raf = requestAnimationFrame(step);
        else { confetti.raf = 0; c.clearRect(0, 0, window.innerWidth, window.innerHeight); }
      };
      confetti.raf = requestAnimationFrame(step);
    }
  }
  function burstAt(node, count, colors) {
    if (!node) return;
    var r = node.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, count, colors);
  }
  /* Count-up stats, animating from the previously shown numbers. */
  var lastStatNums = {};
  function countUp(elm, text, key) {
    var nums = (text.match(/\d+/g) || []).map(Number);
    if (!motionOK() || !nums.length) { elm.textContent = text; lastStatNums[key] = nums; return; }
    var from = lastStatNums[key] || nums.map(function () { return 0; });
    lastStatNums[key] = nums;
    if (from.join() === nums.join()) { elm.textContent = text; return; }
    var t0 = performance.now(), dur = 950;
    var frame = function (now) {
      var t = Math.min((now - t0) / dur, 1);
      var e = 1 - Math.pow(1 - t, 3);
      var i = 0;
      elm.textContent = text.replace(/\d+/g, function () {
        var v = Math.round(from[i] + (nums[i] - from[i]) * e); i++; return String(v);
      });
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  /* Scroll-reveal via IntersectionObserver. */
  var revealIO = null;
  function observeReveals() {
    var nodes = document.querySelectorAll('.rm-hero,.rm-stat,.rm-card,.rm-phase,.rm-rel');
    if (!motionOK() || !('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('rm-in'); });
      return;
    }
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('rm-in'); revealIO.unobserve(en.target); }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    }
    nodes.forEach(function (n, i) {
      if (n.classList.contains('rm-in')) return;
      n.classList.add('rm-reveal');
      n.style.transitionDelay = (Math.min(i % 6, 5) * 45) + 'ms';
      revealIO.observe(n);
    });
  }
  /* Tap ripple, delegated so re-rendered cards keep it. */
  document.addEventListener('pointerdown', function (e) {
    if (!motionOK()) return;
    var host = e.target.closest && e.target.closest(
      '.rm-phase-chip,.rm-btn,.rm-nav a,.rm-phase-head,.rm-rel-head,.rm-tl-dot');
    if (!host) return;
    host.classList.add('rm-ripple-host');
    var r = host.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.3;
    var rip = el('span', 'rm-ripple');
    rip.style.width = rip.style.height = size + 'px';
    rip.style.left = (e.clientX - r.left) + 'px';
    rip.style.top = (e.clientY - r.top) + 'px';
    host.appendChild(rip);
    setTimeout(function () { rip.remove(); }, 600);
  }, { passive: true });

  var currentVersion = D.declaredVersion;
  var feed = [];

  function compute() {
    var next = null;
    D.releases.forEach(function (r) {
      r._status = statusFor(r.v, currentVersion, null);
      if (!next && cmpV(r.v, currentVersion) > 0 &&
          !(parseV(r.v)[3] === 0 && parseV(currentVersion)[3] > 0 &&
            parseV(r.v).slice(0, 3).join('.') === parseV(currentVersion).slice(0, 3).join('.'))) next = r;
    });
    if (next && next._status === 'upcoming') next._status = 'next';
    D.phases.forEach(function (p) {
      var rels = D.releases.filter(function (r) { return r.phase === p.n; });
      var done = rels.filter(function (r) { return r._status === 'done' || r._status === 'current'; }).length;
      /* Phase 2 also has shipped Aurora releases before 17.2.4.0 */
      var preDone = p.n === 2 ? D.completed.filter(function (c) { return /^17\.1\./.test(c.v); }).length : 0;
      var preTotal = p.n === 2 ? preDone : 0;
      p._rels = rels; p._done = done; p._total = rels.length;
      p._pct = rels.length ? Math.round(((done + preDone) / (rels.length + preTotal)) * 100) : 0;
      p._status = done >= rels.length && rels.length ? 'done'
        : (rels.some(function (r) { return r._status === 'current' || r._status === 'next'; }) || p.n === 2) ? 'current' : 'upcoming';
      if (p.n === 2 && done >= rels.length) p._status = 'done';
    });
    var doneCount = D.completed.filter(function (c) { return cmpV(c.v, currentVersion) <= 0; }).length +
      D.releases.filter(function (r) { return r._status === 'done'; }).length;
    var totalCount = D.completed.length + D.releases.length;
    return { next: next, doneCount: doneCount, totalCount: totalCount,
             pct: totalCount ? Math.round(doneCount / totalCount * 100) : 0 };
  }

  function pill(status) {
    var labels = { done: 'Done', current: 'Current', next: 'Next up', upcoming: 'Upcoming' };
    return el('span', 'rm-pill ' + status, labels[status] || status);
  }
  function progressBar(pct, label) {
    var wrap = el('div');
    var bar = el('div', 'rm-progress');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuenow', String(pct));
    bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-label', label);
    var fill = el('i');
    fill.style.setProperty('--rm-pct', String(Math.max(0, Math.min(pct, 100)) / 100));
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      fill.classList.add('rm-bar-in'); }); });
    bar.appendChild(fill); wrap.appendChild(bar);
    return wrap;
  }

  function render() {
    var info = compute();
    /* hero now-chips */
    var now = $('#rmNow'); now.innerHTML = '';
    var c1 = el('span', 'rm-chip'); c1.innerHTML = 'You are here · <b>v' + esc(currentVersion) + '</b>';
    now.appendChild(c1);
    if (info.next) {
      var c2 = el('span', 'rm-chip'); c2.innerHTML = 'Next release · <b>' + esc(info.next.v) + ' ' + esc(info.next.title) + '</b>';
      now.appendChild(c2);
    }
    var c3 = el('span', 'rm-chip amber'); c3.innerHTML = 'Hatch track · <b>live now</b>';
    now.appendChild(c3);
    var upd = feed.length ? (feed[0].date + ' · v' + feed[0].ver + ' ' + feed[0].title) : D.updated;
    var c4 = el('span', 'rm-chip'); c4.innerHTML = 'Last updated · <b>' + esc(upd) + '</b>';
    now.appendChild(c4);

    /* stats */
    var stats = $('#rmStats'); stats.innerHTML = '';
    [[String(D.phases.length + 1), 'Phases (incl. Phase 1 done)'],
     [String(D.releases.length), 'Planned releases ahead'],
     [info.doneCount + ' / ' + info.totalCount, 'Releases shipped'],
     [info.pct + '%', 'Roadmap progress']].forEach(function (s, i) {
      var d = el('div', 'rm-stat');
      var n = el('div', 'n'); countUp(n, s[0], 'stat' + i);
      d.appendChild(n); d.appendChild(el('div', 'l', s[1]));
      stats.appendChild(d);
    });
    var ow = $('#rmOverall'); ow.innerHTML = '';
    ow.appendChild(progressBar(info.pct, 'Overall roadmap progress'));
    var ol = el('div', 'rm-progress-label');
    ol.appendChild(el('span', null, 'Phase 1 foundation → v20.0.0.0 Infinity'));
    ol.appendChild(el('span', null, info.pct + '% shipped'));
    ow.appendChild(ol);

    renderStrip(info); renderHatch(); renderPhases(); renderFeed();
    applyFilters(false);
    observeReveals();
  }

  var stripTouched = false;
  function updateStripProgress() {
    var strip = $('#rmStrip'), bar = $('#rmStripProgressFill');
    if (!strip || !bar) return;
    var max = strip.scrollWidth - strip.clientWidth;
    var f = max > 0 ? strip.scrollLeft / max : 0;
    bar.style.transform = 'scaleX(' + Math.max(0.04, Math.min(f, 1)) + ')';
  }
  function jumpToPhase(p, sourceEl) {
    tick();
    if (p && p._status === 'done') burstAt(sourceEl, 64);
    if (!p) { /* Phase 1: done, celebrate + show the feed */
      burstAt(sourceEl, 64);
      scrollToId('rmFeedCard');
      setTimeout(function () { flashId('rmFeedCard'); }, motionOK() ? 450 : 0);
      return;
    }
    state.phase = String(p.n); state.openPhases[p.n] = true; save();
    syncControls(); applyFilters(true);
    var sec = document.getElementById('rm-phase-' + p.n);
    if (sec && !sec.classList.contains('open')) {
      setOpen(sec, sec.querySelector('.rm-phase-body'),
              sec.querySelector('.rm-phase-head'), true, true);
      observeReveals();
    }
    scrollToId('rm-phase-' + p.n);
    setTimeout(function () { flashId('rm-phase-' + p.n); }, motionOK() ? 500 : 0);
    document.querySelectorAll('.rm-phase-chip').forEach(function (c) {
      c.classList.toggle('rm-chip-active', c.dataset.phase === String(p.n));
    });
  }
  function renderStrip(info) {
    /* animated timeline line: Phase 1 dot + one dot per phase */
    var tl = $('#rmTimeline');
    if (tl) {
      tl.innerHTML = '';
      var track = el('div', 'rm-tl-track');
      var fill = el('div', 'rm-tl-fill');
      track.appendChild(fill); tl.appendChild(track);
      var dots = el('div', 'rm-tl-dots');
      var all = [{ n: 1, title: 'Foundation & engineering', _status: 'done' }].concat(D.phases);
      var curIdx = 0;
      all.forEach(function (p, i) { if (p._status === 'current') curIdx = i; });
      if (all.every(function (p) { return p._status === 'done'; })) curIdx = all.length - 1;
      all.forEach(function (p) {
        var d = el('button', 'rm-tl-dot ' + p._status);
        d.type = 'button';
        d.setAttribute('aria-label', 'Phase ' + p.n + ' ' + p.title + ', ' + p._status + '. Show phase.');
        d.appendChild(el('i'));
        d.appendChild(el('span', null, String(p.n)));
        d.addEventListener('click', function () { jumpToPhase(p.n === 1 ? null : p, d); });
        dots.appendChild(d);
      });
      tl.appendChild(dots);
      var frac = all.length > 1 ? curIdx / (all.length - 1) : 1;
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        fill.style.transform = 'scaleX(' + frac + ')';
      }); });
    }
    var strip = $('#rmStrip'); strip.innerHTML = '';
    var p1 = el('button', 'rm-phase-chip done');
    p1.type = 'button'; p1.dataset.phase = '1';
    p1.innerHTML = '<div class="pn">Phase 1</div><div class="pt">Foundation &amp; engineering</div>' +
      '<div class="pr">17.0.0.22 \u2192 17.0.0.30</div>';
    p1.appendChild(pill('done'));
    p1.appendChild(progressBar(100, 'Phase 1 progress'));
    p1.addEventListener('click', function () { jumpToPhase(null, p1); });
    strip.appendChild(p1);
    var currentChip = null;
    D.phases.forEach(function (p) {
      var b = el('button', 'rm-phase-chip ' + p._status);
      b.type = 'button'; b.dataset.phase = String(p.n);
      b.setAttribute('aria-label', 'Phase ' + p.n + ' ' + p.title + ', ' + p._status + '. Show phase.');
      var head = el('div');
      head.innerHTML = '<div class="pn">Phase ' + p.n + ' \u00b7 ' + esc(p.track) + '</div>' +
        '<div class="pt">' + esc(p.title) + '</div><div class="pr">' + esc(p.range) + '</div>';
      b.appendChild(head);
      var meta = el('div');
      if (p._status === 'current') {
        var live = el('span', 'rm-pill current');
        live.innerHTML = '<span class="rm-live-dot" aria-hidden="true"></span>Current';
        meta.appendChild(live);
      } else meta.appendChild(pill(p._status));
      b.appendChild(meta);
      b.appendChild(progressBar(p._pct, 'Phase ' + p.n + ' progress'));
      b.addEventListener('click', function () { jumpToPhase(p, b); });
      if (p._status === 'current') currentChip = b;
      strip.appendChild(b);
    });
    /* centre the current phase in the swipe strip until Henry swipes */
    if (currentChip && !stripTouched) {
      requestAnimationFrame(function () {
        strip.scrollLeft = currentChip.offsetLeft - (strip.clientWidth - currentChip.clientWidth) / 2;
        updateStripProgress();
      });
    } else updateStripProgress();
  }

  function renderHatch() {
    var box = $('#rmHatch'); box.innerHTML = '';
    /* animated egg: crack pulse, tap to wiggle + cycle genuine facts */
    var eggRow = el('div', 'rm-egg-row');
    var egg = el('button', 'rm-egg'); egg.type = 'button';
    egg.setAttribute('aria-label', 'Hatching egg. Tap for the latest genuine nest facts.');
    egg.innerHTML = '<svg viewBox="0 0 60 74" aria-hidden="true"><g class="egg-body">' +
      '<path class="shell" d="M30 4 C42 4 52 24 52 42 C52 60 42 70 30 70 C18 70 8 60 8 42 C8 24 18 4 30 4 Z"/>' +
      '<polyline class="crack" points="10,40 19,34 25,42 32,33 39,41 46,35 51,40"/></g></svg>';
    var eggStatus = el('p', 'rm-egg-status');
    var facts = D.hatch.events.slice(-3).map(function (e) {
      return '<b>' + esc(e.when) + '</b> \u2014 ' + esc(e.what);
    });
    facts.push('<b>Next</b> \u2014 ' + esc(D.hatch.next[0].what));
    var factIdx = 0;
    eggStatus.innerHTML = '<b>Hatching live.</b> ' + facts[0] + ' Tap the egg for more.';
    egg.addEventListener('click', function () {
      tick();
      egg.classList.remove('rm-wiggle'); void egg.offsetWidth; egg.classList.add('rm-wiggle');
      burstAt(egg, 16, ['#f5c451', '#76e9c0', '#bfe8dc']);
      factIdx = (factIdx + 1) % facts.length;
      eggStatus.innerHTML = facts[factIdx];
    });
    eggRow.appendChild(egg); eggRow.appendChild(eggStatus);
    box.appendChild(eggRow);
    var tl = el('ul', 'rm-timeline');
    D.hatch.events.forEach(function (e) {
      var li = el('li');
      li.appendChild(el('span', 'when', e.when));
      li.appendChild(el('span', 'what', e.what));
      tl.appendChild(li);
    });
    box.appendChild(tl);
    var h = el('h3', null, 'What happens next'); h.style.margin = '16px 0 4px';
    box.appendChild(h);
    var tl2 = el('ul', 'rm-timeline');
    D.hatch.next.forEach(function (e) {
      var li = el('li');
      li.appendChild(el('span', 'when', e.when));
      li.appendChild(el('span', 'what', e.what));
      tl2.appendChild(li);
    });
    box.appendChild(tl2);
    box.appendChild(el('p', 'rm-note', D.hatch.note));
  }

  function releaseCard(r) {
    var card = el('article', 'rm-rel ' + r._status);
    card.id = 'rm-v-' + r.v.replace(/\./g, '-');
    card.dataset.phase = r.phase; card.dataset.status = r._status; card.dataset.track = r.track;
    card.dataset.pinned = state.pinned[r.v] ? '1' : '0';
    if (state.pinned[r.v]) card.classList.add('pinned');
    card.dataset.search = (r.v + ' ' + r.title + ' ' + r.goal + ' ' + r.features.join(' ') + ' ' + r.track).toLowerCase();
    var head = el('button', 'rm-rel-head'); head.type = 'button';
    var open = !!state.openRels[r.v];
    head.setAttribute('aria-expanded', String(open));
    head.setAttribute('aria-label', r.v + ' ' + r.title + ', ' + r._status + '. ' + (open ? 'Collapse' : 'Expand') + ' details.');
    head.appendChild(el('span', 'rm-ver', r.v));
    var grow = el('span', 'grow');
    grow.appendChild(el('h3', null, r.title));
    grow.appendChild(el('p', 'goal', r.goal));
    var meta = el('span', 'rm-phase-meta');
    meta.appendChild(pill(r._status));
    meta.appendChild(el('span', 'rm-pill', r.track));
    var pinPill = el('span', 'rm-pill pinned', '\u2605 Pinned');
    pinPill.style.display = state.pinned[r.v] ? '' : 'none';
    meta.appendChild(pinPill);
    grow.appendChild(meta);
    head.appendChild(grow);
    head.appendChild(el('span', 'rm-chev', '⌄'));
    var body = el('div', 'rm-rel-body');
    [['Features', r.features], ['Acceptance tests', r.acceptance]].forEach(function (sec) {
      body.appendChild(el('h4', null, sec[0]));
      var ul = el('ul');
      sec[1].forEach(function (item) { ul.appendChild(el('li', null, item)); });
      body.appendChild(ul);
    });
    if (r.risks) {
      body.appendChild(el('h4', null, 'Risks / watch-outs'));
      body.appendChild(el('p', 'risks', r.risks));
    }
    if (open) card.classList.add('open');
    head.addEventListener('click', function () {
      tick();
      var nowOpen = !card.classList.contains('open');
      setOpen(card, body, head, nowOpen, true);
      head.setAttribute('aria-label', r.v + ' ' + r.title + ', ' + r._status + '. ' +
        (nowOpen ? 'Collapse' : 'Expand') + ' details.');
      if (nowOpen) state.openRels[r.v] = true; else delete state.openRels[r.v];
      save();
    });
    /* pin / star favourite (persisted, separate button — no nesting) */
    var star = el('button', 'rm-star', state.pinned[r.v] ? '\u2605' : '\u2606');
    star.type = 'button';
    star.setAttribute('aria-pressed', String(!!state.pinned[r.v]));
    star.setAttribute('aria-label', (state.pinned[r.v] ? 'Unpin ' : 'Pin ') + r.v + ' ' + r.title);
    star.title = 'Pin this release';
    star.addEventListener('click', function () {
      tick();
      var nowPinned = !state.pinned[r.v];
      if (nowPinned) state.pinned[r.v] = true; else delete state.pinned[r.v];
      save();
      star.textContent = nowPinned ? '\u2605' : '\u2606';
      star.setAttribute('aria-pressed', String(nowPinned));
      star.setAttribute('aria-label', (nowPinned ? 'Unpin ' : 'Pin ') + r.v + ' ' + r.title);
      card.classList.toggle('pinned', nowPinned);
      card.dataset.pinned = nowPinned ? '1' : '0';
      pinPill.style.display = nowPinned ? '' : 'none';
      star.classList.remove('rm-pop'); void star.offsetWidth; star.classList.add('rm-pop');
      if (nowPinned) burstAt(star, 18, ['#f5c451', '#76e9c0', '#83c8ff']);
      if (state.status === 'pinned') applyFilters(true);
      else updateCountLine();
    });
    var headWrap = el('div', 'rm-rel-headwrap');
    headWrap.appendChild(head); headWrap.appendChild(star);
    card.appendChild(headWrap); card.appendChild(body);
    return card;
  }

  function renderPhases() {
    var host = $('#rmPhases'); host.innerHTML = '';
    D.phases.forEach(function (p) {
      var sec = el('section', 'rm-phase ' + p._status);
      sec.id = 'rm-phase-' + p.n;
      sec.dataset.phase = p.n;
      var open = state.openPhases[p.n] != null ? !!state.openPhases[p.n] : p._status === 'current';
      if (open) sec.classList.add('open');
      var head = el('button', 'rm-phase-head'); head.type = 'button';
      head.setAttribute('aria-expanded', String(open));
      head.setAttribute('aria-label', 'Phase ' + p.n + ' ' + p.title + ', ' + p._status + '. ' + (open ? 'Collapse' : 'Expand') + ' phase.');
      var grow = el('span', 'grow');
      var kick = el('span', 'rm-kicker', 'Phase ' + p.n + ' · ' + p.track + ' · ' + p.range);
      grow.appendChild(kick);
      grow.appendChild(el('h2', null, p.title));
      grow.appendChild(el('p', 'intro', p.intro));
      var meta = el('span', 'rm-phase-meta');
      meta.appendChild(pill(p._status));
      meta.appendChild(el('span', 'rm-pill', p._done + ' / ' + p._total + ' releases'));
      meta.appendChild(el('span', 'rm-pill', p._pct + '%'));
      grow.appendChild(meta);
      var pb = progressBar(p._pct, 'Phase ' + p.n + ' progress');
      pb.style.marginTop = '10px';
      grow.appendChild(pb);
      head.appendChild(grow);
      head.appendChild(el('span', 'rm-chev', '⌄'));
      var body = el('div', 'rm-phase-body');
      head.addEventListener('click', function () {
        tick();
        var nowOpen = !sec.classList.contains('open');
        setOpen(sec, body, head, nowOpen, true);
        if (nowOpen) observeReveals();
        state.openPhases[p.n] = nowOpen; save();
      });
      sec.appendChild(head);
      p._rels.forEach(function (r) { body.appendChild(releaseCard(r)); });
      sec.appendChild(body);
      host.appendChild(sec);
    });
  }

  function renderFeed() {
    var host = $('#rmFeed'); host.innerHTML = '';
    if (!feed.length) {
      host.appendChild(el('li', null, 'What\u2019s New feed unavailable offline — open the launcher to see the latest update notes.'));
      return;
    }
    feed.slice(0, 6).forEach(function (f) {
      var li = el('li');
      var top = el('div');
      top.appendChild(el('span', 'fv', 'v' + f.ver));
      top.appendChild(el('span', 'ft', f.title || ''));
      top.appendChild(el('span', 'fd', f.date || ''));
      li.appendChild(top);
      if (f.items && f.items[0]) li.appendChild(el('p', null, f.items[0]));
      host.appendChild(li);
    });
  }

  var lastShown = 0;
  function updateCountLine() {
    var pinnedCount = Object.keys(state.pinned).length;
    $('#rmCount').innerHTML = 'Showing <b>' + lastShown + '</b> of ' + D.releases.length +
      ' planned releases' +
      (state.q.trim() ? ' matching \u201C' + esc(state.q.trim()) + '\u201D' : '') +
      (pinnedCount ? ' \u00b7 <b>' + pinnedCount + ' pinned \u2605</b>' : '');
  }
  function applyFilters(animate) {
    var q = state.q.trim().toLowerCase();
    var doAnim = animate && motionOK();
    /* FLIP: record positions of visible cards in the viewport */
    var before = {};
    if (doAnim) {
      document.querySelectorAll('.rm-rel:not(.rm-hidden)').forEach(function (card) {
        var r = card.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) before[card.id] = r.top;
      });
    }
    var shown = 0, entering = [];
    D.phases.forEach(function (p) {
      var sec = $('#rm-phase-' + p.n);
      if (!sec) return;
      var phaseVisible = 0;
      sec.querySelectorAll('.rm-rel').forEach(function (card) {
        var ok = (state.phase === 'all' || card.dataset.phase === state.phase) &&
                 (state.status === 'all' || card.dataset.status === state.status ||
                  (state.status === 'pinned' && card.dataset.pinned === '1')) &&
                 (state.track === 'all' || card.dataset.track === state.track) &&
                 (!q || card.dataset.search.indexOf(q) !== -1);
        var wasHidden = card.classList.contains('rm-hidden');
        card.classList.toggle('rm-hidden', !ok);
        if (ok) { shown++; phaseVisible++; if (wasHidden) entering.push(card); }
      });
      sec.classList.toggle('rm-hidden', phaseVisible === 0);
      if ((q || state.status !== 'all' || state.track !== 'all') && phaseVisible > 0) {
        sec.classList.add('open');
      }
    });
    $('#rmEmpty').classList.toggle('rm-hidden', shown !== 0);
    lastShown = shown;
    updateCountLine();
    if (doAnim) {
      /* entering cards fade/slide in, staggered */
      entering.slice(0, 14).forEach(function (card, i) {
        if (card.animate) card.animate(
          [{ opacity: 0, transform: 'translateY(14px) scale(.99)' },
           { opacity: 1, transform: 'translateY(0) scale(1)' }],
          { duration: 340, delay: i * 32, easing: EASE, fill: 'backwards' });
      });
      /* surviving cards FLIP from their old position */
      var flipped = 0;
      document.querySelectorAll('.rm-rel:not(.rm-hidden)').forEach(function (card) {
        if (flipped >= 20 || !(card.id in before) || entering.indexOf(card) !== -1) return;
        var dy = before[card.id] - card.getBoundingClientRect().top;
        if (Math.abs(dy) > 3 && Math.abs(dy) < window.innerHeight && card.animate) {
          flipped++;
          card.animate(
            [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(0)' }],
            { duration: 380, easing: EASE });
        }
      });
    }
    observeReveals();
  }

  function syncControls() {
    $('#rmSearch').value = state.q;
    $('#rmPhaseFilter').value = state.phase;
    $('#rmStatusFilter').value = state.status;
    $('#rmTrackFilter').value = state.track;
  }
  function scrollToId(id) {
    var n = document.getElementById(id);
    if (n) n.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }
  function reducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function buildControls() {
    var pf = $('#rmPhaseFilter');
    pf.appendChild(new Option('All phases', 'all'));
    D.phases.forEach(function (p) { pf.appendChild(new Option('Phase ' + p.n + ' — ' + p.title, String(p.n))); });
    var tf = $('#rmTrackFilter');
    tf.appendChild(new Option('All tracks', 'all'));
    var seen = {};
    D.phases.forEach(function (p) {
      if (!seen[p.track]) { seen[p.track] = 1; tf.appendChild(new Option(p.track, p.track)); }
    });
    $('#rmSearch').addEventListener('input', function (e) { state.q = e.target.value; save(); applyFilters(true); });
    pf.addEventListener('change', function (e) {
      state.phase = e.target.value;
      if (state.phase !== 'all') state.openPhases[state.phase] = true;
      save(); applyFilters(true); tick();
      var sec = document.getElementById('rm-phase-' + state.phase);
      if (sec && !sec.classList.contains('open')) {
        setOpen(sec, sec.querySelector('.rm-phase-body'),
                sec.querySelector('.rm-phase-head'), true, true);
      }
    });
    $('#rmStatusFilter').addEventListener('change', function (e) { state.status = e.target.value; save(); applyFilters(true); tick(); });
    tf.addEventListener('change', function (e) { state.track = e.target.value; save(); applyFilters(true); tick(); });
    $('#rmClear').addEventListener('click', function () {
      state.q = ''; state.phase = 'all'; state.status = 'all'; state.track = 'all';
      save(); syncControls(); renderPhases(); applyFilters(true); tick();
    });
    $('#rmExpandAll').addEventListener('click', function () {
      tick();
      var anyClosed = D.releases.some(function (r) { return !state.openRels[r.v]; });
      D.phases.forEach(function (p) { state.openPhases[p.n] = anyClosed; });
      D.releases.forEach(function (r) { if (anyClosed) state.openRels[r.v] = true; else delete state.openRels[r.v]; });
      save(); renderPhases(); applyFilters(false); observeReveals();
      this.textContent = anyClosed ? 'Collapse all' : 'Expand all';
      if (anyClosed) burstAt(this, 36);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !/input|select|textarea/i.test(document.activeElement.tagName)) {
        e.preventDefault(); $('#rmSearch').focus();
      }
      if (e.key === 'Escape' && document.activeElement === $('#rmSearch')) {
        state.q = ''; save(); syncControls(); applyFilters(true);
      }
    });
    syncControls();
  }

  function dotsAndAura() {
    var eco = false;
    try { eco = localStorage.getItem('suitehub_eco_v1') === '1'; } catch (e) {}
    if (eco) document.body.classList.add('rm-eco');
    var host = $('#rmDots');
    if (!eco && !reducedMotion()) {
      for (var i = 0; i < 42; i++) {
        var d = el('i');
        var s = 2 + Math.random() * 3;
        d.style.width = d.style.height = s + 'px';
        d.style.left = (Math.random() * 100) + '%';
        d.style.top = (Math.random() * 100) + '%';
        d.style.opacity = String(0.15 + Math.random() * 0.5);
        d.style.animationDuration = (9 + Math.random() * 12) + 's';
        host.appendChild(d);
      }
      var aura = $('#rmAura');
      window.addEventListener('pointermove', function (e) {
        aura.style.left = e.clientX + 'px'; aura.style.top = e.clientY + 'px';
        aura.style.opacity = '1';
      }, { passive: true });
    }
  }

  function loadFeed() {
    return fetch('../assets/whats-new.js', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.text() : Promise.reject(new Error('feed')); })
      .then(function (txt) {
        var start = txt.indexOf('const RELEASES = [');
        if (start === -1) return;
        var i = txt.indexOf('[', start), depth = 0, inStr = null, escCh = false, end = -1;
        for (var j = i; j < txt.length; j++) {
          var ch = txt[j];
          if (inStr) {
            if (escCh) escCh = false;
            else if (ch === '\\') escCh = true;
            else if (ch === inStr) inStr = null;
          } else if (ch === "'" || ch === '"' || ch === '`') inStr = ch;
          else if (ch === '[') depth++;
          else if (ch === ']') { depth--; if (depth === 0) { end = j; break; } }
        }
        if (end === -1) return;
        var arr = Function('"use strict";return (' + txt.slice(i, end + 1) + ');')();
        if (Array.isArray(arr)) feed = arr;
      })
      .catch(function () { feed = []; });
  }
  function loadVersion() {
    return fetch('../release.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('ver')); })
      .then(function (j) { if (j && j.version) currentVersion = String(j.version); })
      .catch(function () { /* declared version fallback */ });
  }

  function deepLink() {
    var m = /^#v(\d+-\d+-\d+-\d+)$/.exec(location.hash || '');
    if (!m) return;
    var ver = m[1].replace(/-/g, '.');
    var r = D.releases.filter(function (x) { return x.v === ver; })[0];
    if (!r) return;
    state.openPhases[r.phase] = true; state.openRels[ver] = true;
    state.q = ''; state.phase = 'all'; state.status = 'all'; state.track = 'all';
    save(); syncControls(); renderPhases(); applyFilters(false);
    setTimeout(function () { scrollToId('rm-v-' + m[1]); flashId('rm-v-' + m[1]); }, 60);
  }

  window.addEventListener('hashchange', deepLink);
  if (ecoMode()) document.body.classList.add('rm-eco');
  if (motionOK()) document.body.classList.add('rm-anim');
  buildControls();
  dotsAndAura();
  /* swipe strip: progress sync + mouse drag-to-scroll */
  (function () {
    var strip = $('#rmStrip');
    if (!strip) return;
    strip.addEventListener('scroll', function () { updateStripProgress(); }, { passive: true });
    strip.addEventListener('pointerdown', function () { stripTouched = true; }, { passive: true });
    var drag = null, suppressClick = false;
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
    });
    strip.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) drag.moved = true;
      if (drag.moved) strip.scrollLeft = drag.left - dx;
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      strip.addEventListener(ev, function () {
        if (drag && drag.moved) { suppressClick = true; setTimeout(function () { suppressClick = false; }, 60); }
        drag = null;
      });
    });
    strip.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  })();
  render();
  Promise.all([loadVersion(), loadFeed()]).then(function () { render(); deepLink(); });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../sw.js').catch(function () {});
  }
  window.SuiteRoadmap = { data: D, version: function () { return currentVersion; },
    statusFor: statusFor, compute: compute, motionOK: motionOK,
    pinned: function () { return Object.keys(state.pinned); } };
})();
