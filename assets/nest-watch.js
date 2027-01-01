/* OrnOps x WeatherOps v17.2.1.2 — Nest Watch 2.0.0.0
   Whole Nest #1 story on one screen: stage banner, counts with coverage
   honesty, attendance, today's timeline, condition log (Henry's notes),
   multi-nest readiness. Genuine register only; chick not confirmed out. */
(function(){
'use strict';
if(typeof window!=='undefined'&&window.SuiteNestWatch)return;
var VERSION='17.2.1.2',KEY='suitehub_nest_watch_v1';
function kind(){var p='';try{p=location.pathname||'';}catch(e){}
 if(/\/ornops(\/|$)/i.test(p))return'ornops';if(/\/weatherops(\/|$)/i.test(p))return'weatherops';
 if(/\/vr(\/|$)/i.test(p))return'vr';if(/\/roadmap(\/|$)/i.test(p))return'roadmap';return'launcher';}
var app=kind(),pill=null,panel=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');
 return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester;}):[];}catch(e){return[];}}
function stageAt(d){d=d||new Date();var t=d.getTime();
 var D=function(s){return new Date(s+'T00:00:00+11:00').getTime();};
 if(t<D('2026-12-18'))return{key:'pre',label:'Pre-laying',note:'Before Egg 1 (18 Dec 2026).'};
 if(t<D('2026-12-20'))return{key:'laying',label:'Laying',note:'Eggs laid 18, 19 (apparent), 20 Dec 2026.'};
 if(t<D('2027-01-01'))return{key:'incubation',label:'Incubation',note:'Steady incubation from 20 Dec 2026, Dusk sole incubator.'};
 if(t<D('2027-01-04'))return{key:'hatching',label:'Hatching window',note:'Hatching first seen 08:30 1 Jan; beak ~09:06, crack ~09:12. Chick not confirmed out.'};
 if(t<D('2027-01-13'))return{key:'nestling',label:'Nestling (expected)',note:'Expected stage by date — confirm from observations, not assumed.'};
 if(t<D('2027-01-18'))return{key:'fledging',label:'Fledging window',note:'Expected 13–17 Jan 2027.'};
 return{key:'second-brood',label:'Second-brood watch',note:'Watch for renesting; reuse after success is possible, not promised.'};}
function summarise(recs,now){
 recs=recs||records();now=now||new Date();
 var today=now.toISOString().slice(0,10);
 var weekAgo=new Date(now.getTime()-7*864e5).toISOString().slice(0,10);
 function on(r){return String(r.date||'').slice(0,10);}
 var sorted=recs.slice().sort(function(a,b){
  return String(a.date||'').localeCompare(String(b.date||''))||String(a.time||'').localeCompare(String(b.time||''));});
 return {stage:stageAt(now),total:recs.length,
  today:recs.filter(function(r){return on(r)===today;}).length,
  week:recs.filter(function(r){return on(r)>=weekAgo;}).length,
  onNest:recs.filter(function(r){return r.status==='On nest';}).length,
  offNest:recs.filter(function(r){return r.status==='Off nest';}).length,
  nearby:recs.filter(function(r){return r.status==='Nearby';}).length,
  latest:sorted[sorted.length-1]||null,
  timeline:sorted.slice(-10).reverse(),chickConfirmedOut:false,
  nests:[{id:'nest-1',name:'Nest #1 — staghorn fern, back deck',active:true},
         {id:'nest-2',name:'Nest #2 — not observed',active:false}]};}
function condition(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');
 return v&&Array.isArray(v.notes)?v.notes:[];}catch(e){return[];}}
function addCondition(text){text=String(text||'').trim();if(!text)return false;
 var notes=condition();notes.push({at:new Date().toISOString(),text:text.slice(0,280)});
 try{localStorage.setItem(KEY,JSON.stringify({notes:notes.slice(-100)}));}catch(e){return false;}
 return true;}
function bodyHtml(){var s=summarise(),notes=condition();
 var tl=s.timeline.length?s.timeline.map(function(r){
  return '<li><time>'+esc((r.date||'')+' '+(r.time||''))+'</time> '+esc(r.title||'Observation')+
   (r.status?' <span class="nw-chip">'+esc(r.status)+'</span>':'')+'</li>';}).join('')
  :'<li>No observations logged on this device yet — that means no records, not that nothing happened.</li>';
 var cond=notes.length?notes.slice(-8).reverse().map(function(n){
  return '<li><time>'+esc(String(n.at).slice(0,16).replace('T',' '))+'</time> '+esc(n.text)+'</li>';}).join('')
  :'<li>No condition notes yet. Known: fern nest, afternoon shade confirmed 28 Dec, camera battery swapped ~15:34 1 Jan, blind scare ~16:54 1 Jan, Dusk back 17:51.</li>';
 return '<div class="nw-banner"><strong>'+esc(s.stage.label)+'</strong><p>'+esc(s.stage.note)+'</p>'+
  '<p class="nw-chip">Chick not confirmed out · predictions are not observations</p></div>'+
  '<div class="nw-stats" role="list" aria-label="Observation counts">'+
  '<span role="listitem"><strong>'+s.today+'</strong> today</span>'+
  '<span role="listitem"><strong>'+s.week+'</strong> this week</span>'+
  '<span role="listitem"><strong>'+s.total+'</strong> season</span>'+
  '<span role="listitem"><strong>'+s.onNest+'</strong> on nest</span>'+
  '<span role="listitem"><strong>'+s.offNest+'</strong> off nest</span>'+
  '<span role="listitem"><strong>'+s.nearby+'</strong> nearby</span></div>'+
  '<p class="nw-small">Coverage honesty: “no observations logged” never means “nothing happened”. Counts reconcile with the genuine register, tester excluded. Live Predictions and quick-log live in OrnOps alongside this overview.</p>'+
  '<h4>Latest timeline</h4><ul class="nw-list">'+tl+'</ul>'+
  '<h4>Nest condition log</h4><ul class="nw-list">'+cond+'</ul>'+
  '<label class="nw-label">Add condition note (fern, shade, battery, disturbance)'+
  '<input type="text" data-nw-note maxlength="280" placeholder="Henry’s record only"></label>'+
  '<div class="nw-actions"><button type="button" data-nw-add>Add note</button>'+
  '<button type="button" data-nw-close>Close</button></div>'+
  '<p class="nw-small">Multi-nest ready: '+s.nests.map(function(n){return esc(n.name)+(n.active?' (active)':'');}).join(' · ')+
  '. A Nest #2 can be added without redesigning, even if it never exists.</p>';}
function render(){if(panel)panel.querySelector('[data-nw-body]').innerHTML=bodyHtml();}
function buildPanel(){try{
 panel=document.createElement('div');panel.className='nw-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Nest Watch overview');
 panel.hidden=true;
 panel.innerHTML='<h2>🪺 Nest Watch 2.0.0.0</h2><p>Nest #1 — Dusk &amp; Kestrel, whole story, live status first.</p><div data-nw-body></div>';
 document.body.appendChild(panel);
 panel.addEventListener('click',function(ev){var t=ev.target;
  if(t.closest&&t.closest('[data-nw-close]'))closePanel();
  if(t.closest&&t.closest('[data-nw-add]')){
   var inp=panel.querySelector('[data-nw-note]');
   if(inp&&addCondition(inp.value))render();}});
 document.addEventListener('pointerdown',function(ev){
  if(panel&&!panel.hidden&&!panel.contains(ev.target)&&pill&&ev.target!==pill&&!pill.contains(ev.target))closePanel();},true);
}catch(e){panel=null;}}
function openPanel(){if(!panel)buildPanel();if(!panel)return false;
 panel.hidden=false;render();
 var b=panel.querySelector('[data-nw-close]');if(b)try{b.focus();}catch(e){}return true;}
function closePanel(){if(panel)panel.hidden=true;}
function mountCard(){if(app!=='ornops'&&app!=='launcher')return;
 try{if(document.querySelector('.nw-card'))return;var s=summarise();
  var card=document.createElement('section');card.className='nw-card';
  card.setAttribute('aria-label','Nest Watch summary');
  card.innerHTML='<h2>🪺 Nest Watch</h2><p><strong>'+esc(s.stage.label)+'</strong> · '+
   s.total+' genuine records · chick not confirmed out.</p>'+
   '<button type="button" data-nw-open>Open Nest Watch</button>';
  card.querySelector('[data-nw-open]').addEventListener('click',openPanel);
  var main=document.querySelector('main')||document.body;
  main.insertBefore(card,main.firstChild);
 }catch(e){}}
function init(){
 document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'&&panel&&!panel.hidden)closePanel();});
 if(app==='vr')return;
 try{pill=document.createElement('button');pill.type='button';pill.className='nw-toggle';
  pill.textContent='🪺 Nest';pill.setAttribute('aria-haspopup','dialog');
  pill.setAttribute('aria-label','Nest Watch overview');
  pill.addEventListener('click',function(){
   if(panel&&!panel.hidden)closePanel();else openPanel();});
  document.body.appendChild(pill);
  if(window.SuiteFloatingToolbar&&window.SuiteFloatingToolbar.refresh)
   try{window.SuiteFloatingToolbar.refresh();}catch(e){}
 }catch(e){}
 setTimeout(mountCard,850);}
window.SuiteNestWatch={version:VERSION,summarise:summarise,stageAt:stageAt,
 openPanel:openPanel,closePanel:closePanel,addCondition:addCondition};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
