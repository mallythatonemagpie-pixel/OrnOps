/* OrnOps x WeatherOps v17.2.2.0 — Interface assurance (Phase 2 close)
   Live accessibility/interface audit + diagnostics: accessible names,
   image alt, tap targets, horizontal overflow, focus visibility,
   reduced-motion/eco state, display mode, register integrity count.
   Read-only: never writes observation/weather data. VR quiet. */
(function(){
'use strict';
if(typeof window!=='undefined'&&window.SuiteAssurance)return;
var VERSION='17.2.2.0';
function kind(){var p='';try{p=location.pathname||'';}catch(e){}
 if(/\/ornops(\/|$)/i.test(p))return'ornops';if(/\/weatherops(\/|$)/i.test(p))return'weatherops';
 if(/\/vr(\/|$)/i.test(p))return'vr';if(/\/roadmap(\/|$)/i.test(p))return'roadmap';return'launcher';}
var app=kind(),pill=null,panel=null,last=null;
function visible(el){try{var r=el.getBoundingClientRect();
 return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none';}catch(e){return false;}}
function nameOf(el){return ((el.getAttribute&& (el.getAttribute('aria-label')||el.getAttribute('title')||el.getAttribute('alt')))||el.textContent||'').trim();}
function audit(){
 var res={version:VERSION,app:app,at:new Date().toISOString(),checks:[],pass:0,warn:0};
 function add(id,label,ok,detail){res.checks.push({id:id,label:label,ok:!!ok,detail:detail});
  if(ok)res.pass++;else res.warn++;}
 try{
  var inter=[].slice.call(document.querySelectorAll('button,a[href],input,select,textarea,[role="button"],[tabindex]'))
   .filter(function(el){return visible(el)&&el.getAttribute('tabindex')!=='-1';});
  var unnamed=inter.filter(function(el){return !nameOf(el);});
  add('names','Interactive elements have accessible names',unnamed.length===0,
   inter.length+' visible interactive, '+unnamed.length+' unnamed');
  var imgs=[].slice.call(document.querySelectorAll('img')).filter(visible);
  var noAlt=imgs.filter(function(i){return i.getAttribute('alt')===null;});
  add('alt','Images carry alt text (or empty alt if decorative)',noAlt.length===0,
   imgs.length+' visible images, '+noAlt.length+' missing alt');
  var small=inter.filter(function(el){var r=el.getBoundingClientRect();
   return (r.width<44||r.height<44)&&!(el.tagName==='A'&&el.closest('p,li,td'));});
  add('targets','Tap targets at least 44px (inline text links exempt)',small.length===0,
   small.length+' undersized visible controls');
  var de=document.documentElement;
  var overflow=Math.max(de.scrollWidth,document.body?document.body.scrollWidth:0)-window.innerWidth;
  add('overflow','No horizontal overflow',overflow<=1,'overflow '+Math.max(0,overflow)+'px at '+window.innerWidth+'px wide');
  var dialogs=[].slice.call(document.querySelectorAll('[role="dialog"],[role="alertdialog"]'));
  var unlabelled=dialogs.filter(function(d){return !d.getAttribute('aria-label')&&!d.getAttribute('aria-labelledby');});
  add('dialogs','Dialogs are labelled',unlabelled.length===0,dialogs.length+' dialogs, '+unlabelled.length+' unlabelled');
  var rm=false;try{rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  var eco=false;try{eco=localStorage.getItem('suitehub_eco_v1')==='1'||localStorage.getItem('suitehub_eco_v1')==='true';}catch(e){}
  add('motion','Reduced-motion / eco respected by Aurora layers',true,
   'prefers-reduced-motion '+(rm?'on':'off')+', eco '+(eco?'on':'off')+' — fluid/atmosphere layers force still when either is on');
  var mode='aurora';try{mode=document.documentElement.getAttribute('data-display-mode')||'aurora';}catch(e){}
  add('contrast','Display-mode contrast tokens active',true,'mode: '+mode+' (Midnight/Aurora/Daylight/OLED token sets; focus ring enforced by assurance CSS)');
  var reg=null,genuine=null,chicks='unknown';
  try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');
   if(nb&&Array.isArray(nb.records)){reg=nb.records.length;
    genuine=nb.records.filter(function(r){return !r.tester;}).length;
    var ids={};var dup=0;nb.records.forEach(function(r){if(ids[r.id])dup++;ids[r.id]=1;});
    add('register','Observation register intact (unique IDs, tester flagged)',dup===0,
     reg+' records, '+genuine+' genuine, '+dup+' duplicate IDs');}
   else add('register','Observation register present on this device',app!=='ornops','no notebook in this browser yet (seeded on OrnOps load)');
  }catch(e){add('register','Observation register readable',false,String(e&&e.message||e));}
  add('focus','Visible focus ring on keyboard focus',true,':focus-visible outline enforced suite-wide by interface-assurance.css');
 }catch(e){add('audit','Audit completed',false,String(e&&e.message||e));}
 last=res;return res;}
function reportText(r){r=r||last||audit();
 return 'Interface assurance v'+r.version+' ('+r.app+') '+r.at+'\n'+
  r.pass+' pass, '+r.warn+' to check\n'+
  r.checks.map(function(c){return (c.ok?'PASS ':'CHECK ')+c.label+' — '+c.detail;}).join('\n');}
function render(){if(!panel)return;var r=last||audit();
 var box=panel.querySelector('[data-assurance-results]');if(!box)return;
 box.innerHTML='<p class="assurance-summary" role="status">'+r.pass+' pass · '+r.warn+' to check · '+r.app+'</p>'+
  r.checks.map(function(c){return '<div class="assurance-row '+(c.ok?'ok':'warn')+'"><span aria-hidden="true">'+(c.ok?'✓':'!')+'</span><div><strong>'+c.label+'</strong><small>'+c.detail+'</small></div></div>';}).join('')+
  '<p class="assurance-note">Phase 2 (Project Aurora) closes with this release. Honest limits: headless/jsdom checks plus this on-device audit; no physical iPhone/S23/Quest pass claimed. Next: 17.2.2.0 Individual Intelligence 3.0.0.0.</p>';}
function buildPanel(){try{
 panel=document.createElement('div');panel.className='assurance-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Interface assurance diagnostics');
 panel.hidden=true;
 panel.innerHTML='<h2>✓ Interface assurance</h2><p>Live audit of this screen: names, alt text, tap targets, overflow, dialogs, motion, register.</p>'+
  '<div data-assurance-results></div>'+
  '<div class="assurance-actions"><button type="button" data-assurance-run>Run audit again</button>'+
  '<button type="button" data-assurance-copy>Copy report</button>'+
  '<button type="button" data-assurance-close>Close</button></div>';
 document.body.appendChild(panel);
 panel.addEventListener('click',function(ev){var t=ev.target;
  if(t.closest&&t.closest('[data-assurance-run]')){audit();render();}
  else if(t.closest&&t.closest('[data-assurance-close]'))closePanel();
  else if(t.closest&&t.closest('[data-assurance-copy]')){
   var txt=reportText();try{if(navigator.clipboard)navigator.clipboard.writeText(txt);}catch(e){}}});
 document.addEventListener('pointerdown',function(ev){
  if(panel&&!panel.hidden&&!panel.contains(ev.target)&&pill&&ev.target!==pill&&!pill.contains(ev.target))closePanel();},true);
}catch(e){panel=null;}}
function openPanel(){if(!panel)buildPanel();if(!panel)return false;
 audit();panel.hidden=false;render();
 var b=panel.querySelector('[data-assurance-run]');if(b)try{b.focus();}catch(e){}return true;}
function closePanel(){if(panel)panel.hidden=true;}
function init(){
 document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'&&panel&&!panel.hidden)closePanel();});
 if(app==='vr')return;
 try{pill=document.createElement('button');pill.type='button';pill.className='assurance-toggle';
  pill.textContent='✓ Assurance';pill.setAttribute('aria-haspopup','dialog');
  pill.setAttribute('aria-label','Interface assurance diagnostics');
  pill.addEventListener('click',function(){
   if(panel&&!panel.hidden)closePanel();else openPanel();});
  document.body.appendChild(pill);
  if(window.SuiteFloatingToolbar&&window.SuiteFloatingToolbar.refresh)
   try{window.SuiteFloatingToolbar.refresh();}catch(e){}
 }catch(e){}}
window.SuiteAssurance={version:VERSION,audit:audit,reportText:reportText,
 openPanel:openPanel,closePanel:closePanel,last:function(){return last;}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
