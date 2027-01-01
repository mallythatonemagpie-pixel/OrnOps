/* OrnOps x WeatherOps v17.2.8.0 — Individual Intelligence 3.0.0.0
   Phase 3 OrnOps Wildlife Intelligence opens: Dusk & Kestrel profiles
   auto-built ONLY from genuine register records (tester excluded),
   relationship map, Egg 1/2/3 identity-uncertain cards. Chick not
   confirmed out. No illustrative photo is presented as Dusk/Kestrel.
   Read-only. VR quiet. */
(function(){
'use strict';
if(typeof window!=='undefined'&&window.SuiteIndividuals)return;
var VERSION='17.2.8.0';
function kind(){var p='';try{p=location.pathname||'';}catch(e){}
 if(/\/ornops(\/|$)/i.test(p))return'ornops';if(/\/weatherops(\/|$)/i.test(p))return'weatherops';
 if(/\/vr(\/|$)/i.test(p))return'vr';if(/\/roadmap(\/|$)/i.test(p))return'roadmap';return'launcher';}
var app=kind(),pill=null,panel=null,tab='dusk';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');
 return nb&&Array.isArray(nb.records)?nb.records:[];}catch(e){return[];}}
function mentions(r,name){var t=((r.actor||'')+' '+(r.title||'')+' '+(r.note||'')).toLowerCase();
 return t.indexOf(name.toLowerCase())>=0;}
function summarise(recs){
 recs=(recs||records()).filter(function(r){return r&&!r.tester;});
 function one(name){var mine=recs.filter(function(r){return mentions(r,name);});
  var sorted=mine.slice().sort(function(a,b){
   return String(a.date||'').localeCompare(String(b.date||''))||
          String(a.time||'').localeCompare(String(b.time||''));});
  return {name:name,count:mine.length,
   onNest:mine.filter(function(r){return r.status==='On nest';}).length,
   offNest:mine.filter(function(r){return r.status==='Off nest';}).length,
   nearby:mine.filter(function(r){return r.status==='Nearby';}).length,
   first:sorted[0]||null,last:sorted[sorted.length-1]||null,timeline:sorted.slice(-8).reverse()};}
 return {total:recs.length,dusk:one('Dusk'),kestrel:one('Kestrel'),
  chickConfirmedOut:false,
  eggs:[{n:1,laid:'18 Dec 2026',note:'Identity of the cracking egg is unknown — Egg 1 is only most likely.'},
        {n:2,laid:'19 Dec 2026 (apparent)',note:'No pip/crack confirmed for this egg yet.'},
        {n:3,laid:'20 Dec 2026',note:'No pip/crack confirmed for this egg yet.'}]};}
var FACTS={
 dusk:{role:'Female · builder and sole incubator',initial:'D',
  known:'Built the staghorn-fern nest, laid 3 eggs 18–20 Dec 2026, incubated from 20 Dec, egg-rolling and recesses logged by Henry. Back on the nest by 17:51 on 1 Jan 2027 after the blind scare.'},
 kestrel:{role:'Male · guard and singer',initial:'K',
  known:'Guards and sings around the territory; heard near the trampoline and back bushes, seen with Dusk by the shed on 1 Jan 2027. Feeding of chicks not yet observed — chick not confirmed out.'}};
function when(r){return r?esc((r.date||'')+' '+(r.time||'')):'—';}
function profileHtml(key,s){
 var f=FACTS[key],p=s[key];
 var tl=p.timeline.length?p.timeline.map(function(r){
   return '<li><time>'+when(r)+'</time> '+esc(r.title||'Observation')+
    (r.status?' <span class="indiv-chip">'+esc(r.status)+'</span>':'')+'</li>';}).join('')
  :'<li>No genuine records mention '+esc(f.role.split(' ')[0])+' yet on this device.</li>';
 return '<div class="indiv-head"><span class="indiv-avatar" aria-hidden="true">'+f.initial+'</span>'+
  '<div><h3>'+(key==='dusk'?'Dusk':'Kestrel')+'</h3><p>'+esc(f.role)+'</p></div></div>'+
  '<p>'+esc(f.known)+'</p>'+
  '<div class="indiv-stats" role="list" aria-label="Record counts">'+
  '<span role="listitem"><strong>'+p.count+'</strong> records</span>'+
  '<span role="listitem"><strong>'+p.onNest+'</strong> on nest</span>'+
  '<span role="listitem"><strong>'+p.offNest+'</strong> off nest</span>'+
  '<span role="listitem"><strong>'+p.nearby+'</strong> nearby</span></div>'+
  '<p class="indiv-small">First record '+when(p.first)+' · latest '+when(p.last)+
  '. Counts come straight from the genuine register ('+s.total+' records, tester excluded) — no hand-typed duplicates.</p>'+
  '<h4>Recent timeline (auto-built)</h4><ul class="indiv-timeline">'+tl+'</ul>';}
function pairHtml(s){
 return '<h3>Dusk + Kestrel</h3><p>Pair bond at Nest #1, staghorn fern on the back deck. '+
  'Relationship map: Dusk — incubates/broods · Kestrel — guards/sings · both expected to feed chicks once hatching is confirmed.</p>'+
  '<div class="indiv-eggs">'+s.eggs.map(function(e){
   return '<article><h4>Egg '+e.n+'</h4><p>Laid '+esc(e.laid)+'</p><p>'+esc(e.note)+'</p>'+
    '<p class="indiv-chip">Chick not confirmed out</p></article>';}).join('')+'</div>'+
  '<p class="indiv-small">Uncertain identities stay uncertain: which numbered egg showed the beak (09:06) and crack line (09:12) on 1 Jan 2027 is unknown. '+
  'Any species artwork elsewhere in the suite is illustrative reference, never a photo of Dusk or Kestrel themselves.</p>';}
function render(){if(!panel)return;var s=summarise();
 panel.querySelectorAll('[data-indiv-tab]').forEach(function(b){
  b.setAttribute('aria-pressed',b.getAttribute('data-indiv-tab')===tab?'true':'false');});
 var box=panel.querySelector('[data-indiv-body]');
 box.innerHTML=tab==='pair'?pairHtml(s):profileHtml(tab,s);}
function buildPanel(){try{
 panel=document.createElement('div');panel.className='indiv-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Dusk and Kestrel individual profiles');
 panel.hidden=true;
 panel.innerHTML='<h2>🪶 Individual Intelligence</h2><p>Profiles built only from Henry\u2019s genuine records.</p>'+
  '<div class="indiv-tabs" role="group" aria-label="Individual">'+
  '<button type="button" data-indiv-tab="dusk">Dusk</button>'+
  '<button type="button" data-indiv-tab="kestrel">Kestrel</button>'+
  '<button type="button" data-indiv-tab="pair">Pair + Eggs</button></div>'+
  '<div data-indiv-body></div>'+
  '<div class="indiv-actions"><button type="button" data-indiv-close>Close</button></div>';
 document.body.appendChild(panel);
 panel.addEventListener('click',function(ev){var t=ev.target;
  var b=t.closest&&t.closest('[data-indiv-tab]');
  if(b){tab=b.getAttribute('data-indiv-tab');render();return;}
  if(t.closest&&t.closest('[data-indiv-close]'))closePanel();});
 document.addEventListener('pointerdown',function(ev){
  if(panel&&!panel.hidden&&!panel.contains(ev.target)&&pill&&ev.target!==pill&&!pill.contains(ev.target))closePanel();},true);
}catch(e){panel=null;}}
function openPanel(which){if(which&&['dusk','kestrel','pair'].indexOf(which)>=0)tab=which;
 if(!panel)buildPanel();if(!panel)return false;
 panel.hidden=false;render();
 var b=panel.querySelector('[data-indiv-tab="'+tab+'"]');if(b)try{b.focus();}catch(e){}return true;}
function closePanel(){if(panel)panel.hidden=true;}
function mountCard(){if(app!=='ornops'&&app!=='launcher')return;
 try{if(document.querySelector('.indiv-card'))return;
  var s=summarise();var card=document.createElement('section');
  card.className='indiv-card';card.setAttribute('aria-label','Dusk and Kestrel profiles summary');
  card.innerHTML='<h2>🪶 Dusk &amp; Kestrel</h2><p>Dusk: '+s.dusk.count+' genuine records · '+
   'Kestrel: '+s.kestrel.count+' · Egg 1/2/3 identity uncertain, chick not confirmed out.</p>'+
   '<button type="button" data-indiv-open>Open individual profiles</button>';
  card.querySelector('[data-indiv-open]').addEventListener('click',function(){openPanel('dusk');});
  var main=document.querySelector('main')||document.body;
  main.insertBefore(card,main.firstChild);
 }catch(e){}}
function init(){
 document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'&&panel&&!panel.hidden)closePanel();});
 if(app==='vr')return;
 try{pill=document.createElement('button');pill.type='button';pill.className='indiv-toggle';
  pill.textContent='🪶 Profiles';pill.setAttribute('aria-haspopup','dialog');
  pill.setAttribute('aria-label','Dusk and Kestrel individual profiles');
  pill.addEventListener('click',function(){
   if(panel&&!panel.hidden)closePanel();else openPanel();});
  document.body.appendChild(pill);
  if(window.SuiteFloatingToolbar&&window.SuiteFloatingToolbar.refresh)
   try{window.SuiteFloatingToolbar.refresh();}catch(e){}
 }catch(e){}
 setTimeout(mountCard,800);}
window.SuiteIndividuals={version:VERSION,summarise:summarise,
 openPanel:openPanel,closePanel:closePanel};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
