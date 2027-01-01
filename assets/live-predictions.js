/* OrnOps x WeatherOps v17.2.7.0 — Live Predictions (additive, guarded)
   Henry's ask: "Add a live predictions for what dusk and kesterl may be
   doing and the eggs seperate so egg 1 egg 2 egg 3" — developed
   professionally at his follow-up request.

   What this is: a transparent, rule-based prediction panel for Nest #1
   (staghorn fern, back deck): Dusk (female) and Kestrel (male) predicted
   separately, plus Egg 1 / Egg 2 / Egg 3 cards. Predictions combine:
     1. Breeding stage from known dates — eggs laid 18/19/20 Dec 2026,
        steady incubation from 20 Dec 2026, estimated hatch window
        1-3 Jan 2027, estimated fledging window 13-17 Jan 2027.
     2. Melbourne time of day (dawn / morning / midday / afternoon /
        dusk / night) and typical Eurasian blackbird behaviour for the
        stage (brooding, recesses, mate-feeding, guarding, foraging,
        chick-feeding, roosting).
     3. Optional weather awareness from the suite's existing cached
        Buninyong reading (localStorage wo_last_wx_v1516, written by
        WeatherOps/launcher). No new keys, no new network calls; stale
        or missing weather simply drops the weather modifier.
     4. Henry's genuine observations as FACTS where they exist (e.g.
        1 Jan 2027: hatching seen 08:30, beak poking ~09:06, crack line
        on the bottom egg 09:12). Which numbered egg is hatching is
        UNKNOWN and is stated as unknown — never assigned falsely.

   What this is NOT: an observation. Every card is labelled
   "Prediction, not an observation", with a confidence level and plain-
   words reasoning. Nothing here is written to the observation register
   or any storage. window.SuiteLivePredictions.predictAt(date, wx) is
   the pure engine, exposed for mocked-time/stage testing. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteLivePredictions) return;

  var VERSION = '17.2.7.0';
  var WX_KEY = 'wo_last_wx_v1516';

  var EGGS = [
    { n: 1, laid: '2026-12-18', laidLabel: '18 Dec 2026' },
    { n: 2, laid: '2026-12-19', laidLabel: '19 Dec 2026' },
    { n: 3, laid: '2026-12-20', laidLabel: '20 Dec 2026' }
  ];
  var INCUBATION_START = '2026-12-20';
  var HATCH_OPEN = '2027-01-01', HATCH_CLOSE = '2027-01-03';
  var FLEDGE_OPEN = '2027-01-13', FLEDGE_CLOSE = '2027-01-17';

  /* Henry's genuine observations used as facts (never predictions). */
  var FACTS = [
    { date: '2027-01-01', time: '08:30', text: 'Egg hatching seen, Dusk off nest' },
    { date: '2027-01-01', time: '09:06', text: 'Chick beak poking out of an egg (Henry thinks)' },
    { date: '2027-01-01', time: '09:12', text: 'Crack line on the bottom egg in photo' }
  ];

  function melbParts(ms) {
    try {
      var f = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit',
        day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date(ms));
      var p = {};
      f.forEach(function (x) { p[x.type] = x.value; });
      return {
        date: p.year + '-' + p.month + '-' + p.day,
        hour: parseInt(p.hour, 10) % 24,
        minute: parseInt(p.minute, 10)
      };
    } catch (e) {
      var d = new Date(ms);
      return { date: d.toISOString().slice(0, 10), hour: d.getUTCHours(), minute: d.getUTCMinutes() };
    }
  }
  function daysBetween(a, b) {
    return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function stageAt(date) {
    if (date < EGGS[0].laid) return { id: 'pre', label: 'Before laying' };
    if (date < INCUBATION_START) return { id: 'laying', label: 'Laying' };
    if (date < HATCH_OPEN) return { id: 'incubation', label: 'Incubation' };
    if (date <= HATCH_CLOSE) return { id: 'hatching', label: 'Hatching window' };
    if (date <= '2027-01-07') return { id: 'nestling-early', label: 'New chicks' };
    if (date < FLEDGE_OPEN) return { id: 'nestling', label: 'Growing chicks' };
    if (date <= FLEDGE_CLOSE) return { id: 'fledging', label: 'Fledging window' };
    return { id: 'post-fledge', label: 'After fledging (estimated)' };
  }
  function bandAt(hour, minute) {
    var t = hour + minute / 60;
    if (t < 5) return { id: 'night', label: 'Night' };
    if (t < 7.5) return { id: 'dawn', label: 'Dawn' };
    if (t < 11) return { id: 'morning', label: 'Morning' };
    if (t < 15) return { id: 'midday', label: 'Midday' };
    if (t < 18.5) return { id: 'afternoon', label: 'Afternoon' };
    if (t < 21) return { id: 'dusk', label: 'Dusk' };
    return { id: 'night', label: 'Night' };
  }

  /* Prediction table: stage -> band -> {dusk:[activity,detail,conf],
     kestrel:[...]}. Confidence is about the prediction, honestly
     graded: night brooding is near-certain, exact daytime whereabouts
     of the male is not. */
  var P = {
    'pre': { '*': {
      dusk: ['Building / prospecting', 'Likely shaping the nest cup in the staghorn fern and testing it for fit.', 'Medium'],
      kestrel: ['Guarding nearby', 'Likely watching the territory and following Dusk between material trips.', 'Low'] } },
    'laying': { '*': {
      dusk: ['Laying, mostly off nest', 'Eggs are usually laid early morning; between eggs she likely forages and only sits loosely.', 'Medium'],
      kestrel: ['Guarding & following', 'Likely shadowing Dusk and singing from a lookout to hold the territory.', 'Low'] } },
    'incubation': {
      night: { dusk: ['On the nest, incubating', 'Almost certainly settled over the eggs all night, keeping them at incubation temperature.', 'High'],
               kestrel: ['Roosting nearby', 'Likely roosting in cover close to the deck, not on the nest.', 'Medium'] },
      dawn: { dusk: ['On nest, first recess soon', 'Likely still incubating, with a short dawn recess to feed and stretch coming up.', 'High'],
              kestrel: ['Dawn song, then foraging', 'Likely singing at first light, then hunting worms to bring to Dusk.', 'Medium'] },
      morning: { dusk: ['Mostly incubating, short recesses', 'Likely on the eggs most of the time, slipping off for brief feeding recesses.', 'High'],
                 kestrel: ['Foraging & mate-feeding', 'Likely hunting in the garden and bringing food to Dusk on or near the nest.', 'Medium'] },
      midday: { dusk: ['Incubating, egg-rolling', 'Likely sitting tight and periodically rolling the eggs so they warm evenly.', 'High'],
                kestrel: ['Foraging / guarding', 'Likely feeding himself and keeping watch from a perch near the deck.', 'Low'] },
      afternoon: { dusk: ['Incubating, longer recess possible', 'Likely on the nest, maybe one longer recess in the warmest part of the day.', 'High'],
                   kestrel: ['Foraging & mate-feeding', 'Likely bringing food in and escorting Dusk on her recess.', 'Medium'] },
      dusk: { dusk: ['Settling for the night', 'Likely back on the eggs for the night as light fades.', 'High'],
              kestrel: ['Last feeds, then roost', 'Likely a final food delivery, then roosting nearby.', 'Medium'] } },
    'hatching': {
      night: { dusk: ['Brooding eggs/chick overnight', 'Almost certainly on the nest, keeping hatching eggs and any new chick warm.', 'High'],
               kestrel: ['Roosting nearby', 'Likely roosting close by, ready for dawn feeding.', 'Medium'] },
      dawn: { dusk: ['On nest, checking the hatch', 'Likely standing, shifting and peering under herself as chicks pip and push out.', 'High'],
              kestrel: ['First food deliveries', 'Likely arriving with soft food as soon as there is light to hunt.', 'Medium'] },
      morning: { dusk: ['Brooding & shell-tidying', 'Likely brooding the hatch, removing shell fragments, and taking only very short recesses.', 'High'],
                 kestrel: ['Feeding Dusk & chicks', 'Likely bringing worms/insects to the nest edge for Dusk and any hatched chick.', 'Medium'] },
      midday: { dusk: ['Brooding, brief recesses', 'Likely keeping new chicks warm, with short breaks while Kestrel watches.', 'High'],
                kestrel: ['Foraging hard', 'Likely hunting almost constantly to keep up with a growing family.', 'Medium'] },
      afternoon: { dusk: ['Brooding & feeding chicks', 'Likely alternating brooding with feeding any hatched chick from Kestrel’s deliveries.', 'High'],
                   kestrel: ['Feeding visits', 'Likely regular trips in with food, staying only seconds at the nest.', 'Medium'] },
      dusk: { dusk: ['Settled over eggs/chicks', 'Likely tucked down for the night over eggs and any chick.', 'High'],
              kestrel: ['Last delivery, then roost', 'Likely one last feed before roosting nearby.', 'Medium'] } },
    'nestling-early': {
      night: { dusk: ['Brooding chicks overnight', 'Almost certainly covering the chicks all night; they cannot hold their own heat yet.', 'High'],
               kestrel: ['Roosting nearby', 'Likely roosting in cover near the deck.', 'Medium'] },
      dawn: { dusk: ['Brooding, first feeds', 'Likely brooding between dawn feeding visits.', 'High'],
              kestrel: ['Dawn feeding run', 'Likely first in with food at first light.', 'Medium'] },
      morning: { dusk: ['Brooding & feeding', 'Likely mostly on the nest, feeding chicks and removing faecal sacs.', 'High'],
                 kestrel: ['Feeding visits', 'Likely bringing most of the food while Dusk broods.', 'Medium'] },
      midday: { dusk: ['Brooding, short recesses', 'Likely short breaks to feed herself while chicks sleep.', 'High'],
                kestrel: ['Foraging & delivering', 'Likely hunting worms and insects nearby.', 'Medium'] },
      afternoon: { dusk: ['Brooding & feeding', 'Likely feeding chicks through the afternoon, brooding between visits.', 'High'],
                   kestrel: ['Feeding visits', 'Likely steady deliveries to the nest.', 'Medium'] },
      dusk: { dusk: ['Settling over chicks', 'Likely tucked over the chicks for the night.', 'High'],
              kestrel: ['Roosting nearby', 'Likely roosting close by after last feed.', 'Medium'] } },
    'nestling': {
      night: { dusk: ['On nest edge / brooding', 'Likely on or beside the chicks overnight as they grow too big to fully cover.', 'High'],
               kestrel: ['Roosting nearby', 'Likely roosting in nearby cover.', 'Medium'] },
      dawn: { dusk: ['Feeding chicks', 'Likely joining the dawn feeding rush now chicks need less brooding.', 'Medium'],
              kestrel: ['Feeding chicks', 'Likely first deliveries at first light.', 'Medium'] },
      morning: { dusk: ['Feeding & guarding', 'Likely both parents feeding; Dusk also tidies the nest and guards.', 'Medium'],
                 kestrel: ['Feeding chicks', 'Likely constant food trips.', 'Medium'] },
      midday: { dusk: ['Feeding, shade watch', 'Likely feeding and shading chicks if the sun reaches the nest.', 'Medium'],
                kestrel: ['Foraging', 'Likely hunting further afield for bigger prey.', 'Low'] },
      afternoon: { dusk: ['Feeding chicks', 'Likely feeding visits through the afternoon.', 'Medium'],
                   kestrel: ['Feeding chicks', 'Likely feeding visits through the afternoon.', 'Medium'] },
      dusk: { dusk: ['Settling at nest', 'Likely settling on the nest rim for the night.', 'High'],
              kestrel: ['Roosting nearby', 'Likely roosting nearby.', 'Medium'] } },
    'fledging': {
      night: { dusk: ['At nest / with fledglings', 'Likely roosting at the nest or near any chick that has already left it.', 'Medium'],
               kestrel: ['Roosting nearby', 'Likely roosting near the family.', 'Low'] },
      dawn: { dusk: ['Encouraging fledging', 'Likely calling from nearby perches with food to coax chicks out.', 'Medium'],
              kestrel: ['Feeding & calling', 'Likely feeding chicks at the nest edge and calling them out.', 'Medium'] },
      morning: { dusk: ['Watching first flights', 'Likely shadowing any fledgling on the ground or low branches.', 'Medium'],
                 kestrel: ['Feeding fledglings', 'Likely delivering food wherever the chicks have landed.', 'Medium'] },
      midday: { dusk: ['Guarding fledglings', 'Likely alarm-calling at threats and feeding young in cover.', 'Medium'],
                kestrel: ['Feeding & guarding', 'Likely feeding young and watching for predators.', 'Low'] },
      afternoon: { dusk: ['Feeding young nearby', 'Likely feeding fledglings in shrubs around the deck.', 'Medium'],
                   kestrel: ['Feeding young nearby', 'Likely sharing feeding duties around the garden.', 'Medium'] },
      dusk: { dusk: ['Gathering young to roost', 'Likely settling fledglings into cover for the night.', 'Medium'],
              kestrel: ['Roosting nearby', 'Likely roosting near the family.', 'Low'] } },
    'post-fledge': { '*': {
      dusk: ['Feeding fledglings / moulting', 'Likely still feeding young around the garden for a while, then recovering condition. Exact whereabouts unknown.', 'Low'],
      kestrel: ['Feeding fledglings / territory', 'Likely helping feed young and holding territory; may start a new nest cycle with Dusk.', 'Low'] } }
  };

  function weatherModifier(wx, stageId, bandId) {
    if (!wx || typeof wx.temp !== 'number') return null;
    var notes = [];
    if (wx.temp >= 32) notes.push('Heat (' + Math.round(wx.temp) + '°C): Dusk likely panting/shading and taking shorter recesses; extra water nearby helps Kestrel.');
    else if (wx.temp >= 28) notes.push('Warm (' + Math.round(wx.temp) + '°C): Dusk may sit looser over the eggs/chicks and recess a little longer.');
    else if (wx.temp <= 10) notes.push('Cold (' + Math.round(wx.temp) + '°C): Dusk likely brooding tighter and recessing less; Kestrel working harder for food.');
    if (typeof wx.gust === 'number' && wx.gust >= 50) notes.push('Strong gusts (~' + Math.round(wx.gust) + ' km/h): both likely staying in shelter; Kestrel guarding closer.');
    else if (typeof wx.wind === 'number' && wx.wind >= 35) notes.push('Windy (~' + Math.round(wx.wind) + ' km/h): feeding trips likely shorter and lower.');
    if (!notes.length) return { temp: wx.temp, notes: ['Mild conditions (' + Math.round(wx.temp) + '°C) — no weather change to the prediction.'] };
    return { temp: wx.temp, notes: notes };
  }

  function eggPrediction(egg, date, stageId) {
    var ageDays = daysBetween(egg.laid, date);
    var incDay = daysBetween(INCUBATION_START, date);
    /* Hatch likelihood: laying order usually hatches first (estimate).
       Window day shifts likelihood forward for later eggs. */
    var like, status, detail;
    if (stageId === 'pre' || stageId === 'laying') {
      status = date < egg.laid ? 'Not laid yet' : 'Freshly laid';
      like = '—'; detail = 'Steady incubation is expected from 20 Dec, once the clutch is complete.';
    } else if (stageId === 'incubation') {
      status = 'Developing in shell';
      like = incDay >= 10 ? 'Hatching soon after 1 Jan' : 'Not yet';
      detail = 'Incubation day ' + incDay + ' of about 12–14. Chick forming inside; Dusk rolling it regularly.';
    } else if (stageId === 'hatching') {
      var wd = daysBetween(HATCH_OPEN, date) + 1;
      var table = { 1: ['High', 'Medium', 'Likely hatched / hatching'],
                    2: ['Medium–High', 'High', 'Hatching likely'],
                    3: ['Medium', 'Medium–High', 'Hatching possible'] };
      var row = table[egg.n];
      like = wd === 1 ? row[0] : (wd === 2 ? row[1] : row[2] === 'Hatching possible' ? 'High' : row[2]);
      status = wd >= 3 && egg.n === 1 ? 'Likely hatched (estimate)' : 'In hatch window';
      detail = 'Hatch order usually follows laying order (estimate). One egg was seen hatching 1 Jan — which numbered egg is unknown.';
    } else if (stageId === 'nestling-early' || stageId === 'nestling') {
      var chickAge = daysBetween(HATCH_OPEN, date) + (egg.n - 1) * -0; /* age from window open */
      status = 'Likely a chick (estimate)';
      like = 'Hatched (estimated)';
      detail = 'Estimated chick age about ' + Math.max(0, chickAge) + ' days from the window opening; exact hatch day per egg unconfirmed.';
    } else if (stageId === 'fledging') {
      status = 'Fledging age (estimate)';
      like = 'Leaving nest soon (estimate)';
      detail = 'Estimated fledging window 13–17 Jan; earlier-laid eggs usually fledge first.';
    } else {
      status = 'Fledged (estimate)';
      like = 'Out of nest (estimated)';
      detail = 'Young likely being fed in cover around the garden, if all went well.';
    }
    /* Progress through laid -> hatch -> fledge timeline, 0..100. */
    var total = daysBetween(egg.laid, FLEDGE_CLOSE);
    var pct = Math.max(0, Math.min(100, Math.round(ageDays / total * 100)));
    return { n: egg.n, laid: egg.laid, laidLabel: egg.laidLabel, ageDays: ageDays,
             status: status, likelihood: like, detail: detail, pct: pct };
  }

  function predictAt(input, wx) {
    var ms = input instanceof Date ? input.getTime()
      : (typeof input === 'number' ? input : Date.parse(String(input)));
    if (!isFinite(ms)) ms = Date.now();
    var parts = melbParts(ms);
    var stage = stageAt(parts.date);
    var band = bandAt(parts.hour, parts.minute);
    var table = P[stage.id] || {};
    var row = table[band.id] || table['*'] || P['incubation'].morning;
    function bird(key, name) {
      var r = row[key];
      return { name: name, activity: r[0], detail: r[1], confidence: r[2],
               confPct: r[2] === 'High' ? 85 : r[2] === 'Medium' ? 60 : 35 };
    }
    var factsToday = FACTS.filter(function (f) { return f.date === parts.date; });
    var reasoning = [
      'Stage: ' + stage.label + ' (laid 18/19/20 Dec, incubation from 20 Dec, hatch window 1–3 Jan, fledging window 13–17 Jan).',
      'Time: ' + band.label.toLowerCase() + ' in Melbourne (' + pad(parts.hour) + ':' + pad(parts.minute) + ') — blackbirds follow strong daily rhythms.',
      'Typical Eurasian blackbird behaviour for this stage; individuals vary.'
    ];
    if (factsToday.length) reasoning.push('Genuine observations today anchor this: ' +
      factsToday.map(function (f) { return f.time + ' ' + f.text.toLowerCase(); }).join('; ') + '.');
    var wm = weatherModifier(wx, stage.id, band.id);
    return {
      version: VERSION, nowMs: ms, melbourneDate: parts.date,
      melbourneTime: pad(parts.hour) + ':' + pad(parts.minute),
      stage: stage, band: band,
      dusk: bird('dusk', 'Dusk'), kestrel: bird('kestrel', 'Kestrel'),
      eggs: EGGS.map(function (e) { return eggPrediction(e, parts.date, stage.id); }),
      factsToday: factsToday, reasoning: reasoning,
      weather: wm,
      unknownEggNote: stage.id === 'hatching'
        ? 'Which numbered egg is hatching is unknown — the crack/beak were seen, but eggs were not individually marked.'
        : null,
      disclaimer: 'Prediction, not an observation'
    };
  }

  function readWeather() {
    try {
      var wx = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
      if (!wx || wx.region !== 'Buninyong') return null;
      var age = Date.now() - Date.parse(wx.updatedAt);
      if (!isFinite(age) || age < 0 || age > 3600000) return null;
      return wx;
    } catch (e) { return null; }
  }

  /* ---------- Rendering ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function birdCard(b, role) {
    return '<article class="lp-bird" aria-label="' + b.name + ' prediction">' +
      '<div class="lp-bird-head"><h3>' + b.name + '</h3><span class="lp-role">' + role + '</span>' +
      '<span class="lp-conf lp-conf-' + b.confidence.toLowerCase() + '" title="Prediction confidence">' +
      b.confidence + ' confidence</span></div>' +
      '<p class="lp-activity">' + esc(b.activity) + '</p>' +
      '<p class="lp-detail">' + esc(b.detail) + '</p>' +
      '<div class="lp-confbar" role="progressbar" aria-label="' + b.name + ' prediction confidence" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + b.confPct + '">' +
      '<span style="width:' + b.confPct + '%"></span></div></article>';
  }
  function eggCard(e) {
    return '<article class="lp-egg" aria-label="Egg ' + e.n + ' prediction">' +
      '<div class="lp-egg-head"><span class="lp-egg-badge" aria-hidden="true">' + e.n + '</span>' +
      '<h3>Egg ' + e.n + '</h3><span class="lp-egg-laid">laid ' + e.laidLabel + '</span></div>' +
      '<p class="lp-egg-status">' + esc(e.status) + '</p>' +
      '<p class="lp-egg-like">Hatch likelihood: <strong>' + esc(e.likelihood) + '</strong></p>' +
      '<p class="lp-detail">' + esc(e.detail) + '</p>' +
      '<div class="lp-track" role="progressbar" aria-label="Egg ' + e.n + ' progress from laying to fledging window" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + e.pct + '">' +
      '<span style="width:' + e.pct + '%"></span></div>' +
      '<div class="lp-track-labels" aria-hidden="true"><span>laid</span><span>hatch 1–3 Jan</span><span>fledge 13–17 Jan</span></div>' +
      '<p class="lp-egg-age">Age: ' + e.ageDays + (e.ageDays === 1 ? ' day' : ' days') + ' since laying</p></article>';
  }
  function fullHTML(p) {
    var facts = p.factsToday.length
      ? '<div class="lp-facts"><h3>Seen today (fact)</h3><ul>' +
        p.factsToday.map(function (f) { return '<li><strong>' + f.time + '</strong> ' + esc(f.text) + '</li>'; }).join('') +
        '</ul></div>' : '';
    var wx = p.weather
      ? '<p class="lp-weather">' + p.weather.notes.map(esc).join(' ') + '</p>'
      : '<p class="lp-weather lp-weather-off">Weather-aware when a fresh Buninyong reading is cached by WeatherOps; none right now, so this prediction uses stage and time only.</p>';
    return '<div class="lp-head"><div><p class="lp-kicker">Live predictions · Nest #1</p>' +
      '<h2>What Dusk &amp; Kestrel may be doing</h2>' +
      '<p class="lp-sub">' + p.stage.label + ' · ' + p.band.label + ' · ' + p.melbourneTime + ' Melbourne · updates every minute</p></div>' +
      '<span class="lp-badge">Prediction, not an observation</span></div>' +
      '<div class="lp-birds">' + birdCard(p.dusk, 'female') + birdCard(p.kestrel, 'male') + '</div>' +
      '<h3 class="lp-eggs-title">The eggs, separately</h3>' +
      '<div class="lp-eggs">' + p.eggs.map(eggCard).join('') + '</div>' +
      (p.unknownEggNote ? '<p class="lp-unknown">' + esc(p.unknownEggNote) + '</p>' : '') +
      facts + wx +
      '<details class="lp-why"><summary>Why this prediction?</summary><ul>' +
      p.reasoning.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') +
      '</ul><p>Predictions are never written into the observation register. Log only what you actually see.</p></details>';
  }
  function summaryHTML(p) {
    return '<div class="lp-head"><div><p class="lp-kicker">Live predictions · Nest #1</p>' +
      '<h2>Dusk &amp; Kestrel right now (predicted)</h2>' +
      '<p class="lp-sub">' + p.stage.label + ' · ' + p.band.label + ' · ' + p.melbourneTime + ' Melbourne</p></div>' +
      '<span class="lp-badge">Prediction, not an observation</span></div>' +
      '<div class="lp-birds">' + birdCard(p.dusk, 'female') + birdCard(p.kestrel, 'male') + '</div>' +
      '<div class="lp-egg-chips" aria-label="Egg predictions summary">' +
      p.eggs.map(function (e) {
        return '<span class="lp-egg-chip"><strong>Egg ' + e.n + '</strong> ' + esc(e.status) +
          ' · hatch: ' + esc(e.likelihood) + '</span>';
      }).join('') + '</div>' +
      '<p class="lp-detail">Full per-egg timelines and reasoning live in OrnOps.</p>';
  }

  var lastSig = '';
  function render() {
    try {
      if (document.hidden) return;
      var isOrnOps = /\/ornops\//.test(location.pathname);
      var host = document.getElementById('hatchCountdownCard');
      if (!host || !host.parentNode) return;
      var p = predictAt(Date.now(), readWeather());
      var sig = [p.melbourneDate, p.melbourneTime, p.stage.id, p.band.id,
                 p.weather ? Math.round(p.weather.temp) : 'nowx', isOrnOps].join('|');
      var panel = document.getElementById('livePredictionsPanel');
      if (panel && sig === lastSig) return;
      lastSig = sig;
      if (!panel) {
        panel = document.createElement('section');
        panel.id = 'livePredictionsPanel';
        panel.className = 'live-predictions aurora-card';
        panel.setAttribute('role', 'region');
        panel.setAttribute('aria-label', 'Live predictions for Dusk, Kestrel and the three eggs. Predictions, not observations.');
        host.parentNode.insertBefore(panel, host.nextSibling);
      }
      panel.innerHTML = isOrnOps ? fullHTML(p) : summaryHTML(p);
    } catch (e) {}
  }

  window.SuiteLivePredictions = {
    version: VERSION, predictAt: predictAt, stageAt: stageAt, bandAt: bandAt,
    eggs: EGGS, facts: FACTS, render: render
  };

  try {
    render();
    setInterval(render, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });
    var work = document.getElementById('work');
    if (work && window.MutationObserver) {
      new MutationObserver(function () { lastSig = ''; render(); })
        .observe(work, { childList: true });
    }
  } catch (e) {}
})();
