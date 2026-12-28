/* OrnOps x WeatherOps v17.0.0.30 — 120 Hz Smooth Display & Refresh-Rate Controller */
(function(){
  'use strict';
  const MODE_KEY = 'suitehub_hz_mode_v1'; // 'auto' | '60' | 'eco'
  const ECO_KEY = 'suitehub_eco_v1';
  let detectedHz = 60;
  let lastCapTs = 0;
  let calibrating = false;
  const listeners = new Set();

  function getMode(){
    try {
      const v = localStorage.getItem(MODE_KEY);
      if (v === 'auto' || v === '60' || v === 'eco') return v;
    } catch(e){}
    return 'auto';
  }
  function isReducedOrEco(){
    try {
      if (localStorage.getItem(ECO_KEY) === '1') return true;
      if (document.documentElement.classList.contains('eco-mode-162')) return true;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch(e){}
    return false;
  }
  function snapHz(raw){
    if (!Number.isFinite(raw) || raw < 35) return 60;
    const tiers = [60, 75, 90, 120, 144, 165, 240];
    let best = 60, diff = 1e9;
    for (const t of tiers) {
      const d = Math.abs(raw - t);
      if (d < diff) { diff = d; best = t; }
    }
    return best;
  }
  function effectiveHz(){
    const m = getMode();
    if (m === 'eco' || isReducedOrEco()) return 0;
    if (m === '60') return Math.min(60, detectedHz);
    return detectedHz;
  }
  function applyRootAttrs(){
    const html = document.documentElement;
    if (!html) return;
    const m = getMode();
    html.setAttribute('data-hz-mode', m);
    html.classList.toggle('hz-high-120', detectedHz >= 90 && m === 'auto' && !isReducedOrEco());
    html.classList.toggle('hz-cap-60', m === '60');
    html.classList.toggle('hz-eco', m === 'eco' || isReducedOrEco());
    updateUI();
  }
  function setMode(mode){
    const next = (mode === '60' || mode === 'eco') ? mode : 'auto';
    try { localStorage.setItem(MODE_KEY, next); } catch(e){}
    applyRootAttrs();
    listeners.forEach(fn => { try { fn(state()); } catch(e){} });
    if (window.SuiteSFX && window.SuiteSFX.play) window.SuiteSFX.play('tap', false);
  }
  function calibrate(cb){
    if (calibrating || document.hidden || typeof requestAnimationFrame !== 'function') {
      if (cb) cb(detectedHz);
      return;
    }
    calibrating = true;
    const deltas = [];
    let prev = 0, count = 0;
    function step(ts){
      if (prev > 0) {
        const d = ts - prev;
        if (d >= 2 && d <= 40) deltas.push(d);
      }
      prev = ts;
      count++;
      if (count < 18) {
        requestAnimationFrame(step);
      } else {
        calibrating = false;
        if (deltas.length >= 4) {
          deltas.sort((a,b) => a - b);
          const med = deltas[Math.floor(deltas.length / 2)];
          detectedHz = snapHz(1000 / med);
        }
        applyRootAttrs();
        listeners.forEach(fn => { try { fn(state()); } catch(e){} });
        if (cb) cb(detectedHz);
      }
    }
    requestAnimationFrame(step);
  }
  function clampDt(dtSeconds){
    if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) return 1 / 60;
    return Math.min(0.05, Math.max(0.001, dtSeconds));
  }
  function damp(cur, target, rateAt60, dtSeconds){
    const dt = clampDt(dtSeconds);
    const k = 1 - Math.pow(1 - rateAt60, dt * 60);
    return cur + (target - cur) * k;
  }
  function shouldDrawFrame(ts){
    const m = getMode();
    if (m === 'eco') return false;
    if (m === '60') {
      if (ts - lastCapTs < 15.2) return false;
      lastCapTs = ts;
    }
    return true;
  }
  function labelText(){
    const m = getMode();
    if (m === 'eco' || isReducedOrEco()) return `${detectedHz} Hz · Eco`;
    if (m === '60') return `60 Hz cap (${detectedHz} Hz panel)`;
    return `${detectedHz} Hz · Auto`;
  }
  function state(){
    return { hz: detectedHz, mode: getMode(), effectiveHz: effectiveHz(), label: labelText() };
  }
  function updateUI(){
    const txt = labelText();
    const m = getMode();
    document.querySelectorAll('[data-hz-readout]').forEach(el => { el.textContent = txt; });
    document.querySelectorAll('[data-hz-btn]').forEach(btn => {
      const active = btn.getAttribute('data-hz-btn') === m;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('active', active);
    });
  }
  function mountSuiteHubPill(){
    if (document.getElementById('hzPill17004')) return;
    const foot = document.querySelector('.hz-foot');
    if (!foot) return;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'hzPill17004';
    pill.setAttribute('data-hz-readout', '');
    pill.title = 'Cycle Smooth Display mode (Auto / 60 Hz / Eco)';
    pill.style.cssText = 'border:1px solid rgba(130,203,174,0.32);background:rgba(13,26,24,0.72);color:#9be6c9;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;flex:0 0 auto;';
    pill.textContent = labelText();
    pill.addEventListener('click', () => {
      const order = ['auto', '60', 'eco'];
      const idx = order.indexOf(getMode());
      setMode(order[(idx + 1) % order.length]);
    });
    foot.appendChild(pill);
  }
  function onChange(fn){ listeners.add(fn); return () => listeners.delete(fn); }

  document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-hz-btn]') : null;
    if (!b) return;
    setMode(b.getAttribute('data-hz-btn'));
  });
  window.addEventListener('storage', e => {
    if (e.key === MODE_KEY || e.key === ECO_KEY) applyRootAttrs();
  });

  window.SuiteRefresh = { state, getMode, setMode, calibrate, clampDt, damp, shouldDrawFrame, labelText, onChange, updateUI };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { applyRootAttrs(); mountSuiteHubPill(); calibrate(); });
  } else {
    applyRootAttrs(); mountSuiteHubPill(); calibrate();
  }
})();
