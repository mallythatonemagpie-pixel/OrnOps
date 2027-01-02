/* OrnOps x WeatherOps v17.2.9.0 — Focus mode (Phase 2 Aurora)
   Nest / Sky / Study presets hide distractions (kept cards by keyword,
   genuine alerts always visible), optional session timer + session note,
   persisted suitehub_focus_v1. Esc exits; Shift+F toggles. Scroll, route
   and note text are preserved (no navigation). VR quiet. Guarded. */
(function(){
'use strict';
if(typeof window!=='undefined'&&window.SuiteFocus)return;
var VERSION='17.2.9.0',KEY='suitehub_focus_v1';
var PRESETS=['nest','sky','study'];
var LABELS={nest:'Nest Focus',sky:'Sky Focus',study:'Study Focus'};
var KEEP={
 nest:/hatch|dusk|kestrel|nest|egg|chick|live prediction|battery|observation|quick.?log|timeline/i,
 sky:/radar|satellite|weather|sky|cloud|wind|rain|temperature|forecast|sounding|skew/i,
 study:/note|reference|research|roadmap|guide|profile|archive|journal/i};
function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function kind(){var p='';try{p=location.pathname||'';}catch(e){}
 if(/\/ornops(\/|$)/i.test(p))return'ornops';if(/\/weatherops(\/|$)/i.test(p))return'weatherops';
 if(/\/vr(\/|$)/i.test(p))return'vr';if(/\/roadmap(\/|$)/i.test(p))return'roadmap';return'launcher';}
var app=kind();
var cfg={on:false,preset:app==='weatherops'?'sky':'nest',timerMins:0,startedAt:0,note:'',showAll:false};
try{var s=JSON.parse(ls(KEY)||'null');if(s){if(typeof s.on==='boolean')cfg.on=s.on;
 if(PRESETS.indexOf(s.preset)>=0)cfg.preset=s.preset;
 if([0,15,25,45].indexOf(s.timerMins)>=0)cfg.timerMins=s.timerMins;
 if(typeof s.startedAt==='number')cfg.startedAt=s.startedAt;
 if(typeof s.note==='string')cfg.note=s.note.slice(0,2000);
 if(typeof s.showAll==='boolean')cfg.showAll=s.showAll;}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
var pill=null,panel=null,timerInt=null,announced=false;
function tagCards(){
 var els=[];try{els=Array.prototype.slice.call(
  document.querySelectorAll('.card,main section,main article'));}catch(e){}
 var keep=0,dim=0,rx=KEEP[cfg.preset];
 els.forEach(function(el){
  if(el.closest('.focus-panel'))return;
  var alert=el.getAttribute&&el.getAttribute('role')==='alert';
  var text=(el.textContent||'').slice(0,600);
  var isKeep=alert||rx.test(text);
  el.classList.toggle('focus-keep',!!isKeep);
  el.classList.toggle('focus-dim',!isKeep);
  if(isKeep)keep++;else dim++;});
 return {keep:keep,dim:dim};}
function remainingMs(){if(!cfg.timerMins||!cfg.startedAt)return 0;
 return Math.max(0,cfg.startedAt+cfg.timerMins*60000-Date.now());}
function fmt(ms){var s=Math.ceil(ms/1000),m=Math.floor(s/60);s=s%60;
 return m+':'+(s<10?'0':'')+s;}
function tick(){
 var t=panel&&panel.querySelector('[data-focus-timer]');
 if(cfg.timerMins&&cfg.startedAt){
  var r=remainingMs();
  if(t)t.textContent=r>0?fmt(r)+' left':'Session done — nice watch.';
  if(r===0&&!announced){announced=true;
   try{if(window.SuiteTactile&&window.SuiteTactile.tick)window.SuiteTactile.tick();}catch(e){}
   renderPanel();}}
 else if(t)t.textContent='';
 if(pill)pill.textContent=cfg.on?'◎ Focus: '+LABELS[cfg.preset].split(' ')[0]+
  (cfg.timerMins&&cfg.startedAt&&remainingMs()>0?' '+fmt(remainingMs()):''):'◎ Focus';}
function apply(){
 try{document.body.classList.toggle('focus-on',!!cfg.on);
  document.body.classList.toggle('focus-show-all',!!cfg.showAll);
  PRESETS.forEach(function(p){document.body.classList.toggle('focus-'+p,cfg.on&&cfg.preset===p);});
 }catch(e){}
 var counts=cfg.on?tagCards():{keep:0,dim:0};
 if(pill)pill.setAttribute('aria-pressed',cfg.on?'true':'false');
 tick();renderPanel(counts);return counts;}
function setOn(on){cfg.on=!!on;if(cfg.on&&cfg.timerMins&&!cfg.startedAt){
  cfg.startedAt=Date.now();announced=false;}
 if(!cfg.on){cfg.startedAt=0;announced=false;}
 save();apply();return cfg.on;}
function toggle(){return setOn(!cfg.on);}
function setPreset(p){if(PRESETS.indexOf(p)<0)return false;cfg.preset=p;save();apply();return true;}
function setTimer(mins){if([0,15,25,45].indexOf(mins)<0)return false;
 cfg.timerMins=mins;cfg.startedAt=mins?Date.now():0;announced=false;save();apply();return true;}
function setNote(v){cfg.note=String(v||'').slice(0,2000);save();return cfg.note;}
function openPanel(){if(!panel)buildPanel();if(!panel)return false;
 panel.hidden=false;renderPanel();
 var b=panel.querySelector('[data-focus-toggle]')||panel.querySelector('button');
 if(b)try{b.focus();}catch(e){}return true;}
function closePanel(){if(panel)panel.hidden=true;}
function renderPanel(counts){if(!panel)return;
 var btns=panel.querySelectorAll('[data-focus-preset]');
 for(var i=0;i<btns.length;i++)btns[i].setAttribute('aria-pressed',
  btns[i].getAttribute('data-focus-preset')===cfg.preset?'true':'false');
 var tg=panel.querySelector('[data-focus-toggle]');
 if(tg)tg.textContent=cfg.on?'Exit focus (Esc)':'Start focus';
 var sel=panel.querySelector('[data-focus-timer-sel]');
 if(sel)sel.value=String(cfg.timerMins);
 var note=panel.querySelector('[data-focus-note-text]');
 if(note&&note.value!==cfg.note&&document.activeElement!==note)note.value=cfg.note;
 var info=panel.querySelector('[data-focus-info]');
 if(info)info.textContent=cfg.on?
  LABELS[cfg.preset]+' on. '+(counts?counts.keep+' cards kept, '+counts.dim+' tucked away. ':'')+
  'Genuine alerts always stay visible. Shift+F toggles, Esc exits.':
  'One thing on screen, everything else quiet. Nest for hatch watch, Sky for weather, Study for notes and reference.';
 var sa=panel.querySelector('[data-focus-showall]');
 if(sa)sa.textContent=cfg.showAll?'Hide tucked cards':'Show tucked cards (dimmed)';}
function buildPanel(){try{
 panel=document.createElement('div');panel.className='focus-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Focus mode settings');
 panel.hidden=true;
 panel.innerHTML='<h2>Focus mode</h2><p>Built for hatch nights and deep weather study.</p>'+
  '<div class="focus-grid" role="group" aria-label="Focus preset">'+
  PRESETS.map(function(p){return '<button type="button" data-focus-preset="'+p+'">'+LABELS[p]+'</button>';}).join('')+'</div>'+
  '<div class="focus-timer" data-focus-timer aria-live="polite"></div>'+
  '<label for="focus-timer-sel">Session timer (optional)</label>'+
  '<select id="focus-timer-sel" data-focus-timer-sel>'+
  '<option value="0">No timer</option><option value="15">15 minutes</option>'+
  '<option value="25">25 minutes</option><option value="45">45 minutes</option></select>'+
  '<label for="focus-note-text">Session note (saved on this device)</label>'+
  '<textarea id="focus-note-text" data-focus-note-text placeholder="Watch session notes…"></textarea>'+
  '<div class="focus-actions"><button type="button" data-focus-toggle>Start focus</button>'+
  '<button type="button" data-focus-showall>Show tucked cards (dimmed)</button></div>'+
  '<div class="focus-note" data-focus-info></div>';
 document.body.appendChild(panel);
 panel.addEventListener('click',function(ev){
  var t=ev.target;
  var b=t&&t.closest?t.closest('[data-focus-preset]'):null;
  if(b){setPreset(b.getAttribute('data-focus-preset'));if(!cfg.on)setOn(true);return;}
  if(t&&t.closest&&t.closest('[data-focus-toggle]')){toggle();return;}
  if(t&&t.closest&&t.closest('[data-focus-showall]')){
   cfg.showAll=!cfg.showAll;save();apply();}});
 var sel=panel.querySelector('[data-focus-timer-sel]');
 if(sel)sel.addEventListener('change',function(){setTimer(parseInt(sel.value,10)||0);});
 var note=panel.querySelector('[data-focus-note-text]');
 if(note)note.addEventListener('input',function(){setNote(note.value);});
 document.addEventListener('pointerdown',function(ev){
  if(panel&&!panel.hidden&&!panel.contains(ev.target)&&pill&&ev.target!==pill&&!pill.contains(ev.target))closePanel();},true);
}catch(e){panel=null;}}
function init(){
 document.addEventListener('keydown',function(ev){
  var tag=ev.target&&ev.target.tagName;
  var typing=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(ev.target&&ev.target.isContentEditable);
  if(ev.key==='Escape'&&cfg.on&&(!panel||panel.hidden)){setOn(false);return;}
  if(ev.key==='Escape'&&panel&&!panel.hidden){closePanel();return;}
  if(!typing&&ev.shiftKey&&(ev.key==='F'||ev.key==='f')){ev.preventDefault();toggle();}});
 if(app==='vr'){apply();return;}
 try{pill=document.createElement('button');pill.type='button';pill.className='focus-toggle';
  pill.setAttribute('aria-haspopup','dialog');
  pill.addEventListener('click',function(){
   if(panel&&!panel.hidden)closePanel();else openPanel();});
  document.body.appendChild(pill);
  if(window.SuiteFloatingToolbar&&window.SuiteFloatingToolbar.refresh)
   try{window.SuiteFloatingToolbar.refresh();}catch(e){}
 }catch(e){}
 apply();
 timerInt=setInterval(tick,1000);
}
window.SuiteFocus={version:VERSION,presets:PRESETS.slice(),labels:LABELS,
 isOn:function(){return cfg.on;},setOn:setOn,toggle:toggle,
 getPreset:function(){return cfg.preset;},setPreset:setPreset,
 setTimer:setTimer,remainingMs:remainingMs,setNote:setNote,
 openPanel:openPanel,closePanel:closePanel,refresh:apply,
 config:function(){return JSON.parse(JSON.stringify(cfg));}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
