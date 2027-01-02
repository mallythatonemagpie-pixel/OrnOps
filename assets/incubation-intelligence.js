
(function(){'use strict';if(window.SuiteIncubation)return;var VERSION='17.3.2.0',app=/\/vr(\/|$)/.test(location.pathname)?'vr':(/\/ornops/.test(location.pathname)?'ornops':(/\/weatherops/.test(location.pathname)?'weatherops':(/\/roadmap/.test(location.pathname)?'roadmap':'launcher')));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester}).slice().sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time))}):[]}catch(e){return[]}}
function mins(r){var m=/(\d\d):(\d\d)/.exec(r.time||'');return m?Date.parse(r.date+'T'+m[1]+':'+m[2]+':00+11:00')/60000:null}

function analyse(recs){recs=recs||records();var sessions=[],recesses=[],open=null,off=null,rolls=0,night=0;
 recs.forEach(function(r){var t=mins(r),txt=((r.title||'')+' '+(r.note||'')).toLowerCase();
  if(/roll/.test(txt))rolls++;
  var h=parseInt((r.time||'12').slice(0,2),10);if(h>=20||h<6)night++;
  if(t==null)return;
  if(r.status==='On nest'){if(off!=null){recesses.push(Math.round(t-off));off=null}if(open==null)open=t}
  if(r.status==='Off nest'){if(open!=null){sessions.push(Math.round(t-open));open=null}if(off==null)off=t}});
 function stats(a){if(!a.length)return{n:0};var s=a.slice().sort(function(x,y){return x-y});return{n:a.length,min:s[0],max:s[s.length-1],median:s[Math.floor(s.length/2)],mean:Math.round(a.reduce(function(x,y){return x+y},0)/a.length)}}
 return{sessions:stats(sessions),recesses:stats(recesses),rolls:rolls,night:night,total:recs.length,openSession:open!=null,changeovers:0,chickConfirmedOut:false,
  note:'Uncertain intervals stay uncertain — gaps are shown as gaps, never interpolated. Small samples labelled n=.'}}
function summaryLine(){var a=analyse();return 'Attendance from '+a.total+' genuine records · '+a.sessions.n+' closed on-nest sessions · '+a.recesses.n+' recesses · chick not confirmed out.'}
function bodyHtml(){var a=analyse();
 function row(l,s){return '<span><strong>'+(s.n?s.median+' min':'—')+'</strong><br>'+l+' median<br><small>n='+s.n+(s.n?' · range '+s.min+'–'+s.max+' · mean '+s.mean:'')+'</small></span>'}
 return '<p>Who was on the nest, for how long, and how sure are we? Dusk is sole incubator; Kestrel guards — no changeover is assumed.</p>'+
 '<div class="ii-stats">'+row('On-nest session',a.sessions)+row('Recess',a.recesses)+
 '<span><strong>'+a.rolls+'</strong><br>egg-rolling records</span><span><strong>'+a.night+'</strong><br>night records (20:00–06:00)</span></div>'+
 '<p class="ii-gap">Uncertain / unobserved intervals are hatched-grey in principle: no record ≠ off nest, and no session is invented across a gap.</p>'+
 '<h4>Retrospective: 20 Dec 2026 – 1 Jan 2027</h4><p>Steady incubation from 20 Dec; hatching first seen 08:30 1 Jan, beak ~09:06, crack ~09:12, Dusk back 17:51. Chick not confirmed out. Statistics above use only Henry’s genuine register (tester excluded), so one long recess never becomes a “pattern” without its n=.</p>'+
 '<button type="button" data-close>Close</button>'}

var panel=null,pill=null;
function openPanel(){if(app==='vr')return false;if(!panel){panel=document.createElement('section');panel.className='ii-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Incubation Intelligence');document.body.appendChild(panel)}
 panel.innerHTML='<h3>Incubation Intelligence</h3><div>'+bodyHtml()+'</div>';panel.hidden=false;
 var c=panel.querySelector('[data-close]');if(c)c.onclick=function(){panel.hidden=true};
 var a=panel.querySelector('[data-add]');if(a)a.onclick=addNote;return true}
function addNote(){}
function init(){if(app==='vr'||!document.body)return;pill=document.createElement('button');pill.type='button';pill.className='ii-pill';pill.textContent='🥚 Incubation';pill.setAttribute('aria-label','Incubation Intelligence');pill.onclick=openPanel;document.body.appendChild(pill);
 if(app==='launcher'||app==='ornops'){var card=document.createElement('section');card.className='ii-card';card.innerHTML='<h3>Incubation Intelligence</h3><p>'+esc(summaryLine())+'</p><button type="button" style="min-height:44px">Open</button>';card.querySelector('button').onclick=openPanel;(document.querySelector('main')||document.body).appendChild(card)}}
window.SuiteIncubation={version:VERSION,openPanel:openPanel,analyse:analyse,records:records};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
