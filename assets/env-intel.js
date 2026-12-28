/* OrnOps x WeatherOps v17.0.0.30 — Environmental Intelligence Risk Engine & Eco Mode */
(function(){
  'use strict';
  const WX_KEY = 'wo_last_wx_v1516';
  const ECO_KEY = 'suitehub_eco_v1';

  function computeVPD(tempC, rh){
    const es = 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
    return Math.max(0, es * (1 - Math.max(0, Math.min(100, rh)) / 100));
  }

  function computeFFDIProxy(tempC, rh, windKmh){
    // McArthur-style proxy scaled for calm backyard monitoring (DF proxy = 7.5 mid-summer)
    const DF = 7.5;
    const raw = 2 * Math.exp(-0.45 + 0.987 * Math.log(DF) - 0.0345 * rh + 0.0338 * tempC + 0.0234 * windKmh);
    return Math.max(0, Math.round(raw));
  }

  function assess(wx){
    if(!wx||![wx.temp,wx.humidity,wx.wind].every(Number.isFinite))return {temp:null,rh:null,wind:null,compass:'',vpd:'—',ffdi:'—',score:'—',comfortLabel:'Unknown',pills:{heat:'Unknown',wind:'Unknown',fire:'Unknown',comfort:'Unknown'},advisory:'Regional model data unavailable. No nest comfort or fire-weather estimate can be made.'};
    const temp=wx.temp,rh=wx.humidity,wind=wx.wind,compass=String(wx.compass||'').toUpperCase();
    const isN = /^(N|NNW|NW|NNE|WNW)$/.test(compass);

    const vpd = computeVPD(temp, rh);
    const ffdi = computeFFDIProxy(temp, rh, wind);

    // Heat pill (tuned for 33-37C Australian summer spikes)
    const heat = temp >= 35 ? 'Heat Stress' : (temp >= 32 ? 'Elevated' : (temp >= 28 ? 'Watch' : 'Low'));
    // Wind pill
    const windBand = wind >= 40 ? 'Elevated' : (wind >= 28 ? 'Watch' : 'Low');
    // Fire/Smoke pill
    const fire = (ffdi >= 45 || (isN && temp >= 33 && rh <= 28)) ? 'Heat Stress'
               : (ffdi >= 24 || (isN && temp >= 29 && rh <= 38)) ? 'Elevated'
               : (ffdi >= 12 ? 'Watch' : 'Low');
    // Nest comfort score
    let score = 92;
    if (temp > 26) score -= (temp - 26) * 5.2;
    if (temp > 30) score -= (temp - 30) * 6.5;
    if (temp < 14) score -= (14 - temp) * 3.0;
    if (rh < 30) score -= (30 - rh) * 0.45;
    if (temp >= 25 && rh > 65) score -= (rh - 65) * 0.55;
    if (temp >= 24 && wind >= 6 && wind <= 22) score += 5;
    if (wind > 28) score -= (wind - 28) * 1.1;
    score = Math.max(0, Math.min(100, Math.round(score)));
    const comfort = score >= 75 ? 'Low' : (score >= 55 ? 'Watch' : (score >= 38 ? 'Elevated' : 'Heat Stress'));
    const comfortLabel = score >= 75 ? 'Ideal' : (score >= 45 ? 'Watch' : 'Heat Stress');

    let advisory = 'Calm morning window — staghorn fern shade steady for Nest #1.';
    if (heat === 'Heat Stress' || fire === 'Heat Stress') {
      advisory = 'Peak summer heat/fire watch (33–37°C+): keep deck blinds down, zero disturbance until dusk.';
    } else if (heat === 'Elevated' || fire === 'Elevated') {
      advisory = 'Warm afternoon spike ahead — handle checks early morning and monitor Dusk after 6 PM AEDT.';
    } else if (windBand === 'Elevated') {
      advisory = 'Fresh gusty wind — ensure deck blinds and latches are secured against flapping.';
    }

    return {
      temp, rh, wind, compass,
      vpd: Number(vpd.toFixed(2)),
      ffdi,
      score,
      comfortLabel,
      pills: { heat, wind: windBand, fire, comfort },
      advisory
    };
  }

  function pillCls(lvl){
    if(lvl==='Unknown')return '';
    if (lvl === 'Heat Stress') return 'ei-stress';
    if (lvl === 'Elevated') return 'ei-elev';
    if (lvl === 'Watch') return 'ei-watch';
    return 'ei-low';
  }

  function getEco(){
    try {
      const v = localStorage.getItem(ECO_KEY);
      if (v === '1' || v === '0') return v === '1';
    } catch(_){}
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function setEco(on){
    try { localStorage.setItem(ECO_KEY, on ? '1' : '0'); } catch(_){}
    document.documentElement.classList.toggle('eco-mode-162', !!on);
    document.querySelectorAll('[data-eco-toggle]').forEach(b => {
      b.textContent = on ? 'Eco: ON' : 'Eco: OFF';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function injectCSS(){
    if (document.getElementById('ei162-css')) return;
    const st = document.createElement('style');
    st.id = 'ei162-css';
    st.textContent = [
      '.ei162-card{margin:12px 0;padding:13px 16px;border-radius:16px;border:1px solid rgba(125,225,201,.24);background:rgba(10,22,26,.78);color:#e6f5f1;backdrop-filter:blur(12px);font-family:ui-sans-serif,system-ui,-apple-system,sans-serif}',
      '.ei162-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}',
      '.ei162-kicker{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:#8bb9b0;font-weight:700}',
      '.ei162-pills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}',
      '.ei162-pill{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid rgba(125,225,201,.32);background:rgba(125,225,201,.12);color:#9bf0da}',
      '.ei162-pill.ei-watch{border-color:rgba(232,196,104,.5);background:rgba(232,196,104,.16);color:#f5d887}',
      '.ei162-pill.ei-elev{border-color:rgba(244,160,92,.55);background:rgba(244,160,92,.18);color:#ffc28f}',
      '.ei162-pill.ei-stress{border-color:rgba(240,115,105,.6);background:rgba(240,115,105,.2);color:#ffa8a0}',
      '.ei162-adv{font-size:12.5px;color:#bfd8d2;line-height:1.45}',
      '.ei162-eco{border:1px solid rgba(125,225,201,.34);background:rgba(125,225,201,.1);color:#d9f3ec;border-radius:999px;padding:4px 10px;font:600 11.5px/1.2 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}',
      'html.eco-mode-162 #atmosFx1514,html.eco-mode-162 canvas.ambient-dots{display:none!important}',
      'html.eco-mode-162 *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;animation-duration:.01ms!important;transition-duration:.01ms!important}',
      '[data-theme="light"] .ei162-card,body.theme-light .ei162-card{background:rgba(245,250,248,.96);color:#112623;border-color:rgba(16,74,65,.22)}',
      '[data-theme="light"] .ei162-adv,body.theme-light .ei162-adv{color:#2c4a46}'
    ].join('\n');
    document.head.appendChild(st);
  }

  let lastCardSig = '';
  function renderCard(host){
    if (!host) return;
    let card = document.getElementById('ei162Card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'ei162Card';
      card.className = 'ei162-card';
      host.appendChild(card);
    }
    let wx = null;
    try { wx = JSON.parse(localStorage.getItem(WX_KEY) || 'null'); } catch(_){}
    const age=wx?.updatedAt?Date.now()-Date.parse(wx.updatedAt):NaN;
    if(wx?.region!=='Buninyong'||!Number.isFinite(age)||age<0||age>3600000)wx=null;
    const a = assess(wx);
    /* v17.0.0.28: the 6s refresh used to rebuild the whole card DOM and
       rebind its button even when nothing had changed. Skip identical
       renders; a changed reading or eco toggle still re-renders. */
    const sig = [wx && wx.updatedAt, a.vpd, a.ffdi, a.score, a.comfortLabel,
      a.pills.heat, a.pills.wind, a.pills.fire, a.pills.comfort,
      a.advisory, getEco() ? '1' : '0'].join('|');
    if (sig === lastCardSig && card.firstChild) return;
    lastCardSig = sig;
    card.innerHTML =
      '<div class="ei162-head">' +
        '<span class="ei162-kicker">Environmental Intelligence · v16.2.0 (VPD ' + a.vpd + ' kPa · FFDI~' + a.ffdi + ')</span>' +
        '<button type="button" class="ei162-eco" data-eco-toggle="1">' + (getEco() ? 'Eco: ON' : 'Eco: OFF') + '</button>' +
      '</div>' +
      '<div class="ei162-pills">' +
        '<span class="ei162-pill ' + pillCls(a.pills.heat) + '">Heat: ' + a.pills.heat + '</span>' +
        '<span class="ei162-pill ' + pillCls(a.pills.wind) + '">Wind: ' + a.pills.wind + '</span>' +
        '<span class="ei162-pill ' + pillCls(a.pills.fire) + '">Fire/Smoke: ' + a.pills.fire + '</span>' +
        '<span class="ei162-pill ' + pillCls(a.pills.comfort) + '">Nest: ' + a.comfortLabel + ' (' + a.score + ')</span>' +
      '</div>' +
      '<div class="ei162-adv">' + a.advisory + ' · Model-based proxy only, not an official warning or measured nest condition.</div>';
    const eb = card.querySelector('[data-eco-toggle]');
    if (eb) eb.addEventListener('click', () => setEco(!getEco()));
  }

  function init(){
    injectCSS();
    setEco(getEco());
    // Surface cleanly inside WeatherOps #view-ops right after Wind Context card
    const woWind = document.getElementById('woWindCtx1517');
    const woOps = document.getElementById('view-ops');
    if (woOps && !document.getElementById('ei162Card')) {
      const wrap = document.createElement('div');
      if (woWind && woWind.parentNode) woWind.parentNode.insertBefore(wrap, woWind.nextSibling);
      else woOps.insertBefore(wrap, woOps.firstChild);
      renderCard(wrap);
      setInterval(() => { if (!document.hidden) renderCard(wrap); }, 6000);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) renderCard(wrap);
      });
    }
    // Also expose cleanly on Suite Hub or OrnOps if mounted manually
    window.EnvIntel162 = { assess, renderCard, getEco, setEco, computeVPD, computeFFDIProxy };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
