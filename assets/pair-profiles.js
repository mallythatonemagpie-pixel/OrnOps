/* OrnOps x WeatherOps TESTER LAB v17.0.0.22 — Dusk & Kestrel Profiles */
(function(){
  'use strict';
  const EGG1_DATE = '2026-12-18';
  const INC_START = '2026-12-20';
  const HATCH_START = '2027-01-01';
  const HATCH_END = '2027-01-03';
  const FLEDGE_START = '2027-01-13';
  const FLEDGE_END = '2027-01-17';
  const WX_KEY = 'wo_last_wx_v1516';
  const DIST_KEY = 'ornops_disturbance_v1516';
  const FEED_KEY = 'ornops_feeding_v1700';

  let activeTab = 'dusk'; // mobile switcher: 'dusk' | 'kestrel' | 'pair'

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function tGet(k, def){ return window.SuiteTesterEnv ? window.SuiteTesterEnv.get(k, def) : def; }
  function tSet(k, v){ if (window.SuiteTesterEnv) window.SuiteTesterEnv.set(k, v); }
  function nowAedtParts(){
    try {
      const d = new Date();
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
        timeZone:'Australia/Melbourne', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false
      }).formatToParts(d).map(p => [p.type, p.value]));
      return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
    } catch(e) {
      const d = new Date();
      return { date: d.toISOString().slice(0,10), time: d.toTimeString().slice(0,5) };
    }
  }
  function daysBetween(isoA, isoB){
    return Math.round((new Date(isoB + 'T00:00:00Z') - new Date(isoA + 'T00:00:00Z')) / 86400000);
  }
  function incubationDay(dateIso){
    const today = dateIso || nowAedtParts().date;
    return Math.max(1, daysBetween(INC_START, today) + 1);
  }
  function numericCue(value){ return value === null || value === undefined || typeof value === 'boolean' || (typeof value==='string' && !value.trim()) ? NaN : Number(value); }
  function regionalReading(raw){
    const age=raw?.updatedAt?Date.now()-Date.parse(raw.updatedAt):NaN;
    return raw?.region==='Buninyong'&&Number.isFinite(age)&&age>=0&&age<=3600000;
  }
  function readCurrentTempC(){
    try {
      const raw = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
      if (!regionalReading(raw)) return null;
      for (const k of ['temp', 'temperature', 'tempC', 'temp_c', 'temperature_2m']) {
        const n = numericCue(raw[k]);
        if (Number.isFinite(n)) return n;
      }
    } catch(e){}
    return null;
  }
  const HATCH_WATCH_KEY = 'hatch_watch_v17017';
  const QUICK_TAGS = [
    { id: 'singing', label: 'Singing', status: 'Dawn chorus / song' },
    { id: 'alarm', label: 'Alarm / Scold', status: 'Alarm call' },
    { id: 'flyover', label: 'Flyover', status: 'Flyover past nest' },
    { id: 'predator', label: 'Predator nearby', status: 'Alert · predator' }
  ];

  const BATTERY_KEY = 'camera_battery_v17018';
  const BEHAVIOUR_TAGS = [
    { id: 'egg_turn', label: 'Egg turning', status: 'Behaviour · Egg turn' },
    { id: 'nest_adjust', label: 'Nest adjusting', status: 'Behaviour · Lining' },
    { id: 'shade_brood', label: 'Shade-brooding', status: 'Behaviour · Heat shield' },
    { id: 'shift_change', label: 'Shift change', status: 'Behaviour · Relief' },
    { id: 'bringing_food', label: 'Bringing food', status: 'Behaviour · Food delivery' },
    { id: 'wing_stretch', label: 'Wing / stretch', status: 'Behaviour · Comfort' }
  ];
  const CALL_GUIDE = [
    { name: 'Dawn Flute Song', role: 'Territorial / mate', desc: 'Rich, mellow, unhurried warbling phrases delivered from a high perch around dawn or dusk.' },
    { name: 'Alarm Chink', role: 'Sharp repeated warning', desc: 'Metallic, insistent "chink-chink-chink" notes when startled, often rising in speed near dusk.' },
    { name: 'Predator Scold', role: 'Loud mobbing / seep', desc: 'Harsh chattering rattle or thin high "seep" warning when a cat, hawk, or currawong is close.' },
    { name: 'Chick Begging Call', role: 'Post-hatch trills', desc: 'Soft, high-pitched cheeps and quiet trills from inside the cup when an adult lands with food.' }
  ];

  const LAYOUT_KEY = 'module_layout_v17021';
  const MODULE_DEFS = [
    { id: 'digest', label: 'Daily Nest Digest' },
    { id: 'hatch', label: 'Hatch Watch' },
    { id: 'timeline', label: 'Timeline Scrubber' },
    { id: 'quick', label: 'Quick Tags & Behaviours' },
    { id: 'battery', label: 'Battery Tracker' },
    { id: 'risk', label: '48h Heat & Wind Strip' },
    { id: 'profiles', label: 'Predictions & Profiles' }
  ];
  const TIMELINE_DATES = [];
  for (let i = 0; i <= 30; i++) {
    const dt = new Date(Date.UTC(2026, 11, 18 + i));
    TIMELINE_DATES.push(dt.toISOString().slice(0, 10));
  }
  const TIMELINE_MILESTONES = {
    '2026-12-18': 'Egg #1 laid',
    '2026-12-20': '3 eggs · Incubation start',
    '2027-01-01': 'Hatch window opens',
    '2027-01-03': 'Hatch window closes',
    '2027-01-13': 'Est. fledging starts',
    '2027-01-17': 'Est. fledging ends'
  };

  let layoutOpen = false;
  let selectedTimelineDate = null;

  function defaultLayout(){
    return { order: MODULE_DEFS.map(m => m.id), hidden: {} };
  }
  function getLayout(){
    const def = defaultLayout();
    const saved = tGet(LAYOUT_KEY, null);
    if (!saved || !Array.isArray(saved.order)) return def;
    const validIds = new Set(MODULE_DEFS.map(m => m.id));
    const seen = new Set();
    const order = [];
    saved.order.forEach(id => { if (validIds.has(id) && !seen.has(id)) { seen.add(id); order.push(id); } });
    MODULE_DEFS.forEach(m => { if (!seen.has(m.id)) order.push(m.id); });
    const hidden = (saved.hidden && typeof saved.hidden === 'object') ? Object.assign({}, saved.hidden) : {};
    return { order, hidden };
  }
  function setLayout(next){
    tSet(LAYOUT_KEY, next);
    renderModalBody();
    return next;
  }
  function moveModule(id, dir){
    const lay = getLayout();
    const idx = lay.order.indexOf(id);
    if (idx === -1) return lay;
    const target = idx + (dir < 0 ? -1 : 1);
    if (target < 0 || target >= lay.order.length) return lay;
    const tmp = lay.order[idx];
    lay.order[idx] = lay.order[target];
    lay.order[target] = tmp;
    return setLayout(lay);
  }
  function toggleModuleVisible(id){
    const lay = getLayout();
    lay.hidden[id] = !lay.hidden[id];
    return setLayout(lay);
  }
  function resetLayout(){
    return setLayout(defaultLayout());
  }
  function selectTimelineDate(iso){
    if (TIMELINE_DATES.indexOf(iso) !== -1) selectedTimelineDate = iso;
    renderModalBody();
    return selectedTimelineDate;
  }

  function renderLayoutBar(lay){
    const rows = layoutOpen
      ? `<div data-layout-panel="open" style="display:flex;flex-direction:column;gap:5px;margin-top:8px;">` +
          lay.order.map((id, idx) => {
            const meta = MODULE_DEFS.find(m => m.id === id) || { label: id };
            const isHidden = !!lay.hidden[id];
            return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:9px;background:rgba(0,0,0,0.24);border:1px solid rgba(255,255,255,0.08);font-size:11px;">` +
              `<button type="button" data-pp-mod-vis="${id}" style="border:1px solid ${isHidden?'rgba(248,113,113,0.45)':'rgba(94,234,212,0.45)'};background:${isHidden?'rgba(127,29,29,0.25)':'rgba(45,212,191,0.14)'};color:${isHidden?'#fecaca':'#99f6e4'};border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;cursor:pointer;">${isHidden?'Hidden':'Shown'}</button>` +
              `<span style="flex:1;opacity:${isHidden?'.55':'1'};">${esc(meta.label)}</span>` +
              `<div style="display:flex;gap:4px;">` +
                `<button type="button" data-pp-mod-up="${id}" ${idx===0?'disabled':''} aria-label="Move ${esc(meta.label)} up" style="border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#cbd5e1;border-radius:6px;padding:2px 7px;font-size:10.5px;cursor:pointer;opacity:${idx===0?'.35':'1'};">&uarr;</button>` +
                `<button type="button" data-pp-mod-dn="${id}" ${idx===lay.order.length-1?'disabled':''} aria-label="Move ${esc(meta.label)} down" style="border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#cbd5e1;border-radius:6px;padding:2px 7px;font-size:10.5px;cursor:pointer;opacity:${idx===lay.order.length-1?'.35':'1'};">&darr;</button>` +
              `</div>` +
            `</div>`;
          }).join('') +
        `</div>`
      : '';
    return `<section style="padding:8px 12px;border-radius:12px;border:1px solid rgba(130,203,174,0.22);background:rgba(10,20,18,0.72);margin-bottom:10px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
        `<button type="button" data-pp-act="toggle-layout" aria-expanded="${layoutOpen?'true':'false'}" style="border:1px solid rgba(94,234,212,0.38);background:rgba(45,212,191,0.1);color:#99f6e4;border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:700;cursor:pointer;">${layoutOpen?'Hide Customize Layout':'Customize Layout'}</button>` +
        (layoutOpen ? `<button type="button" data-pp-act="reset-layout" style="border:1px solid rgba(255,255,255,0.2);background:transparent;color:#cbd5e1;border-radius:999px;padding:3px 10px;font-size:10.5px;cursor:pointer;">Reset Layout</button>` : `<span style="font-size:10px;opacity:.65;">Reorder or hide cards</span>`) +
      `</div>` +
      rows +
    `</section>`;
  }

  function renderTimelineScrubber(){
    const liveDate = nowAedtParts().date;
    const sel = selectedTimelineDate || (TIMELINE_DATES.indexOf(liveDate) !== -1 ? liveDate : '2026-12-20');
    const allLogs = tGet('pair_logs_v17007', []) || [];
    const byDate = {};
    allLogs.forEach(ev => {
      if (!ev || !ev.date) return;
      if (!byDate[ev.date]) byDate[ev.date] = [];
      byDate[ev.date].push(ev);
    });
    const cells = TIMELINE_DATES.map((iso) => {
      const isHatch = iso >= HATCH_START && iso <= HATCH_END;
      const isFledge = iso >= FLEDGE_START && iso <= FLEDGE_END;
      const isMilestone = !!TIMELINE_MILESTONES[iso];
      const count = (byDate[iso] || []).length;
      const isSel = iso === sel;
      const bg = isSel ? 'rgba(251,191,36,0.32)' : (isHatch ? 'rgba(251,191,36,0.14)' : (isFledge ? 'rgba(94,234,212,0.12)' : 'rgba(255,255,255,0.04)'));
      const bd = isSel ? 'rgba(251,191,36,0.85)' : (isMilestone ? 'rgba(251,191,36,0.45)' : 'rgba(255,255,255,0.1)');
      const dot = count > 0 ? `<span style="width:5px;height:5px;border-radius:999px;background:#5eead4;display:block;margin:2px auto 0;"></span>` : `<span style="width:5px;height:5px;display:block;margin:2px auto 0;opacity:0;"></span>`;
      return `<button type="button" data-pp-tl-date="${iso}" title="${iso}${TIMELINE_MILESTONES[iso]?' — '+TIMELINE_MILESTONES[iso]:''}${count?' ('+count+' log)':''}" style="flex:1 0 18px;padding:3px 1px;border-radius:6px;border:1px solid ${bd};background:${bg};color:${isSel?'#fde68a':'#cbd5e1'};font-size:9px;cursor:pointer;text-align:center;">${iso.slice(8)}${dot}</button>`;
    }).join('');

    const dayLogs = byDate[sel] || [];
    const msLabel = TIMELINE_MILESTONES[sel] ? `<span style="padding:1px 6px;border-radius:999px;font-size:9.5px;border:1px solid rgba(251,191,36,0.5);background:rgba(251,191,36,0.14);color:#fde68a;">${esc(TIMELINE_MILESTONES[sel])}</span>` : '';
    const logsHtml = dayLogs.length
      ? dayLogs.slice(0, 6).map(ev =>
          `<div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.035);">` +
            `<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong style="color:#fde68a;">${esc(ev.bird||'Pair')}</strong> &middot; ${esc(ev.title||'')}</span>` +
            `<span style="opacity:.72;white-space:nowrap;font-size:10px;">${esc(ev.time||'')}</span>` +
          `</div>`
        ).join('')
      : `<div style="font-size:11px;opacity:.68;">No tester logs recorded on ${esc(sel)}.</div>`;

    return `<section data-timeline-scrubber="1" style="padding:10px 12px;border-radius:14px;border:1px solid rgba(130,203,174,0.26);background:rgba(10,20,18,0.82);margin-bottom:12px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">` +
        `<strong style="font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:#82cbae;">Nest #1 Timeline Scrubber</strong>` +
        `<span style="font-size:10px;opacity:.75;">Dec 18 (Egg #1) &rarr; Jan 17 (Est. Fledge)</span>` +
      `</div>` +
      `<div style="display:flex;gap:3px;overflow-x:auto;padding-bottom:4px;">${cells}</div>` +
      `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0 4px;font-size:11px;">` +
        `<strong style="color:#fde68a;">${esc(sel)}</strong>${msLabel}` +
      `</div>` +
      `<div style="display:flex;flex-direction:column;gap:4px;">${logsHtml}</div>` +
    `</section>`;
  }

  let callGuideOpen = false;
  let quickSheetOpen = false;

  function logBehaviourTag(behId){
    const def = BEHAVIOUR_TAGS.find(t => t.id === behId);
    if (!def) return null;
    const wx = readCurrentWxCue();
    const cue = [
      wx.tempC !== null ? `${Math.round(wx.tempC)}°C` : null,
      wx.windKmh !== null ? `${Math.round(wx.windKmh)} km/h` : null
    ].filter(Boolean).join(' · ');
    const title = cue ? `${def.label} (${cue})` : def.label;
    logTesterEvent('Pair', `beh_${def.id}`, title, def.status);
    if (quickSheetOpen) renderQuickSheetBody();
    return { tag: def.label, tempC: wx.tempC, windKmh: wx.windKmh };
  }

  function getBatteryState(dateOverride){
    const stored = tGet(BATTERY_KEY, null);
    const live = nowAedtParts();
    const today = dateOverride || live.date;
    const daysToHatch = daysBetween(today, HATCH_START);
    const wx = readCurrentWxCue();
    let hourlyPeak = null;
    try {
      const raw = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
      if (regionalReading(raw) && Array.isArray(raw.hourlyTemp) && raw.hourlyTemp.length) {
        const valid = raw.hourlyTemp.map(numericCue).filter(Number.isFinite);
        hourlyPeak = valid.length ? Math.max(...valid) : null;
      }
    } catch(e){}
    const nearHeat = (wx.tempC !== null && wx.tempC >= 32) || (hourlyPeak !== null && hourlyPeak >= 32);
    const nearHatch = daysToHatch >= -2 && daysToHatch <= 7;
    if (!stored || !stored.swappedMs) {
      return {
        set: false, swappedDate: null, swappedTime: null, daysElapsed: null,
        nearHeat, nearHatch,
        alertNote: (nearHeat || nearHatch) ? 'Pre-hatch / heat check recommended — log your next Blink battery swap.' : null
      };
    }
    const daysElapsed = Math.max(0, Math.floor((Date.now() - Number(stored.swappedMs)) / 86400000));
    return {
      set: true, swappedDate: stored.swappedDate || null, swappedTime: stored.swappedTime || null,
      daysElapsed, nearHeat, nearHatch,
      alertNote: (nearHeat || nearHatch) && daysElapsed >= 14
        ? 'Check battery level before peak heat or Hatch Window (Jan 1–3).'
        : ((nearHeat || nearHatch) ? 'Pre-hatch / heat cue active — battery swap logged recently.' : null)
    };
  }

  function logBatterySwap(){
    const now = nowAedtParts();
    const rec = { swappedMs: Date.now(), swappedDate: now.date, swappedTime: now.time };
    tSet(BATTERY_KEY, rec);
    logTesterEvent('Pair', 'battery_swap', `Blink battery swapped (${now.date.slice(5)} ${now.time})`, 'Maintenance');
    return getBatteryState();
  }

  function computeDailyDigest(dateOverride){
    const today = dateOverride || nowAedtParts().date;
    const logs = (tGet('pair_logs_v17007', []) || []).filter(ev => ev && ev.date === today);
    let calls = 0, behaviours = 0, sightings = 0, feeds = 0;
    const bins = new Array(24).fill(0);
    logs.forEach(ev => {
      const k = String(ev.kind || '');
      if (k.startsWith('quick_')) calls++;
      else if (k.startsWith('beh_')) behaviours++;
      else if (k === 'mate_feed' || k === 'chick_feed_timer') feeds++;
      else if (k === 'sighting' || k === 'on_nest' || k === 'actual_override') sightings++;
      const m = String(ev.time || '').match(/^(\d{1,2}):/);
      if (m) {
        const h = Number(m[1]) % 24;
        if (h >= 0 && h < 24) bins[h]++;
      }
    });
    const total = logs.length;
    const maxBin = Math.max(1, ...bins);
    let busiestHour = null;
    if (total > 0) {
      let best = 0;
      for (let h = 1; h < 24; h++) if (bins[h] > bins[best]) best = h;
      busiestHour = best;
    }
    return { date: today, total, calls, behaviours, sightings, feeds, bins, maxBin, busiestHour };
  }

  function renderDailyDigestCard(d){
    if (d.total === 0) {
      return `<section data-daily-digest="empty" style="padding:10px 12px;border-radius:14px;border:1px solid rgba(148,163,184,0.24);background:rgba(15,23,42,0.38);margin-bottom:12px;font-size:11.5px;color:#cbd5e1;">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
          `<strong style="font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:#93c5fd;">Daily Nest Digest &middot; ${esc(d.date.slice(5))}</strong>` +
          `<span style="font-size:10.5px;opacity:.75;">No tester logs yet today</span>` +
        `</div>` +
      `</section>`;
    }
    const bars = d.bins.map((v, h) => {
      const x = (h * 10 + 1).toFixed(1);
      const bh = v > 0 ? Math.max(4, Math.round((v / d.maxBin) * 20)) : 2;
      const y = (24 - bh).toFixed(1);
      const col = v > 0 ? (h === d.busiestHour ? '#fbbf24' : '#5eead4') : 'rgba(255,255,255,0.1)';
      return `<rect x="${x}" y="${y}" width="8" height="${bh}" rx="1.2" fill="${col}"><title>${String(h).padStart(2,'0')}:00 — ${v} log(s)</title></rect>`;
    }).join('');
    return `<section data-daily-digest="active" style="padding:10px 12px;border-radius:14px;border:1px solid rgba(94,234,212,0.32);background:rgba(12,32,30,0.48);margin-bottom:12px;font-size:11.5px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">` +
        `<strong style="font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:#7df3de;">Daily Nest Digest &middot; ${esc(d.date.slice(5))}</strong>` +
        `<span style="font-size:10.5px;opacity:.86;">${d.calls} calls &middot; ${d.behaviours} behaviours &middot; ${d.sightings} sightings &middot; ${d.feeds} feeds</span>` +
      `</div>` +
      `<svg viewBox="0 0 240 24" width="100%" height="24" preserveAspectRatio="none" role="img" aria-label="24-hour Nest #1 activity strip" style="display:block;border-radius:4px;background:rgba(0,0,0,0.22);">${bars}</svg>` +
      `<div style="display:flex;justify-content:space-between;font-size:9.5px;opacity:.65;margin-top:3px;"><span>00:00</span><span>Peak: ${d.busiestHour !== null ? String(d.busiestHour).padStart(2,'0') + ':00' : '—'}</span><span>23:00</span></div>` +
    `</section>`;
  }

  function renderBatteryCard(b){
    const summary = b.set
      ? `Last swap: <strong>${esc((b.swappedDate||'').slice(5))} ${esc(b.swappedTime||'')}</strong> &middot; ${b.daysElapsed}d elapsed`
      : 'Not logged yet';
    return `<section data-battery-card="${b.set?'set':'unset'}" style="padding:10px 12px;border-radius:14px;border:1px solid ${b.alertNote?'rgba(251,191,36,0.45)':'rgba(130,203,174,0.22)'};background:rgba(10,20,18,0.82);margin-bottom:12px;font-size:11.5px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
        `<div><strong style="font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:#fde68a;display:block;margin-bottom:2px;">Blink Camera Battery</strong><span style="opacity:.86;">${summary}</span></div>` +
        `<button type="button" data-pp-act="battery-swap" style="border:1px solid rgba(251,191,36,0.52);background:rgba(251,191,36,0.14);color:#fde68a;border-radius:999px;padding:5px 12px;font-size:11px;font-weight:700;cursor:pointer;">Swapped Now</button>` +
      `</div>` +
      (b.alertNote ? `<div style="font-size:10.5px;color:#fde68a;opacity:.88;margin-top:5px;">${esc(b.alertNote)}</div>` : '') +
    `</section>`;
  }

  function renderCallGuide(){
    const body = callGuideOpen
      ? `<div data-call-guide-body="open" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:6px;margin-top:8px;">` +
          CALL_GUIDE.map(c =>
            `<div style="padding:7px 9px;border-radius:10px;background:rgba(0,0,0,0.24);border:1px solid rgba(255,255,255,0.08);">` +
              `<div style="font-size:11.5px;font-weight:700;color:#fde68a;">${esc(c.name)}</div>` +
              `<div style="font-size:9.5px;opacity:.68;margin-bottom:2px;">${esc(c.role)}</div>` +
              `<div style="font-size:10.5px;opacity:.82;line-height:1.35;">${esc(c.desc)}</div>` +
            `</div>`
          ).join('') +
        `</div>`
      : '';
    return `<div style="margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.08);">` +
      `<button type="button" data-pp-act="toggle-call-guide" aria-expanded="${callGuideOpen?'true':'false'}" style="border:1px solid rgba(251,191,36,0.38);background:rgba(251,191,36,0.08);color:#fde68a;border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:700;cursor:pointer;">${callGuideOpen?'Hide Call Guide':'Offline Blackbird Call Guide'}</button>` +
      body +
    `</div>`;
  }

  function renderBehavioursRow(){
    return `<div data-behaviours-bar="1" style="margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.08);">` +
      `<div style="font-size:9.5px;text-transform:uppercase;letter-spacing:.08em;color:#f5d073;font-weight:700;margin-bottom:6px;">Nesting Behaviours</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px;">` +
        BEHAVIOUR_TAGS.map(t =>
          `<button type="button" data-pp-beh="${t.id}" style="border:1px solid rgba(245,196,81,0.38);background:rgba(245,196,81,0.1);color:#fde68a;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">${esc(t.label)}</button>`
        ).join('') +
      `</div>` +
    `</div>`;
  }

  function readCurrentWxCue(){
    try {
      const raw = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
      if (!regionalReading(raw)) return { tempC: null, windKmh: null };
      let tempC = null, windKmh = null;
      for (const k of ['temp', 'temperature', 'tempC', 'temp_c', 'temperature_2m']) {
        const n = numericCue(raw[k]);
        if (Number.isFinite(n)) { tempC = n; break; }
      }
      for (const k of ['wind', 'windKmh', 'wind_speed_10m', 'windSpeed', 'wind_kmh']) {
        const n = numericCue(raw[k]);
        if (Number.isFinite(n)) { windKmh = n; break; }
      }
      return { tempC, windKmh };
    } catch(e) { return { tempC: null, windKmh: null }; }
  }

  function getHatchWatchState(dateOverride){
    const live = nowAedtParts();
    const date = dateOverride || live.date;
    const day = incubationDay(date);
    const inHatchWindow = date >= HATCH_START && date <= HATCH_END;
    const daysToHatch = daysBetween(date, HATCH_START);
    const stored = tGet(HATCH_WATCH_KEY, {}) || {};
    const hatched = Math.max(0, Number(stored.hatched) || 0);
    const pipCount = Math.max(0, Number(stored.pipCount) || 0);
    const lastPip = stored.lastPip || null;
    const lastFeedMs = Number(stored.lastFeedMs) || 0;
    const lastFeedLabel = stored.lastFeedLabel || null;
    let sinceFeedMin = null;
    if (lastFeedMs > 0) sinceFeedMin = Math.max(0, Math.round((Date.now() - lastFeedMs) / 60000));
    return {
      date, day, inHatchWindow, daysToHatch,
      mode: inHatchWindow ? 'active' : (date > HATCH_END ? 'post' : 'countdown'),
      modeLabel: inHatchWindow ? 'Hatch Watch · ACTIVE (Jan 1–3)' : (date > HATCH_END ? 'Hatch window elapsed · outcome unconfirmed' : `Day ${day} · Hatch window Jan 1–3 (${Math.max(0, daysToHatch)}d)`),
      hatched, pipCount, lastPip, lastFeedMs, lastFeedLabel, sinceFeedMin
    };
  }

  function logHatchAction(kind){
    const now = nowAedtParts();
    const stored = Object.assign({ hatched: 0, pipCount: 0, lastPip: null, lastFeedMs: 0, lastFeedLabel: null }, tGet(HATCH_WATCH_KEY, {}) || {});
    if (kind === 'pip') {
      stored.pipCount = (Number(stored.pipCount) || 0) + 1;
      stored.lastPip = `${now.date.slice(5)} ${now.time}`;
      tSet(HATCH_WATCH_KEY, stored);
      logTesterEvent('Pair', 'pip_heard', 'Pip heard at Nest #1', 'Hatch watch');
    } else if (kind === 'hatch-add') {
      stored.hatched = Math.min(3, Math.max(0, Number(stored.hatched) || 0) + 1);
      if (stored.hatched === Math.max(0, Number(tGet(HATCH_WATCH_KEY, {})?.hatched) || 0)) return getHatchWatchState();
      tSet(HATCH_WATCH_KEY, stored);
      logTesterEvent('Pair', 'chick_hatched', `Chick hatched (+1 · total ${stored.hatched})`, 'Hatching');
    } else if (kind === 'hatch-undo') {
      if (!(Number(stored.hatched)>0)) return getHatchWatchState();
      stored.hatched = Math.max(0, (Number(stored.hatched) || 0) - 1);
      tSet(HATCH_WATCH_KEY, stored);
      if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('tap', false);
      logTesterEvent('Pair', 'chick_hatch_correction', `Hatch count corrected (−1 · total ${stored.hatched})`, 'Correction');
    } else if (kind === 'feed') {
      stored.lastFeedMs = Date.now();
      stored.lastFeedLabel = `${now.date.slice(5)} ${now.time}`;
      tSet(HATCH_WATCH_KEY, stored);
      logTesterEvent('Pair', 'chick_feed_timer', `Feed logged (${now.time} AEDT)`, 'Feeding');
    }
    return getHatchWatchState();
  }

  function logQuickTag(tagId){
    const def = QUICK_TAGS.find(t => t.id === tagId);
    if (!def) return null;
    const wx = readCurrentWxCue();
    const cue = [
      wx.tempC !== null ? `${Math.round(wx.tempC)}°C` : null,
      wx.windKmh !== null ? `${Math.round(wx.windKmh)} km/h` : null
    ].filter(Boolean).join(' · ');
    const title = cue ? `${def.label} (${cue})` : def.label;
    logTesterEvent('Pair', `quick_${def.id}`, title, def.status);
    return { tag: def.label, tempC: wx.tempC, windKmh: wx.windKmh };
  }

  function renderHatchWatchCard(hw){
    const active = hw.mode === 'active';
    const bd = active ? 'rgba(251,191,36,0.62)' : 'rgba(94,234,212,0.3)';
    const bg = active ? 'linear-gradient(135deg,rgba(69,39,6,0.52),rgba(20,26,22,0.9))' : 'rgba(10,20,18,0.82)';
    const feedTxt = hw.sinceFeedMin !== null
      ? `${hw.sinceFeedMin}m ago (${esc(hw.lastFeedLabel || '')})`
      : 'No feed logged yet';
    return `<section data-hatch-watch-card="${hw.mode}" style="padding:12px 14px;border-radius:14px;border:1px solid ${bd};background:${bg};margin-bottom:12px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">` +
        `<div style="display:flex;align-items:center;gap:7px;">` +
          `<span style="padding:2px 8px;border-radius:999px;font-size:9.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;border:1px solid ${active?'rgba(251,191,36,0.65)':'rgba(94,234,212,0.4)'};background:${active?'rgba(251,191,36,0.2)':'rgba(45,212,191,0.12)'};color:${active?'#fde68a':'#7df3de'};">${active?'ACTIVE WATCH':'HATCH WATCH'}</span>` +
          `<strong style="font-size:12.5px;color:${active?'#fde68a':'#e6f4f0'};">${esc(hw.modeLabel)}</strong>` +
        `</div>` +
        `<span style="font-size:11px;opacity:.78;">Hatched: <strong style="color:#fde68a;">${hw.hatched}/3</strong> &middot; Pips: <strong>${hw.pipCount}</strong></span>` +
      `</div>` +
      `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">` +
        `<button type="button" data-pp-act="hw-pip" style="border:1px solid rgba(251,191,36,0.5);background:rgba(251,191,36,0.14);color:#fde68a;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;">Pip heard</button>` +
        `<button type="button" data-pp-act="hw-hatch-add" style="border:1px solid rgba(94,234,212,0.52);background:rgba(45,212,191,0.16);color:#99f6e4;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;">Chick hatched (+1)</button>` +
        `<button type="button" data-pp-act="hw-hatch-undo" style="border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.06);color:#cbd5e1;border-radius:999px;padding:5px 10px;font-size:11px;cursor:pointer;">Undo</button>` +
        `<button type="button" data-pp-act="hw-feed" style="border:1px solid rgba(163,230,53,0.45);background:rgba(132,204,22,0.14);color:#d9f99d;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;">Log feed</button>` +
        `<span style="font-size:10.5px;opacity:.76;margin-left:auto;">Last feed: ${feedTxt}</span>` +
      `</div>` +
    `</section>`;
  }

  function renderQuickTagsBar(){
    const wx = readCurrentWxCue();
    const wxText = [wx.tempC !== null ? `${Math.round(wx.tempC)}°C` : null, wx.windKmh !== null ? `${Math.round(wx.windKmh)} km/h` : null].filter(Boolean).join(' · ') || 'No cached wx';
    return `<section data-quick-tags-bar="1" style="padding:10px 12px;border-radius:14px;border:1px solid rgba(130,203,174,0.24);background:rgba(10,20,18,0.82);margin-bottom:12px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:7px;">` +
        `<span style="font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:#82cbae;font-weight:700;">Dawn Chorus &amp; Alarm Quick Tags</span>` +
        `<span style="font-size:10px;opacity:.7;">Stamps AEDT + ${esc(wxText)} &rarr; tester_*</span>` +
      `</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px;">` +
        QUICK_TAGS.map(t => {
          const isAlert = t.id === 'alarm' || t.id === 'predator';
          return `<button type="button" data-pp-qtag="${t.id}" style="border:1px solid ${isAlert?'rgba(248,113,113,0.48)':'rgba(94,234,212,0.42)'};background:${isAlert?'rgba(127,29,29,0.28)':'rgba(45,212,191,0.12)'};color:${isAlert?'#fecaca':'#ccfbf1'};border-radius:999px;padding:5px 12px;font-size:11.5px;font-weight:700;cursor:pointer;">${esc(t.label)}</button>`;
        }).join('') +
      `</div>` +
      renderBehavioursRow() + renderCallGuide() +
      (function(){ const tl = (tGet('pair_logs_v17007', []) || []).slice(0, 4); if (!tl.length) return ''; return `<div data-tester-events-list="1" style="margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:4px;">` + `<div style="font-size:9.5px;text-transform:uppercase;letter-spacing:.08em;opacity:.65;font-weight:700;">Recent Tester Events</div>` + tl.map(ev => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.035);">` + `<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong style="color:#fde68a;">${esc(ev.bird||'Pair')}</strong> &middot; ${esc(ev.title||'')}</span>` + `<span style="opacity:.72;white-space:nowrap;font-size:10px;">${esc((ev.date||'').slice(5))} ${esc(ev.time||'')}</span></div>`).join('') + `</div>`; })() +
    `</section>`;
  }

  function parseMins(hhmm){
    const m = String(hhmm || '00:00').match(/(\d{1,2}):(\d{2})/);
    if (!m) return 0;
    const h = Number(m[1]) % 24;
    return h * 60 + Number(m[2]);
  }
  function computePredictions(opts){
    const live = nowAedtParts();
    const date = (opts && opts.date) || live.date;
    const time = (opts && opts.time) || live.time;
    const tempC = (opts && opts.tempC !== undefined) ? opts.tempC : readCurrentTempC();
    const hasTemp = typeof tempC === 'number' && Number.isFinite(tempC);
    const isHot = hasTemp && tempC >= 32;
    const mins = parseMins(time);
    const day = incubationDay(date);
    const daysToHatch = daysBetween(date, HATCH_START);
    const inHatchWindow = date >= HATCH_START && date <= HATCH_END;
    const inFledgeWindow = date >= FLEDGE_START && date <= FLEDGE_END;
    const postHatch = date > HATCH_END;
    const countdown = inHatchWindow
      ? `Day ${day} · Hatch window`
      : postHatch
        ? `Hatch window elapsed · outcome unconfirmed`
        : daysToHatch === 1
          ? `Day ${day} · Hatch ~1 day`
          : `Day ${day} · Hatch ~${Math.max(0, daysToHatch)} days`;

    let dusk;
    if (inHatchWindow) {
      dusk = { label: 'Pip / hatch watch', detail: 'Check for eggshell movement, soft pipping, or restless turns.', tone: 'amber' };
    } else if (isHot && mins >= 660 && mins < 1140) {
      dusk = { label: 'Likely shade-brooding / heat watch', detail: `Temp cue ${Math.round(tempC)}°C — watch for gular fluttering or wing-shielding.`, tone: 'heat' };
    } else if (inFledgeWindow) {
      dusk = { label: 'Est. fledgling care / departure', detail: 'Estimated fledging window (Jan 13–17); adults may call nearby.', tone: 'teal' };
    } else if (postHatch) {
      dusk = { label: 'Possible post-hatch behaviour', detail: 'If hatching is confirmed, watch for warmth and feed runs. Dates alone do not establish hatching.', tone: 'teal' };
    } else if (mins >= 480 && mins < 660) {
      dusk = { label: 'Possible brief forage break', detail: 'Mid-morning cool window — short off-nest recesses are typical.', tone: 'gold' };
    } else {
      dusk = { label: 'Likely incubating (tight sit)', detail: 'Dawn, evening, night, or cooler hours favour steady sitting on the 3 eggs.', tone: 'warm' };
    }

    let kestrel;
    if (isHot && mins >= 660 && mins < 1140) {
      kestrel = { label: 'Likely resting in shade / keeping watch', detail: `Temp cue ${Math.round(tempC)}°C — males typically reduce active foraging in peak heat.`, tone: 'heat' };
    } else if (mins >= 270 && mins < 390) {
      kestrel = { label: 'Likely dawn chorus & perimeter watch', detail: 'Pre-dawn to early-morning vocal & territorial window near Nest #1.', tone: 'gold' };
    } else if (mins >= 390 && mins < 1170) {
      kestrel = { label: 'Likely guarding nearby / forage runs', detail: inHatchWindow ? 'Hatch window — watch for extra visits or food deliveries.' : 'Daylight window — patrolling shrubs and making intermittent nest checks.', tone: 'teal' };
    } else {
      kestrel = { label: 'Likely roosting near nest', detail: 'Evening/night — male usually roosts quietly in dense cover nearby.', tone: 'calm' };
    }

    return {
      date, time, tempC: hasTemp ? tempC : null, day, daysToHatch,
      inHatchWindow, inFledgeWindow, countdown,
      dusk, kestrel,
      meta: { egg1: EGG1_DATE, incStart: INC_START, hatch: `${HATCH_START}..${HATCH_END}`, fledge: `${FLEDGE_START}..${FLEDGE_END}` }
    };
  }
  function renderPredStrip(birdKey, pred, countdownText, tempC){
    const palette = {
      heat:  { bd:'rgba(248,113,113,0.52)', bg:'rgba(127,29,29,0.28)', fg:'#fecaca', tag:'rgba(248,113,113,0.2)' },
      amber: { bd:'rgba(251,191,36,0.58)',  bg:'rgba(69,39,6,0.42)',   fg:'#fde68a', tag:'rgba(251,191,36,0.18)' },
      gold:  { bd:'rgba(245,196,81,0.46)',  bg:'rgba(48,35,10,0.38)',  fg:'#f5d073', tag:'rgba(245,196,81,0.15)' },
      warm:  { bd:'rgba(217,160,102,0.42)', bg:'rgba(42,26,12,0.38)',  fg:'#fde6c4', tag:'rgba(217,160,102,0.16)' },
      teal:  { bd:'rgba(94,234,212,0.4)',   bg:'rgba(12,42,38,0.4)',   fg:'#ccfbf1', tag:'rgba(94,234,212,0.14)' },
      calm:  { bd:'rgba(148,163,184,0.35)', bg:'rgba(15,23,42,0.42)',  fg:'#e2e8f0', tag:'rgba(148,163,184,0.14)' }
    }[pred.tone] || { bd:'rgba(130,203,174,0.36)', bg:'rgba(12,30,27,0.4)', fg:'#e6f4f0', tag:'rgba(130,203,174,0.14)' };
    const tempChip = (tempC !== null) ? `<span style="padding:1px 6px;border-radius:999px;font-size:9.5px;border:1px solid rgba(255,255,255,0.16);opacity:.88;">${Math.round(tempC)}°C</span>` : '';
    const act = birdKey === 'dusk' ? 'dusk-seen-pred' : 'kestrel-seen-pred';
    return `<div data-pp-pred="${birdKey}" style="padding:9px 10px;border-radius:12px;border:1px solid ${palette.bd};background:${palette.bg};display:flex;flex-direction:column;gap:5px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">` +
        `<span style="font-size:9.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:${palette.fg};opacity:.9;">Predicted · not live camera</span>` +
        `<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">${countdownText ? `<span style="padding:1px 7px;border-radius:999px;font-size:9.5px;font-weight:700;background:${palette.tag};color:${palette.fg};">${esc(countdownText)}</span>` : ''}${tempChip}</div>` +
      `</div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
        `<div style="min-width:0;flex:1 1 160px;">` +
          `<div style="font-size:12.5px;font-weight:700;color:${palette.fg};">${esc(pred.label)}</div>` +
          `<div style="font-size:10.5px;opacity:.78;line-height:1.35;margin-top:1px;">${esc(pred.detail)}</div>` +
        `</div>` +
        `<button type="button" data-pp-act="${act}" style="flex:0 0 auto;border:1px solid ${palette.bd};background:rgba(0,0,0,0.28);color:${palette.fg};border-radius:999px;padding:4px 9px;font-size:10.5px;font-weight:700;cursor:pointer;white-space:nowrap;">Log as Seen</button>` +
      `</div>` +
    `</div>`;
  }
  function loadArchive(){
    try {
      const el = document.getElementById('archive');
      if (!el) return [];
      const parsed = JSON.parse(el.textContent || '{}');
      return Array.isArray(parsed.entries) ? parsed.entries : [];
    } catch(e) { return []; }
  }
  function loadDisturbance(){
    try {
      const live = JSON.parse(localStorage.getItem(DIST_KEY) || '[]');
      return Array.isArray(live) ? live : [];
    } catch(e) { return []; }
  }
  function computeStats(){
    const arch = loadArchive();
    const testerLogs = tGet('pair_logs_v17007', []);
    const dist = loadDisturbance();
    const returnTimes = dist.map(d => Number(d.returnMin)).filter(n => Number.isFinite(n) && n > 0);
    const avgReturn = returnTimes.length ? (returnTimes.reduce((a,b)=>a+b,0) / returnTimes.length).toFixed(1) + ' min' : 'No return times yet';

    const duskArch = arch.filter(e => /dusk/i.test(String(e.actor||'') + ' ' + String(e.title||'')));
    const kestrelArch = arch.filter(e => /kestrel/i.test(String(e.actor||'') + ' ' + String(e.title||'')));
    const mateFeedsArch = arch.filter(e => e.id === 'rec-2026-12-23-1003-mate-feeding' || /mate feeding/i.test(String(e.title||''))).length;
    const forageArch = kestrelArch.filter(e => /forag|sentinel|arrive|check|visit/i.test(String(e.title||'') + ' ' + String(e.note||''))).length;

    let liveFeed = {};
    try { liveFeed = JSON.parse(localStorage.getItem(FEED_KEY) || '{}') || {}; } catch(e){}
    const testerFeeds = Number(tGet('kestrel_mate_feeds_v17007', 0)) || 0;
    const testerShifts = Number(tGet('kestrel_feed_shifts_v17007', 0)) || 0;
    const chickShifts = (Number(liveFeed.kestrel) || 0) + testerShifts;

    const duskTester = testerLogs.filter(x => x.bird === 'Dusk');
    const kestrelTester = testerLogs.filter(x => x.bird === 'Kestrel');
    const latestDusk = duskTester[0] ? duskTester[0].status : (duskArch.slice(-1)[0]?.status || 'On nest');

    return {
      day: incubationDay(),
      dusk: {
        status: latestDusk,
        avgReturn,
        streak: `Day ${incubationDay()} of 12–14`,
        recent: [...duskTester, ...duskArch.slice().reverse()].slice(0, 6)
      },
      kestrel: {
        mateFeeds: mateFeedsArch + testerFeeds,
        foragingLogs: forageArch + kestrelTester.filter(x => x.kind === 'sighting').length,
        chickShifts,
        recent: [...kestrelTester, ...kestrelArch.slice().reverse()].slice(0, 6)
      },
      recentTester: testerLogs.slice(0, 6),
      pairMoments: [
        { date: '20 Dec', label: '3 Eggs & Overnight Sit', note: 'Sustained incubation onset' },
        { date: '23 Dec · 10:03 AM', label: 'Mate Feeding', note: 'Kestrel feeds Dusk on nest' },
        { date: '23 Dec · 8:33 PM', label: 'Pair Check-In', note: 'Evening visit recorded' },
        { date: '1–3 Jan', label: 'Hatch Window', note: 'Expected 12–14 days from 20 Dec' }
      ]
    };
  }

  function svgDusk(){
    return `<svg viewBox="0 0 64 48" width="52" height="39" aria-hidden="true" style="flex:0 0 auto;">` +
      `<ellipse cx="32" cy="30" rx="17" ry="11" fill="#6b4423" stroke="#d9a066" stroke-width="1.2"/>` +
      `<circle cx="44" cy="19" r="7.5" fill="#5c3a1e" stroke="#d9a066" stroke-width="1.1"/>` +
      `<polygon points="50,18 60,20 50,22" fill="#b4834b"/>` +
      `<circle cx="46.5" cy="17.8" r="1.2" fill="#f5e6cf"/>` +
      `<path d="M16 29 L4 22 L8 31 Z" fill="#4f3118"/>` +
    `</svg>`;
  }
  function svgKestrel(){
    return `<svg viewBox="0 0 64 48" width="52" height="39" aria-hidden="true" style="flex:0 0 auto;">` +
      `<ellipse cx="32" cy="30" rx="17" ry="11" fill="#10181b" stroke="#5eead4" stroke-width="1.2"/>` +
      `<circle cx="44" cy="19" r="7.5" fill="#0d1417" stroke="#5eead4" stroke-width="1.1"/>` +
      `<polygon points="50,17.5 61,20 50,22.5" fill="#fbbf24"/>` +
      `<circle cx="46.5" cy="17.8" r="1.5" fill="none" stroke="#fbbf24" stroke-width="1.1"/>` +
      `<circle cx="46.5" cy="17.8" r="0.7" fill="#fbbf24"/>` +
      `<path d="M16 29 L4 22 L8 31 Z" fill="#0b1113"/>` +
    `</svg>`;
  }

  function logTesterEvent(bird, kind, title, status){
    const at = nowAedtParts();
    const list = tGet('pair_logs_v17007', []);
    list.unshift({ id: 't-' + Date.now(), bird, kind, title, status, date: at.date, time: at.time, source: 'Tester Log' });
    tSet('pair_logs_v17007', list.slice(0, 60));
    if (kind === 'mate_feed') {
      tSet('kestrel_mate_feeds_v17007', (Number(tGet('kestrel_mate_feeds_v17007', 0)) || 0) + 1);
      tSet('kestrel_feed_shifts_v17007', (Number(tGet('kestrel_feed_shifts_v17007', 0)) || 0) + 1);
    }
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('confirm', false);
    if (typeof window.toast === 'function') window.toast(`${bird}: ${title} (${at.time} AEDT · tester key)`);
    renderModalBody();
  }

  function filterBirdMedia(bird){
    closeModal();
    if (typeof window.go === 'function') {
      window.go('observations', { group: 'media' });
      setTimeout(() => {
        const q = document.getElementById('query');
        if (q) { q.value = bird; q.dispatchEvent(new Event('input', { bubbles: true })); }
      }, 90);
    }
  }

  function renderActivity(items){
    if (!items.length) return `<p class="small" style="opacity:.72;margin:6px 0 0;">No logged records yet.</p>`;
    return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">` +
      items.map(it =>
        `<div style="padding:7px 9px;border-radius:10px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.07);font-size:11.5px;display:flex;justify-content:space-between;gap:8px;">` +
          `<div style="min-width:0;"><strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(it.title||'Observation')}</strong><span style="opacity:.7;">${esc(it.source||'Archive')}${it.status?' · '+esc(it.status):''}</span></div>` +
          `<span style="opacity:.75;white-space:nowrap;font-size:10.5px;">${esc((it.date||'').slice(5))}${it.time?' · '+esc(it.time):''}</span>` +
        `</div>`
      ).join('') +
    `</div>`;
  }

  function renderModalBody(){
    const box = document.getElementById('pp17007Body');
    if (!box) return;
    const s = computeStats();
    const pred = computePredictions();
    const isNarrow = window.innerWidth < 900;

    const duskCard =
      `<section style="padding:14px;border-radius:16px;border:1px solid rgba(217,160,102,0.42);background:linear-gradient(160deg,rgba(46,29,14,0.82),rgba(16,22,20,0.92));display:flex;flex-direction:column;gap:10px;">` +
        `<div style="display:flex;align-items:center;gap:12px;">` +
          svgDusk() +
          `<div><h3 style="margin:0;font-size:17px;color:#fde6c4;">Dusk ♀</h3>` +
          `<span style="display:inline-block;margin-top:3px;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:700;background:rgba(217,160,102,0.18);border:1px solid rgba(217,160,102,0.48);color:#fcd7a1;">Primary Incubator · Day ${s.day} of 12–14</span></div>` +
        `</div>` +
        renderPredStrip('dusk', pred.dusk, pred.countdown, pred.tempC) +
        `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:11.5px;">` +
          `<div style="padding:8px;border-radius:10px;background:rgba(0,0,0,0.26);"><div style="opacity:.68;font-size:10px;">Nest Status</div><strong style="color:#fde6c4;">${esc(s.dusk.status)}</strong></div>` +
          `<div style="padding:8px;border-radius:10px;background:rgba(0,0,0,0.26);"><div style="opacity:.68;font-size:10px;">Avg Return</div><strong style="color:#fde6c4;">${esc(s.dusk.avgReturn)}</strong></div>` +
          `<div style="padding:8px;border-radius:10px;background:rgba(0,0,0,0.26);"><div style="opacity:.68;font-size:10px;">Streak</div><strong style="color:#fde6c4;">${esc(s.dusk.streak)}</strong></div>` +
        `</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:6px;">` +
          `<button type="button" data-pp-act="dusk-on" style="border:1px solid rgba(217,160,102,0.55);background:rgba(217,160,102,0.18);color:#fde6c4;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer;">Log On Nest</button>` +
          `<button type="button" data-pp-act="dusk-flush" style="border:1px solid rgba(251,146,60,0.45);background:rgba(124,45,18,0.3);color:#fed7aa;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer;">Log Flush</button>` +
          `<button type="button" data-pp-act="dusk-media" style="border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.06);color:#e6f4f0;border-radius:999px;padding:5px 11px;font-size:11.5px;cursor:pointer;">Filter Dusk Media</button>` +
        `</div>` +
        `<div><div style="font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;opacity:.7;font-weight:700;">Recent Activity (Real Logs)</div>${renderActivity(s.dusk.recent)}</div>` +
      `</section>`;

    const kestrelCard =
      `<section style="padding:14px;border-radius:16px;border:1px solid rgba(94,234,212,0.38);background:linear-gradient(160deg,rgba(12,35,34,0.88),rgba(13,18,20,0.94));display:flex;flex-direction:column;gap:10px;">` +
        `<div style="display:flex;align-items:center;gap:12px;">` +
          svgKestrel() +
          `<div><h3 style="margin:0;font-size:17px;color:#ccfbf1;">Kestrel ♂</h3>` +
          `<span style="display:inline-block;margin-top:3px;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:700;background:rgba(251,191,36,0.16);border:1px solid rgba(251,191,36,0.45);color:#fde68a;">Mate Feeder &amp; Sentinel</span></div>` +
        `</div>` +
        renderPredStrip('kestrel', pred.kestrel, '', pred.tempC) +
        `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:11.5px;">` +
          `<div style="padding:8px;border-radius:10px;background:rgba(0,0,0,0.26);"><div style="opacity:.68;font-size:10px;">Mate Feedings</div><strong style="color:#fde68a;">${s.kestrel.mateFeeds}</strong></div>` +
          `<div style="padding:8px;border-radius:10px;background:rgba(0,0,0,0.26);"><div style="opacity:.68;font-size:10px;">Foraging / Sentinel</div><strong style="color:#7df3de;">${s.kestrel.foragingLogs}</strong></div>` +
          `<div style="padding:8px;border-radius:10px;background:rgba(0,0,0,0.26);"><div style="opacity:.68;font-size:10px;">Chick Feed Shifts</div><strong style="color:#7df3de;">${s.kestrel.chickShifts}</strong></div>` +
        `</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:6px;">` +
          `<button type="button" data-pp-act="kestrel-feed" style="border:1px solid rgba(251,191,36,0.55);background:rgba(251,191,36,0.18);color:#fde68a;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer;">+1 Mate Feeding</button>` +
          `<button type="button" data-pp-act="kestrel-sight" style="border:1px solid rgba(94,234,212,0.45);background:rgba(45,212,191,0.14);color:#7df3de;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer;">Log Sighting</button>` +
          `<button type="button" data-pp-act="kestrel-media" style="border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.06);color:#e6f4f0;border-radius:999px;padding:5px 11px;font-size:11.5px;cursor:pointer;">Filter Kestrel Media</button>` +
        `</div>` +
        `<div><div style="font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;opacity:.7;font-weight:700;">Recent Activity (Real Logs)</div>${renderActivity(s.kestrel.recent)}</div>` +
      `</section>`;

    const pairStrip =
      `<section style="padding:12px 14px;border-radius:14px;border:1px solid rgba(130,203,174,0.24);background:rgba(10,20,18,0.86);">` +
        `<div style="font-size:10.5px;text-transform:uppercase;letter-spacing:.09em;color:#82cbae;font-weight:700;margin-bottom:8px;">Pair Moments · Real Nest #1 Milestones</div>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">` +
          s.pairMoments.map(m =>
            `<div style="padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.08);">` +
              `<div style="font-size:10.5px;color:#fde68a;font-weight:700;">${esc(m.date)}</div>` +
              `<div style="font-size:12.5px;font-weight:700;margin-top:2px;">${esc(m.label)}</div>` +
              `<div style="font-size:11px;opacity:.72;margin-top:2px;">${esc(m.note)}</div>` +
            `</div>`
          ).join('') +
        `</div>` +
      `</section>`;

    const tabsHtml = isNarrow
      ? `<div style="display:flex;gap:6px;margin-bottom:10px;">` +
          [['dusk','Dusk ♀'],['kestrel','Kestrel ♂'],['pair','Pair']].map(([id,lbl]) =>
            `<button type="button" data-pp-tab="${id}" style="flex:1;padding:7px 10px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid ${activeTab===id?'rgba(94,234,212,0.65)':'rgba(255,255,255,0.16)'};background:${activeTab===id?'rgba(45,212,191,0.2)':'rgba(255,255,255,0.04)'};color:${activeTab===id?'#ccfbf1':'#b9d8ce'};">${lbl}</button>`
          ).join('') +
        `</div>`
      : '';

    const content = isNarrow
      ? (activeTab === 'dusk' ? duskCard : activeTab === 'kestrel' ? kestrelCard : pairStrip)
      : `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">${duskCard}${kestrelCard}</div>${pairStrip}`;

    const hwCard = renderHatchWatchCard(getHatchWatchState());
    const qTagsBar = renderQuickTagsBar();
    const riskHtml = (window.SuiteHeatAdvisory && typeof window.SuiteHeatAdvisory.buildRiskStrip48h === 'function')
      ? `<div style="margin-bottom:12px;">${window.SuiteHeatAdvisory.buildRiskStrip48h().html}</div>`
      : '';

    const lay = getLayout();
    const modulesMap = {
      digest: renderDailyDigestCard(computeDailyDigest()),
      hatch: hwCard,
      timeline: renderTimelineScrubber(),
      quick: qTagsBar,
      battery: renderBatteryCard(getBatteryState()),
      risk: riskHtml,
      profiles: tabsHtml + content
    };
    const orderedHtml = lay.order.filter(id => !lay.hidden[id]).map(id => modulesMap[id] || '').join('');
    box.innerHTML = renderLayoutBar(lay) + orderedHtml +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);font-size:11px;opacity:.8;flex-wrap:wrap;">` +
        `<span>Tester Lab isolation active · buttons write to <code>tester_*</code> keys only.</span>` +
        `<button type="button" data-pp-act="reset-tester" style="border:1px solid rgba(248,113,113,0.45);background:transparent;color:#fecaca;border-radius:999px;padding:4px 10px;font-size:11px;cursor:pointer;">Reset Tester Data</button>` +
      `</div>`;

    box.querySelectorAll('[data-pp-tab]').forEach(b => b.addEventListener('click', () => {
      activeTab = b.getAttribute('data-pp-tab');
      if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('nav', false);
      renderModalBody();
    }));
    box.querySelectorAll('[data-pp-act]').forEach(b => b.addEventListener('click', () => {
      const act = b.getAttribute('data-pp-act');
      if (act === 'dusk-on') logTesterEvent('Dusk', 'on_nest', 'Dusk on nest (quick check)', 'On nest');
      else if (act === 'dusk-seen-pred') logTesterEvent('Dusk', 'actual_override', 'Confirmed: ' + pred.dusk.label, pred.dusk.label);
      else if (act === 'kestrel-seen-pred') logTesterEvent('Kestrel', 'actual_override', 'Confirmed: ' + pred.kestrel.label, pred.kestrel.label);
      else if (act === 'dusk-flush') logTesterEvent('Dusk', 'flush', 'Dusk flushed from nest', 'Off nest');
      else if (act === 'dusk-media') filterBirdMedia('Dusk');
      else if (act === 'kestrel-feed') logTesterEvent('Kestrel', 'mate_feed', 'Mate feeding observed', 'Nearby');
      else if (act === 'kestrel-sight') logTesterEvent('Kestrel', 'sighting', 'Kestrel sighting / sentinel', 'Nearby');
      else if (act === 'kestrel-media') filterBirdMedia('Kestrel');
      else if (act === 'hw-pip') logHatchAction('pip');
      else if (act === 'hw-hatch-add') logHatchAction('hatch-add');
      else if (act === 'hw-hatch-undo') logHatchAction('hatch-undo');
      else if (act === 'hw-feed') logHatchAction('feed');
      else if (act === 'battery-swap') logBatterySwap();
      else if (act === 'toggle-call-guide') { callGuideOpen = !callGuideOpen; renderModalBody(); }
      else if (act === 'toggle-layout') { layoutOpen = !layoutOpen; renderModalBody(); }
      else if (act === 'reset-layout') { resetLayout(); }
      else if (act === 'reset-tester' && window.SuiteTesterEnv) { window.SuiteTesterEnv.resetAll(); renderModalBody(); }
    }));
    box.querySelectorAll('[data-pp-qtag]').forEach(b => b.addEventListener('click', () => {
      logQuickTag(b.getAttribute('data-pp-qtag'));
    }));
    box.querySelectorAll('[data-pp-beh]').forEach(b => b.addEventListener('click', () => {
      logBehaviourTag(b.getAttribute('data-pp-beh'));
    }));
    box.querySelectorAll('[data-pp-mod-vis]').forEach(b => b.addEventListener('click', () => toggleModuleVisible(b.getAttribute('data-pp-mod-vis'))));
    box.querySelectorAll('[data-pp-mod-up]').forEach(b => b.addEventListener('click', () => moveModule(b.getAttribute('data-pp-mod-up'), -1)));
    box.querySelectorAll('[data-pp-mod-dn]').forEach(b => b.addEventListener('click', () => moveModule(b.getAttribute('data-pp-mod-dn'), 1)));
    box.querySelectorAll('[data-pp-tl-date]').forEach(b => b.addEventListener('click', () => selectTimelineDate(b.getAttribute('data-pp-tl-date'))));
  }

  function closeModal(){
    const ov = document.getElementById('pp17007Overlay');
    if (ov) ov.remove();
  }
  function open(){
    closeModal();
    const ov = document.createElement('div');
    ov.id = 'pp17007Overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Dusk and Kestrel Pair Profiles');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9940;background:rgba(4,10,9,0.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));';
    ov.innerHTML =
      `<div style="width:min(960px,100%);max-height:90dvh;overflow:auto;-webkit-overflow-scrolling:touch;background:#0c1615;border:1px solid rgba(130,203,174,0.28);border-radius:20px;padding:16px;color:#e6f4f0;box-shadow:0 24px 64px rgba(0,0,0,0.6);">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">` +
          `<div><h2 style="margin:0;font-size:18px;">Dusk &amp; Kestrel · Nest #1 Pair Profiles</h2><div style="font-size:11.5px;opacity:.72;">Archive records &amp; separate tester logs · predictions are not observed events</div></div>` +
          `<button type="button" id="pp17007Close" aria-label="Close pair profiles" style="border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#e6f4f0;border-radius:999px;min-width:44px;height:44px;font-size:18px;cursor:pointer;">×</button>` +
        `</div>` +
        `<div id="pp17007Body"></div>` +
      `</div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) closeModal(); });
    document.getElementById('pp17007Close').addEventListener('click', closeModal);
    renderModalBody();
  }
  function injectQuickBarPill(){
    const bar = document.getElementById('ooQuickBar1516');
    if (!bar || document.getElementById('ooPairProfPill17007')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ooPairProfPill17007';
    btn.className = 'oo16-chip';
    btn.textContent = 'Dusk & Kestrel';
    btn.style.cssText = 'flex:0 0 auto !important;min-width:max-content !important;white-space:nowrap !important;border:1px solid rgba(251,191,36,0.45);background:rgba(251,191,36,0.12);color:#fde68a;';
    btn.addEventListener('click', open);
    const tabs = bar.querySelector('.oo16-tabs') || bar;
    tabs.appendChild(btn);
  }
  function renderQuickSheetBody(){
    const sh = document.getElementById('ppQuickSheetBody17018');
    if (!sh) return;
    const hw = getHatchWatchState();
    sh.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">` +
        `<strong style="color:#fde68a;font-size:13px;">Quick Log &middot; Nest #1</strong>` +
        `<button type="button" id="ppQuickClose17018" aria-label="Close Quick Log" style="background:transparent;border:none;color:#cbd5e1;font-size:18px;cursor:pointer;">&times;</button>` +
      `</div>` +
      `<div style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#82cbae;font-weight:700;margin-bottom:5px;">Calls</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">` +
        QUICK_TAGS.map(t => `<button type="button" data-qs-qtag="${t.id}" style="min-height:38px;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid ${(t.id==='alarm'||t.id==='predator')?'rgba(248,113,113,0.5)':'rgba(94,234,212,0.45)'};background:${(t.id==='alarm'||t.id==='predator')?'rgba(127,29,29,0.32)':'rgba(45,212,191,0.14)'};color:${(t.id==='alarm'||t.id==='predator')?'#fecaca':'#ccfbf1'};cursor:pointer;">${esc(t.label)}</button>`).join('') +
      `</div>` +
      `<div style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#f5d073;font-weight:700;margin-bottom:5px;">Nesting Behaviours</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">` +
        BEHAVIOUR_TAGS.map(t => `<button type="button" data-qs-beh="${t.id}" style="min-height:38px;padding:6px 11px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid rgba(245,196,81,0.42);background:rgba(245,196,81,0.12);color:#fde68a;cursor:pointer;">${esc(t.label)}</button>`).join('') +
      `</div>` +
      `<div style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#93c5fd;font-weight:700;margin-bottom:5px;">Hatch Watch (${hw.hatched}/3)</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px;">` +
        `<button type="button" data-qs-hw="pip" style="min-height:38px;padding:6px 12px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid rgba(251,191,36,0.52);background:rgba(251,191,36,0.16);color:#fde68a;cursor:pointer;">Pip heard</button>` +
        `<button type="button" data-qs-hw="hatch-add" style="min-height:38px;padding:6px 12px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid rgba(94,234,212,0.52);background:rgba(45,212,191,0.18);color:#99f6e4;cursor:pointer;">Chick hatched (+1)</button>` +
        `<button type="button" data-qs-hw="feed" style="min-height:38px;padding:6px 12px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid rgba(163,230,53,0.48);background:rgba(132,204,22,0.15);color:#d9f99d;cursor:pointer;">Log feed</button>` +
      `</div>`;
    const cl = document.getElementById('ppQuickClose17018');
    if (cl) cl.onclick = () => setQuickSheet(false);
    sh.querySelectorAll('[data-qs-qtag]').forEach(b => b.addEventListener('click', () => { logQuickTag(b.getAttribute('data-qs-qtag')); }));
    sh.querySelectorAll('[data-qs-beh]').forEach(b => b.addEventListener('click', () => { logBehaviourTag(b.getAttribute('data-qs-beh')); }));
    sh.querySelectorAll('[data-qs-hw]').forEach(b => b.addEventListener('click', () => { logHatchAction(b.getAttribute('data-qs-hw')); renderQuickSheetBody(); }));
  }

  function setQuickSheet(open){
    quickSheetOpen = !!open;
    let ov = document.getElementById('ppQuickSheet17018');
    if (!quickSheetOpen) { if (ov) ov.remove(); return null; }
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ppQuickSheet17018';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-label', 'One-handed quick log drawer');
      ov.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9940;padding:14px 14px calc(18px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;background:rgba(10,18,17,0.98);border-top:1px solid rgba(251,191,36,0.4);box-shadow:0 -12px 32px rgba(0,0,0,0.62);max-height:76dvh;overflow:auto;';
      ov.innerHTML = '<div id="ppQuickSheetBody17018"></div>';
      document.body.appendChild(ov);
    }
    renderQuickSheetBody();
    return ov;
  }

  function mountQuickFab(){
    if (document.getElementById('ppQuickFab17018')) return;
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'ppQuickFab17018';
    fab.textContent = 'Quick Log';
    fab.setAttribute('aria-label', 'Open quick log drawer');
    fab.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(74px + env(safe-area-inset-bottom));z-index:9840;border:1px solid rgba(251,191,36,0.58);background:rgba(36,24,7,0.92);color:#fde68a;border-radius:999px;padding:9px 14px;font-size:12px;font-weight:800;letter-spacing:.03em;box-shadow:0 6px 18px rgba(0,0,0,0.42);cursor:pointer;min-height:40px;';
    fab.addEventListener('click', () => setQuickSheet(!quickSheetOpen));
    document.body.appendChild(fab);
  }

  function init(){
    injectQuickBarPill();
    mountQuickFab();
    setTimeout(injectQuickBarPill, 600);
  }

  window.addEventListener('resize', () => { if (document.getElementById('pp17007Body')) renderModalBody(); }, { passive: true });
  window.SuitePairProfiles = { open, close: closeModal, refresh: renderModalBody, computeStats, computePredictions, getHatchWatchState, logHatchAction, logQuickTag, logBehaviourTag, getBatteryState, logBatterySwap, computeDailyDigest, setQuickSheet, toggleCallGuide: () => { callGuideOpen = !callGuideOpen; return callGuideOpen; }, getLayout, moveModule, toggleModuleVisible, resetLayout, selectTimelineDate, MODULE_DEFS, TIMELINE_DATES, TIMELINE_MILESTONES, QUICK_TAGS, BEHAVIOUR_TAGS, CALL_GUIDE };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
