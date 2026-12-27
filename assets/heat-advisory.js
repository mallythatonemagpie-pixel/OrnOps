/* OrnOps x WeatherOps v17.0.0.23 — Pre-Heat Advisory (>=32°C) & 24h Inline SVG Sparklines */
(function(){
  'use strict';
  const WX_KEY = 'suite_buninyong_forecast_v17019';
  const DISMISS_KEY = 'suitehub_heat_dismiss_v17006';
  const DIST_KEY = 'ornops_disturbance_v1516';
  const THRESHOLD_C = 32;
  const IS_ORNOPS = /\/ornops(\/|$)/i.test(location.pathname || '');
  const IS_WEATHEROPS = /\/weatherops(\/|$)/i.test(location.pathname || '');

  function todayAedt(){
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date());
    } catch(e) { return new Date().toISOString().slice(0, 10); }
  }
  function nowAedtTime(){
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: 'Australia/Melbourne', hour:'2-digit', minute:'2-digit', hour12:false }).format(new Date());
    } catch(e) { return new Date().toTimeString().slice(0, 5); }
  }
  function readCachedWx(){
    try {
      const r = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
      const age=r?.updatedAt?Date.now()-Date.parse(r.updatedAt):NaN;
      return r?.region==='Buninyong'&&Number.isFinite(age)&&age>=0&&age<=3600000?r:null;
    } catch(e) { return null; }
  }
  function peakTemp(wx){
    if (!wx) return null;
    const vals = [];
    for (const k of ['temp', 'temperature', 'tempC', 'temp_c', 'temperature_2m', 'tmax', 'dailyMax', 'maxTemp']) {
      const n = typeof wx[k]==='number'?wx[k]:NaN;
      if (Number.isFinite(n)) vals.push(n);
    }
    if (Array.isArray(wx.hourlyTemp)) {
      for (const v of wx.hourlyTemp.slice(0, 24)) {
        const n = typeof v==='number'?v:NaN;
        if (Number.isFinite(n)) vals.push(n);
      }
    }
    return vals.length ? Math.max(...vals) : null;
  }
  function logShadeCheck(){
    let list = [];
    try { list = JSON.parse(localStorage.getItem(DIST_KEY) || '[]'); if (!Array.isArray(list)) list = []; } catch(e) { list = []; }
    const entry = {
      id: 'shade-' + Date.now(),
      date: todayAedt(),
      time: nowAedtTime(),
      trigger: 'Heat advisory (>=32°C)',
      returnMin: 0,
      note: 'Shade & canopy cover checked at Nest #1 (remote / quiet observation).'
    };
    list.unshift(entry);
    try { localStorage.setItem(DIST_KEY, JSON.stringify(list.slice(0, 250))); } catch(e){}
    if (window.SuiteSFX && typeof window.SuiteSFX.play === 'function') window.SuiteSFX.play('confirm', false);
    const btn = document.getElementById('ha17006ShadeBtn');
    if (btn) {
      btn.textContent = 'Shade Check Logged';
      btn.disabled = true;
      setTimeout(() => { btn.textContent = 'Log Shade Check'; btn.disabled = false; }, 2600);
    }
    if (typeof window.toast === 'function') window.toast(`Shade check logged (${entry.time} AEDT).`);
    return entry;
  }
  function buildBanner(maxC, curC){
    if (!Number.isFinite(maxC) || maxC < THRESHOLD_C) return;
    try { if (localStorage.getItem(DISMISS_KEY) === todayAedt()) return; } catch(e){}
    if (document.getElementById('heatBanner17006')) return;
    const bar = document.createElement('div');
    bar.id = 'heatBanner17006';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.style.cssText = 'position:sticky;top:0;z-index:9900;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;background:rgba(42,27,9,0.92);border-bottom:1px solid rgba(245,158,11,0.45);color:#fde68a;font-size:12.5px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding-top:max(8px, env(safe-area-inset-top));';
    const curTxt = Number.isFinite(curC) ? `Now ${curC.toFixed(1)}°C · ` : '';
    bar.innerHTML =
      `<div style="display:flex;align-items:center;gap:8px;flex:1;min-width:200px;">` +
        `<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:rgba(245,158,11,0.22);border:1px solid rgba(245,158,11,0.55);font-size:11px;font-weight:800;flex:0 0 auto;">!</span>` +
        `<span><strong style="color:#fef3c7;">Heat Advisory:</strong> ${curTxt}Peak ${Math.round(maxC)}°C forecast in Buninyong. Keep Nest #1 shaded and minimise deck disturbance.</span>` +
      `</div>` +
      `<div style="display:flex;align-items:center;gap:6px;flex:0 0 auto;">` +
        (IS_ORNOPS ? `<button type="button" id="ha17006ShadeBtn" style="border:1px solid rgba(251,191,36,0.55);background:rgba(245,158,11,0.2);color:#fef3c7;border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;">Log Shade Check</button>` : '') +
        `<button type="button" id="ha17006DismissBtn" aria-label="Dismiss heat advisory" style="border:1px solid rgba(253,230,138,0.28);background:transparent;color:#fde68a;border-radius:999px;padding:4px 9px;font-size:11.5px;cursor:pointer;">Dismiss</button>` +
      `</div>`;
    document.body.prepend(bar);
    const sb = document.getElementById('ha17006ShadeBtn');
    if (sb) sb.addEventListener('click', logShadeCheck);
    const db = document.getElementById('ha17006DismissBtn');
    if (db) db.addEventListener('click', () => {
      try { localStorage.setItem(DISMISS_KEY, todayAedt()); } catch(e){}
      bar.remove();
    });
  }

  function makeSparkSvg(vals, stroke, fill, unit){
    const w = 320, h = 64, pad = 6;
    const min = Math.min(...vals), max = Math.max(...vals);
    const span = Math.max(0.5, max - min);
    const pts = vals.map((v, i) => {
      const x = pad + (i / Math.max(1, vals.length - 1)) * (w - pad * 2);
      const y = (h - pad - 10) - ((v - min) / span) * (h - pad * 2 - 14);
      return [x, y];
    });
    const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${pts[pts.length-1][0].toFixed(1)},${h-12} L${pts[0][0].toFixed(1)},${h-12} Z`;
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="64" preserveAspectRatio="none" role="img" aria-label="24-hour ${unit} sparkline" style="display:block;overflow:visible;">` +
      `<path d="${area}" fill="${fill}"/>` +
      `<path d="${line}" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<text x="${pad}" y="${h-1}" fill="currentColor" opacity="0.65" font-size="9.5">Now</text>` +
      `<text x="${w/2}" y="${h-1}" text-anchor="middle" fill="currentColor" opacity="0.65" font-size="9.5">+12h · ${min.toFixed(0)}–${max.toFixed(0)}${unit}</text>` +
      `<text x="${w-pad}" y="${h-1}" text-anchor="end" fill="currentColor" opacity="0.65" font-size="9.5">+24h</text>` +
    `</svg>`;
  }

  function renderSparklines(temps, winds, sourceLabel){
    if (!IS_WEATHEROPS) return;
    const host = document.getElementById('ei162Card');
    if (!host) return;
    let wrap = document.getElementById('woSpark17006');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'woSpark17006';
      wrap.style.cssText = 'margin-top:12px;padding-top:10px;border-top:1px solid rgba(130,203,174,0.18);';
      host.appendChild(wrap);
    }
    if(temps.length<24||winds.length<24||!temps.every(Number.isFinite)||!winds.every(Number.isFinite)){wrap.textContent='24-hour model outlook unavailable.';return;}
    const tMin = Math.min(...temps), tMax = Math.max(...temps);
    const wMax = Math.max(...winds);
    wrap.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">` +
        `<span style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.88;">24-Hour Outlook Sparklines</span>` +
        `<span style="font-size:10.5px;opacity:.68;">${sourceLabel}</span>` +
      `</div>` +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">` +
        `<div style="padding:8px 10px;border-radius:10px;border:1px solid rgba(245,158,11,0.22);background:rgba(245,158,11,0.06);">` +
          `<div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px;"><span>Temperature</span><strong style="color:#fbbf24;">${tMin.toFixed(0)}°–${tMax.toFixed(0)}°C</strong></div>` +
          makeSparkSvg(temps, '#f59e0b', 'rgba(245,158,11,0.16)', '°C') +
        `</div>` +
        `<div style="padding:8px 10px;border-radius:10px;border:1px solid rgba(45,212,191,0.22);background:rgba(45,212,191,0.06);">` +
          `<div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px;"><span>Wind Speed</span><strong style="color:#5eead4;">Peak ${wMax.toFixed(0)} km/h</strong></div>` +
          makeSparkSvg(winds, '#2dd4bf', 'rgba(45,212,191,0.16)', ' km/h') +
        `</div>` +
      `</div>`;
  }

  function init(){
    const wx = readCachedWx();
    const curT = Number(wx?.temp ?? wx?.temperature ?? wx?.tempC);
    const maxC = peakTemp(wx);
    if (Number.isFinite(maxC) && maxC >= THRESHOLD_C) {
      buildBanner(maxC, Number.isFinite(curT) ? curT : null);
    }
    if (IS_WEATHEROPS) {
      if(wx && wx.hourlyTemp?.length>=24 && wx.hourlyWind?.length>=24)renderSparklines(wx.hourlyTemp.slice(0,24),wx.hourlyWind.slice(0,24),'Cached regional model');
      else renderSparklines([],[],'Model unavailable');
    }
    // Best-effort live refresh from Open-Meteo (silent offline fallback)
    if (typeof fetch === 'function' && (navigator.onLine !== false)) {
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=-37.651&longitude=143.884&current=temperature_2m,wind_speed_10m&hourly=temperature_2m,wind_speed_10m&daily=temperature_2m_max&forecast_hours=48&timezone=Australia%2FMelbourne';
      fetch(url, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => {
        if (!d || !d.hourly) return;
        const temps = (d.hourly.temperature_2m || []).slice(0,48);
        const winds = (d.hourly.wind_speed_10m || []).slice(0,48);
        if(temps.length!==48||winds.length!==48||!temps.every(Number.isFinite)||!winds.every(Number.isFinite))return;
        const dMax = typeof d.daily?.temperature_2m_max?.[0]==='number'?d.daily.temperature_2m_max[0]:NaN;
        const curLive = typeof d.current?.temperature_2m==='number'?d.current.temperature_2m:NaN;
        const peak = Math.max(Number.isFinite(dMax) ? dMax : -99, temps.length ? Math.max(...temps) : -99, Number.isFinite(curLive) ? curLive : -99);
        if (peak >= THRESHOLD_C) buildBanner(peak, Number.isFinite(curLive) ? curLive : null);
        if (IS_WEATHEROPS && temps.length >= 6 && winds.length >= 6) {
          renderSparklines(temps.slice(0,24), winds.slice(0,24), 'Open-Meteo model · next 24h');
        }
        try {
          const snapshot={region:'Buninyong',updatedAt:new Date().toISOString(),temp:Number.isFinite(curLive)?curLive:null,dailyMax:Number.isFinite(dMax)?dMax:null,hourlyTemp:temps,hourlyWind:winds};
          localStorage.setItem(WX_KEY, JSON.stringify(snapshot));
          mountRiskStrip48h();
        } catch(e){}
      }).catch(()=>{});
    }
  }

  
  const WIND_THRESHOLD_KMH = 35;

  function buildRiskStrip48h(wxOverride){
    let wx = wxOverride || null;
    if (!wx) {
      wx=readCachedWx();
    }
    const temps = Array.isArray(wx && wx.hourlyTemp) ? wx.hourlyTemp.slice(0, 48) : [];
    const winds = Array.isArray(wx && wx.hourlyWind) ? wx.hourlyWind.slice(0, 48) : [];
    const hasData = temps.length===48&&winds.length===48&&temps.every(Number.isFinite)&&winds.every(Number.isFinite);

    if (!hasData) {
      return {
        hasData: false,
        heatHours: 0,
        windHours: 0,
        peakTemp: null,
        peakWind: null,
        guidance: 'Offline / forecast cache pending — open WeatherOps while online to load the next 48 hours. Standard tip: check shade and fresh shallow water when temp reaches >= 32°C or wind >= 35 km/h.',
        html:
          '<div data-risk-strip-48h="offline" style="padding:10px 12px;border-radius:12px;border:1px solid rgba(148,163,184,0.28);background:rgba(15,23,42,0.45);font-size:11.5px;color:#cbd5e1;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">' +
              '<strong style="font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#93c5fd;">48-Hour Heat &amp; Wind Risk Strip</strong>' +
              '<span style="font-size:10px;opacity:.75;">Cached forecast unavailable</span>' +
            '</div>' +
            '<div style="opacity:.82;line-height:1.4;">Check shade cover &amp; fresh shallow water whenever temps hit &ge; 32&deg;C or gusts hit &ge; 35 km/h.</div>' +
          '</div>'
      };
    }

    const n = Math.max(temps.length, winds.length);
    const heatHours = temps.filter(t => t >= THRESHOLD_C).length;
    const windHours = winds.filter(w => w >= WIND_THRESHOLD_KMH).length;
    const peakTemp = temps.length ? Math.max(...temps) : null;
    const peakWind = winds.length ? Math.max(...winds) : null;

    const bars = [];
    for (let i = 0; i < n; i++) {
      const t = i < temps.length ? temps[i] : null;
      const w = i < winds.length ? winds[i] : null;
      const isHeat = t !== null && t >= THRESHOLD_C;
      const isWind = w !== null && w >= WIND_THRESHOLD_KMH;
      const color = isHeat && isWind ? '#fb7185' : (isHeat ? '#f87171' : (isWind ? '#fbbf24' : 'rgba(94,234,212,0.42)'));
      const x = (i * (240 / n)).toFixed(1);
      const bw = Math.max(2, (240 / n) - 0.8).toFixed(1);
      const hVal = (isHeat || isWind) ? 22 : (t !== null ? Math.max(6, Math.min(18, Math.round((t / 40) * 18))) : 10);
      const y = (26 - hVal).toFixed(1);
      bars.push(`<rect x="${x}" y="${y}" width="${bw}" height="${hVal}" rx="1" fill="${color}" />`);
    }

    let guidance = 'No configured heat or wind thresholds exceeded in the available model; not an official warning.';
    if (heatHours > 0 && windHours > 0) guidance = `${heatHours}h heat (&ge;32&deg;C) &amp; ${windHours}h wind (&ge;35 km/h) — add shade screen check &amp; top up cool water before peak heat.`;
    else if (heatHours > 0) guidance = `${heatHours}h heat-shade window (&ge;32&deg;C) — check canopy shade &amp; refresh water before midday.`;
    else if (windHours > 0) guidance = `${windHours}h gusty window (&ge;35 km/h) — check loose branches &amp; nest shelter stability.`;

    const borderCol = heatHours > 0 ? 'rgba(248,113,113,0.48)' : (windHours > 0 ? 'rgba(251,191,36,0.48)' : 'rgba(94,234,212,0.3)');
    const bgCol = heatHours > 0 ? 'rgba(69,14,14,0.32)' : (windHours > 0 ? 'rgba(69,39,6,0.3)' : 'rgba(12,35,34,0.38)');
    const peakChip = [
      peakTemp !== null ? `Peak ${Math.round(peakTemp)}&deg;C` : '',
      peakWind !== null ? `Max wind ${Math.round(peakWind)} km/h` : ''
    ].filter(Boolean).join(' &middot; ');

    return {
      hasData: true,
      heatHours,
      windHours,
      peakTemp,
      peakWind,
      guidance,
      html:
        `<div data-risk-strip-48h="model" style="padding:10px 12px;border-radius:12px;border:1px solid ${borderCol};background:${bgCol};font-size:11.5px;color:#e6f4f0;">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">` +
            `<strong style="font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:${heatHours>0?'#fecaca':(windHours>0?'#fde68a':'#7df3de')};">48-Hour Heat &amp; Wind Risk</strong>` +
            `<span style="font-size:10px;opacity:.82;">${peakChip}</span>` +
          `</div>` +
          `<svg viewBox="0 0 240 28" width="100%" height="28" preserveAspectRatio="none" role="img" aria-label="48 hour heat and wind risk bars" style="display:block;border-radius:4px;background:rgba(0,0,0,0.22);margin-bottom:5px;">${bars.join('')}</svg>` +
          `<div style="font-size:10.5px;opacity:.86;line-height:1.38;">${guidance}</div>` +
        `</div>`
    };
  }

  function mountRiskStrip48h(){
    const host = document.querySelector('#wxopsHero, .hero-strip, .wx-grid, main');
    if (!host) return;
    let el = document.getElementById('woRiskStrip48h17017');
    if (!el) {
      el = document.createElement('div');
      el.id = 'woRiskStrip48h17017';
      el.style.cssText = 'margin:10px 0;';
      if (host.parentNode && host.id === 'wxopsHero') host.insertAdjacentElement('afterend', el);
      else host.insertBefore(el, host.firstChild);
    }
    el.innerHTML = buildRiskStrip48h().html;
  }

  const _origInit = init;
  function init17017(){
    _origInit();
    try { mountRiskStrip48h(); } catch(e){}
  }

  window.SuiteHeatAdvisory = { init: init17017, buildBanner, logShadeCheck, renderSparklines, makeSparkSvg, buildRiskStrip48h, mountRiskStrip48h, THRESHOLD_C, WIND_THRESHOLD_KMH };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init17017);
  else init17017();
})();
