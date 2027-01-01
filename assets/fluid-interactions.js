/* OrnOps x WeatherOps v17.2.5.0 — Fluid interactions (Phase 2 Aurora)
   Levels Off/Soft/Full persisted suitehub_fluid_v1. Spring press, drawer/
   palette/dialog motion (CSS), scroll-reveal cards, frame-budget sampler.
   Reduced-motion or eco forces still. VR quiet. Guarded throughout. */
(function(){
'use strict';
if(typeof window!=='undefined'&&window.SuiteFluid)return;
var VERSION='17.2.5.0',KEY='suitehub_fluid_v1',ECO='suitehub_eco_v1';
var LEVELS=['off','soft','full'];
function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function kind(){var p='';try{p=location.pathname||'';}catch(e){}
 if(/\/ornops(\/|$)/i.test(p))return'ornops';if(/\/weatherops(\/|$)/i.test(p))return'weatherops';
 if(/\/vr(\/|$)/i.test(p))return'vr';if(/\/roadmap(\/|$)/i.test(p))return'roadmap';return'launcher';}
var app=kind();
var level='soft';try{var s=JSON.parse(ls(KEY)||'null');if(s&&LEVELS.indexOf(s.level)>=0)level=s.level;}catch(e){}
function reduced(){try{return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function eco(){var v=ls(ECO);return v==='1'||v==='true'||v==='"on"';}
function effective(){return (reduced()||eco())?'off':level;}
var pill=null,panel=null,observer=null;
var frames={samples:0,slow:0,max:0,last:0,running:false};
function sampleFrames(n){ /* refresh-rate-aware budget check, bounded */
 if(frames.running||typeof requestAnimationFrame!=='function')return frames;
 frames.running=true;var left=n||60,prev=0;
 function tick(t){if(prev){var d=t-prev;frames.samples++;if(d>frames.max)frames.max=Math.round(d);
   if(d>34)frames.slow++;frames.last=Math.round(d);}prev=t;
  if(--left>0&&!document.hidden)requestAnimationFrame(tick);else frames.running=false;}
 requestAnimationFrame(tick);return frames;}
function revealAll(){var els=document.querySelectorAll('.fluid-reveal');
 for(var i=0;i<els.length;i++)els[i].classList.add('fluid-in');}
function tagReveal(){
 if(effective()==='off'){revealAll();return 0;}
 var sel='.card,main section,main article,[data-fluid-reveal]';
 var els=[];try{els=Array.prototype.slice.call(document.querySelectorAll(sel));}catch(e){}
 els=els.filter(function(el){return !el.classList.contains('fluid-reveal')&&
   !el.closest('.fluid-panel')&&el.getBoundingClientRect().height>0;}).slice(0,120);
 els.forEach(function(el,i){el.classList.add('fluid-reveal');
   el.style.transitionDelay=Math.min(i%6,5)*35+'ms';});
 if(typeof IntersectionObserver==='function'){
  if(!observer)observer=new IntersectionObserver(function(es){
   es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('fluid-in');
     observer.unobserve(en.target);}});},{threshold:.06,rootMargin:'0px 0px -4% 0px'});
  els.forEach(function(el){observer.observe(el);});
 }else els.forEach(function(el){el.classList.add('fluid-in');});
 /* safety: never leave content hidden */
 setTimeout(revealAll,2500);
 return els.length;}
function apply(){var eff=effective();
 try{document.documentElement.setAttribute('data-fluid',eff);}catch(e){}
 if(pill){pill.textContent='≈ Fluid: '+eff+(eff!==level?' (still)':'');
  pill.setAttribute('aria-label','Fluid interactions settings, currently '+eff);}
 renderPanel();return eff;}
function setLevel(l){if(LEVELS.indexOf(l)<0)return false;level=l;
 try{localStorage.setItem(KEY,JSON.stringify({level:l}));}catch(e){}
 apply();if(effective()!=='off')tagReveal();else revealAll();return true;}
function renderPanel(){if(!panel)return;var btns=panel.querySelectorAll('[data-fluid-level]');
 for(var i=0;i<btns.length;i++)btns[i].setAttribute('aria-pressed',
  btns[i].getAttribute('data-fluid-level')===level?'true':'false');
 var note=panel.querySelector('[data-fluid-note]');
 if(note)note.textContent='Now: '+effective()+(effective()!==level?
  ' — reduced motion or eco is keeping things still.':'')+
  ' Spring press, smooth drawers and palette, cards ease in as you scroll. Frame check: '+
  frames.samples+' frames, '+frames.slow+' slow, worst '+frames.max+' ms.';}
function openPanel(){if(!panel)buildPanel();if(!panel)return false;
 panel.hidden=false;renderPanel();
 var b=panel.querySelector('[aria-pressed="true"]')||panel.querySelector('button');
 if(b)try{b.focus();}catch(e){}return true;}
function closePanel(){if(panel)panel.hidden=true;}
function buildPanel(){try{
 panel=document.createElement('div');panel.className='fluid-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Fluid interactions settings');
 panel.hidden=true;
 panel.innerHTML='<h2>Fluid interactions</h2><p>How much motion the suite uses. '+
  'Off is still; Soft is gentle; Full adds page and card choreography.</p>'+
  '<div class="fluid-grid" role="group" aria-label="Motion level">'+
  LEVELS.map(function(l){return '<button type="button" data-fluid-level="'+l+'">'+
   l.charAt(0).toUpperCase()+l.slice(1)+'</button>';}).join('')+'</div>'+
  '<div class="fluid-note" data-fluid-note></div>';
 document.body.appendChild(panel);
 panel.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('[data-fluid-level]'):null;
  if(b)setLevel(b.getAttribute('data-fluid-level'));});
 document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'&&panel&&!panel.hidden)closePanel();});
 document.addEventListener('pointerdown',function(ev){
  if(panel&&!panel.hidden&&!panel.contains(ev.target)&&pill&&ev.target!==pill&&!pill.contains(ev.target))closePanel();},true);
}catch(e){panel=null;}}
function init(){apply();if(app==='vr')return;
 try{pill=document.createElement('button');pill.type='button';pill.className='fluid-toggle';
  pill.setAttribute('aria-haspopup','dialog');
  pill.addEventListener('click',function(){
   if(panel&&!panel.hidden)closePanel();else openPanel();});
  document.body.appendChild(pill);
  if(window.SuiteFloatingToolbar&&window.SuiteFloatingToolbar.refresh)
   try{window.SuiteFloatingToolbar.refresh();}catch(e){}
  apply();tagReveal();sampleFrames(60);
  var moTimer=null;
  if(typeof MutationObserver==='function'){
   var mo=new MutationObserver(function(){clearTimeout(moTimer);
    moTimer=setTimeout(tagReveal,400);});
   mo.observe(document.body,{childList:true,subtree:true});
   setTimeout(function(){try{mo.disconnect();}catch(e){}},20000);}
 }catch(e){}}
window.SuiteFluid={version:VERSION,levels:LEVELS.slice(),
 getLevel:function(){return level;},effective:effective,setLevel:setLevel,
 openPanel:openPanel,closePanel:closePanel,refresh:tagReveal,
 frameStats:function(){return {samples:frames.samples,slow:frames.slow,max:frames.max,last:frames.last};},
 sampleFrames:sampleFrames};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
