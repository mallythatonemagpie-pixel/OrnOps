/* OrnOps x WeatherOps v17.0.0.30 — Procedural Spatial Audio Engine (Default OFF) */
(function(){
  'use strict';
  let ctx = null, master = null, panner = null, active = false, muted = false;
  let ch = { wind: 0.35, rain: 0.0, crickets: 0.15, dawn: 0.0 };
  let nodes = {};
  let cricketTimer = null, dawnTimer = null;
  let bearingDeg = 180;

  function makeNoiseBuffer(audioCtx, seconds, pink){
    const len = audioCtx.sampleRate * seconds;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    let b0=0,b1=0,b2=0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (pink) {
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        d[i] = (b0 + b1 + b2 + w * 0.18) * 0.6;
      } else {
        d[i] = w * 0.5;
      }
    }
    return buf;
  }

  function degToPan(deg){
    // Map wind bearing (0=N, 90=E -> +0.85, 180=S -> 0, 270=W -> -0.85)
    const rad = (Number(deg) || 0) * Math.PI / 180;
    return Math.max(-0.85, Math.min(0.85, Math.sin(rad) * 0.85));
  }

  function applyGains(){
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(muted ? 0 : 0.75, now, 0.06);
    if (nodes.windGain) nodes.windGain.gain.setTargetAtTime(ch.wind * 0.45, now, 0.08);
    if (nodes.rainGain) nodes.rainGain.gain.setTargetAtTime(ch.rain * 0.35, now, 0.08);
    if (panner && panner.pan) panner.pan.setTargetAtTime(degToPan(bearingDeg), now, 0.25);
  }

  function start(){
    if (active) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.75;
    if (ctx.createStereoPanner) {
      panner = ctx.createStereoPanner();
      panner.pan.value = degToPan(bearingDeg);
      panner.connect(master);
    } else {
      panner = master;
    }
    master.connect(ctx.destination);

    // Wind Breeze (filtered pink noise)
    const wSrc = ctx.createBufferSource();
    wSrc.buffer = makeNoiseBuffer(ctx, 4, true);
    wSrc.loop = true;
    const wFilt = ctx.createBiquadFilter();
    wFilt.type = 'bandpass'; wFilt.frequency.value = 340; wFilt.Q.value = 0.7;
    const wGain = ctx.createGain(); wGain.gain.value = ch.wind * 0.45;
    wSrc.connect(wFilt); wFilt.connect(wGain); wGain.connect(panner);
    wSrc.start();

    // Soft Rain (high-passed white noise)
    const rSrc = ctx.createBufferSource();
    rSrc.buffer = makeNoiseBuffer(ctx, 3, false);
    rSrc.loop = true;
    const rFilt = ctx.createBiquadFilter();
    rFilt.type = 'bandpass'; rFilt.frequency.value = 1850; rFilt.Q.value = 0.45;
    const rGain = ctx.createGain(); rGain.gain.value = ch.rain * 0.35;
    rSrc.connect(rFilt); rFilt.connect(rGain); rGain.connect(master);
    rSrc.start();

    nodes = { wSrc, rSrc, windGain: wGain, rainGain: rGain };

    // Evening Crickets (gentle soft pulse bursts)
    cricketTimer = setInterval(() => {
      if (document.hidden || !active || muted || ch.crickets <= 0.02 || !ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4100 + Math.random() * 240, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(ch.crickets * 0.035, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + 0.16);
    }, 1150);

    // Dawn Chime (soft harmonic bell pulse)
    dawnTimer = setInterval(() => {
      if (document.hidden || !active || muted || ch.dawn <= 0.02 || !ctx) return;
      const t = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77];
      const f = notes[Math.floor(Math.random() * notes.length)];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(ch.dawn * 0.06, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + 1.9);
    }, 3600);

    active = true;
    applyGains();
    return true;
  }

  function stop(){
    active = false;
    if (cricketTimer) { clearInterval(cricketTimer); cricketTimer = null; }
    if (dawnTimer) { clearInterval(dawnTimer); dawnTimer = null; }
    try { if (nodes.wSrc) nodes.wSrc.stop(); } catch(_){}
    try { if (nodes.rSrc) nodes.rSrc.stop(); } catch(_){}
    nodes = {};
    if (ctx) { try { ctx.close(); } catch(_){} ctx = null; }
    master = null; panner = null;
  }

  window.HorizonSpatialAudio = {
    start, stop,
    isActive: () => active,
    setMuted: (m) => { muted = !!m; applyGains(); },
    isMuted: () => muted,
    setChannel: (k, v) => { if (k in ch) { ch[k] = Math.max(0, Math.min(1, Number(v) || 0)); applyGains(); } },
    setBearing: (deg) => { bearingDeg = Number(deg) || 0; applyGains(); },
    getPan: () => Number(degToPan(bearingDeg).toFixed(2))
  };
})();
