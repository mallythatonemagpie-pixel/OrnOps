/* OrnOps x WeatherOps v17.0.0.30 — Unified Web Audio SFX Engine */
(function(){
  'use strict';
  const SFX_KEY = 'weatherops_sfx_v15';
  const SFX_PROF_KEY = 'suitehub_sfx_profile_v1';
  const QUIET_KEY = 'suitehub_quiet_v1';
  const QUIET_MUTE_KEY = 'suitehub_sfx_quiet_mute_v1'; // defaults OFF ('0')
  const SET_KEY = 'weatherops_settings_v15';
  const VOL_KEY = 'suitehub_sfx_volume_v1'; // v17.0.0.28 shared volume (0..1)
  const MUTE_KEY = 'suitehub_sfx_mute_v1'; // v17.0.0.28 shared mute ('1' = muted)

  let ctx = null;
  let lastTapMs = 0;
  let lastDetentMs = 0;
  const PROFILES = {
    default: { label: 'Default', pitch: 1.0, gain: 1.0 },
    soft:    { label: 'Soft',    pitch: 0.88, gain: 0.72 },
    crisp:   { label: 'Crisp',   pitch: 1.15, gain: 1.05 }
  };

  function getEnabled(){
    try {
      const v = localStorage.getItem(SFX_KEY);
      if (v === '0' || v === 'false') return false;
      return true;
    } catch(e){ return true; }
  }
  function setEnabled(on){
    try { localStorage.setItem(SFX_KEY, on ? '1' : '0'); } catch(e){}
    updateDiagUI();
  }
  function getProfile(){
    try {
      const p = localStorage.getItem(SFX_PROF_KEY);
      if (p && PROFILES[p]) return p;
    } catch(e){}
    return 'default';
  }
  function setProfile(p){
    const key = PROFILES[p] ? p : 'default';
    try { localStorage.setItem(SFX_PROF_KEY, key); } catch(e){}
    updateDiagUI();
  }
  function isQuietMuteOn(){
    try { return localStorage.getItem(QUIET_MUTE_KEY) === '1'; } catch(e){ return false; }
  }
  function getQuietWindow(){
    try {
      const r = JSON.parse(localStorage.getItem(QUIET_KEY) || 'null');
      if (r && r.start && r.end) return r;
    } catch(e){}
    return { start: '22:00', end: '07:00' };
  }
  function isQuietNow(){
    const q = getQuietWindow();
    const toM = s => { const a = String(s||'').split(':'); return (+a[0]||0)*60 + (+a[1]||0); };
    const now = new Date();
    const cur = now.getHours()*60 + now.getMinutes();
    const st = toM(q.start), en = toM(q.end);
    return st > en ? (cur >= st || cur < en) : (cur >= st && cur < en);
  }
  function getVolume(){
    try {
      const raw = localStorage.getItem(VOL_KEY);
      const shared = Number(raw);
      if (raw !== null && Number.isFinite(shared) && shared >= 0 && shared <= 1) return shared;
    } catch(e){}
    try {
      const r = JSON.parse(localStorage.getItem(SET_KEY) || '{}');
      const v = Number(r.volume);
      if (Number.isFinite(v) && v >= 0.1 && v <= 1) return v;
    } catch(e){}
    return 0.85;
  }
  function setVolume(v){
    const n = Math.max(0, Math.min(1, Number(v)));
    if (!Number.isFinite(n)) return getVolume();
    try { localStorage.setItem(VOL_KEY, String(n)); } catch(e){}
    try { // keep the legacy WeatherOps settings volume in sync
      const r = JSON.parse(localStorage.getItem(SET_KEY) || '{}');
      r.volume = Math.max(0.1, n);
      localStorage.setItem(SET_KEY, JSON.stringify(r));
    } catch(e){}
    updateDiagUI();
    return n;
  }
  function isMuted(){
    try { return localStorage.getItem(MUTE_KEY) === '1'; } catch(e){ return false; }
  }
  function setMuted(on){
    try { localStorage.setItem(MUTE_KEY, on ? '1' : '0'); } catch(e){}
    updateDiagUI();
  }
  function ensureCtx(){
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') {
        const p = ctx.resume();
        if (p && typeof p.then === 'function') p.then(updateDiagUI).catch(()=>{});
      }
      return ctx;
    } catch(e){ return null; }
  }
  function scheduleNotes(ac, kind){
    const prof = PROFILES[getProfile()] || PROFILES.default;
    const vol = Math.max(0, Math.min(1, getVolume())) * prof.gain;
    const now = ac.currentTime + 0.004;
    const specs = {
      nav:     [{f:460, d:0.08, g:0.12*vol, t:'sine'},     {f:587.33, d:0.09, g:0.10*vol, t:'sine', o:0.038}],
      tap:     [{f:440, d:0.085, g:0.13*vol, t:'sine'}],
      radar:   [{f:659.25, d:0.08, g:0.11*vol, t:'triangle'}, {f:880, d:0.10, g:0.10*vol, t:'sine', o:0.045}],
      confirm: [{f:523.25, d:0.11, g:0.15*vol, t:'sine'},  {f:659.25, d:0.14, g:0.14*vol, t:'sine', o:0.06}],
      error:   [{f:240, d:0.11, g:0.14*vol, t:'triangle'}, {f:180, d:0.14, g:0.12*vol, t:'sine', o:0.06}],
      danger:  [{f:240, d:0.11, g:0.14*vol, t:'triangle'}, {f:180, d:0.14, g:0.12*vol, t:'sine', o:0.06}],
      alert:   [{f:784, d:0.13, g:0.13*vol, t:'sine'}],
      detent:  [{f:360, d:0.04, g:0.09*vol, t:'sine'}]
    };
    const notes = specs[kind] || specs.tap;
    notes.forEach(n => {
      try {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        const st = now + (n.o || 0);
        const peak = Math.max(0.002, Math.min(0.18, n.g));
        osc.type = n.t || 'sine';
        osc.frequency.setValueAtTime(n.f * prof.pitch, st);
        gain.gain.setValueAtTime(0.0001, st);
        gain.gain.exponentialRampToValueAtTime(peak, st + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, st + n.d);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(st);
        osc.stop(st + n.d + 0.02);
      } catch(e){}
    });
  }
  function play(kind, force){
    if (!force && !getEnabled()) return false;
    if (!force && isMuted()) return false;
    if (!force && getVolume() <= 0) return false;
    if (!force && isQuietMuteOn() && isQuietNow()) return false;
    if (!force && kind === 'detent') {
      const n = Date.now();
      if (n - lastDetentMs < 75) return false;
      lastDetentMs = n;
    }
    const ac = ensureCtx();
    if (!ac) return false;
    if (ac.state === 'suspended') {
      try {
        const p = ac.resume();
        if (p && typeof p.then === 'function') {
          p.then(() => { scheduleNotes(ac, kind); updateDiagUI(); }).catch(()=>{});
          return true;
        }
      } catch(e){}
    }
    scheduleNotes(ac, kind);
    updateDiagUI();
    return true;
  }
  function diag(){
    const state = ctx ? ctx.state : (window.AudioContext || window.webkitAudioContext ? 'idle' : 'unsupported');
    const q = isQuietMuteOn() && isQuietNow() ? 'Quiet muted' : 'Active';
    return {
      state,
      enabled: getEnabled(),
      profile: getProfile(),
      quietMuted: isQuietMuteOn() && isQuietNow(),
      volume: getVolume(),
      muted: isMuted(),
      text: `AudioContext: ${state} · Enabled: ${getEnabled() ? 'On' : 'Off'} · Profile: ${PROFILES[getProfile()].label} · Volume: ${Math.round(getVolume()*100)}%${isMuted() ? ' · Muted' : ''} · ${q}`
    };
  }
  function updateDiagUI(){
    const d = diag();
    document.querySelectorAll('[data-sfx-diag]').forEach(el => { el.textContent = d.text; });
  }
  function test(){
    const ok = play('confirm', true);
    setTimeout(updateDiagUI, 80);
    return ok;
  }

  // Delegated gesture handler (fires synchronously for AudioContext resume on mobile & desktop)
  document.addEventListener('pointerdown', (ev) => {
    const t = ev.target && ev.target.closest ? ev.target.closest(
      'button, a, .hz-card, #ooQuickBar1516 button, #ooQuickBar1516 a, .oo16-chip, .oo16-pill, .nav-item, .navbtn, .w15-btn, .w15-pill, .wo-set-chip, .vr162-station, [role="tab"], input[type="checkbox"], summary'
    ) : null;
    if (!t) return;
    if (t.matches('#sfxToggleBtn, #sfxTestChimeBtn, [data-sfx-test], .sfx-test-btn')) return;
    if (t.closest && t.closest('#tactile26Panel')) return;
    const now = Date.now();
    if (now - lastTapMs < 65) return;
    lastTapMs = now;
    const kind = (t.matches('.hz-card, .nav-item, .navbtn, [data-view], [role="tab"]')) ? 'nav'
      : (t.matches('[data-mode], [data-product]') || (t.id && /radar|sat1518/i.test(t.id))) ? 'radar'
      : (t.matches('input[type="checkbox"]')) ? 'confirm'
      : 'tap';
    play(kind, false);
  }, { passive: true, capture: true });

  document.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-sfx-test], .sfx-test-btn') : null;
    if (!btn) return;
    test();
  });

  window.addEventListener('storage', e => {
    if ([SFX_KEY, SFX_PROF_KEY, QUIET_MUTE_KEY, VOL_KEY, MUTE_KEY].includes(e.key)) updateDiagUI();
  });

  window.SuiteSFX = { play, test, diag, getEnabled, setEnabled, getProfile, setProfile, isQuietMuteOn, getVolume, setVolume, isMuted, setMuted, updateDiagUI, ensureCtx };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateDiagUI);
  else updateDiagUI();
})();
