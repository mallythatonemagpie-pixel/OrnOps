(function(){'use strict';if(window.SuiteSeasonalIntelligence)return;var VERSION='17.3.1.0',app=/\/vr(\/|$)/.test(location.pathname)?'vr':(/\/ornops/.test(location.pathname)?'ornops':(/\/weatherops/.test(location.pathname)?'weatherops':(/\/roadmap/.test(location.pathname)?'roadmap':'launcher')));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester}).slice().sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time))}):[]}catch(e){return[]}}
function store(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}} function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}


var KEY='suitehub_seasonal_v1';
function analyse(recs){recs=recs||records();var s=store(KEY,{secondBrood:[]});
 var maxEggs=recs.reduce(function(m,r){return Math.max(m,r.eggs||0)},0),maxChicks=recs.reduce(function(m,r){return Math.max(m,r.chicks||0)},0);
 return{total:recs.length,chickConfirmedOut:recs.some(function(r){return r.chicks>0}),season:'2026–27',firstEgg:'2026-12-18',clutch:3,incubationFrom:'2026-12-20',hatchWindow:'2027-01-01 to 2027-01-03',fledgeWindow:'2027-01-13 to 2027-01-17',maxEggs:maxEggs,maxChicks:maxChicks,secondBrood:s.secondBrood,records:recs}}
function bodyHtml(){var a=analyse();
 return '<p><span class="se-chip">One season is an anecdote</span> 2026–27 is the baseline, Henry. Comparisons mean something only as future seasons accumulate — this page says so plainly.</p>'
 +'<div class="se-stats"><span>Season<br><strong>'+a.season+'</strong></span><span>First egg<br><strong>18 Dec 2026</strong></span><span>Clutch<br><strong>3 eggs</strong></span><span>Hatch window<br><strong>1–3 Jan 2027</strong></span><span>Fledge window<br><strong>13–17 Jan 2027</strong></span><span>Genuine records<br><strong>'+a.total+'</strong></span><span>Chick confirmed out<br><strong>'+(a.chickConfirmedOut?'Yes':'Not yet')+'</strong></span></div>'
 +'<h4>Phenology (baseline)</h4><ul><li>First egg 18 Dec → Egg 2 apparent 19 Dec → Egg 3 + steady incubation 20 Dec 2026</li><li>Hatching first seen 1 Jan 2027 08:30; chick not confirmed out in register</li><li>Expected fledge 13–17 Jan 2027 (estimate)</li></ul>'
 +'<h4>Second-brood tracking</h4><p>'+(a.secondBrood.length?esc(JSON.stringify(a.secondBrood)):'No second brood recorded yet. Inter-brood interval will calculate from genuine dates when one starts.')+'</p><label>Second-brood first egg <input data-sb type="date"></label><button data-sbadd>Record second brood start</button>'
 +'<h4>Historical record browser</h4><label>Search genuine records <input data-q type="search" placeholder="Dusk, crack, Kestrel…"></label><div data-results></div> <button data-close>Close</button>'}
window.__wire_se=function(panel){var a=analyse();function render(q){var list=a.records.filter(function(r){return !q||((r.title||'')+' '+(r.note||'')+' '+(r.actor||'')).toLowerCase().indexOf(q.toLowerCase())>-1}).slice(-30).reverse();
 panel.querySelector('[data-results]').innerHTML='<p>'+list.length+' shown (genuine only, provenance: observation register)</p><ul>'+list.map(function(r){return '<li>'+esc(r.date)+' '+esc(r.time)+' — <strong>'+esc(r.title)+'</strong> <small>'+esc(r.actor||'')+' · '+esc(r.confidence||'')+'</small></li>'}).join('')+'</ul>'}
 render('');panel.querySelector('[data-q]').oninput=function(e){render(e.target.value)};
 panel.querySelector('[data-sbadd]').onclick=function(){var v=panel.querySelector('[data-sb]').value;if(!v)return;var s=store(KEY,{secondBrood:[]});s.secondBrood.push({firstEgg:v});save(KEY,s);panel.querySelector('[data-sbadd]').textContent='Recorded '+v}};

function summaryLine(){return "2026\u201327 baseline season, phenology, second-brood tracking, searchable history."}
var panel=null;
function openPanel(){if(app==='vr')return false;if(!panel){panel=document.createElement('section');panel.className='se-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',"Seasonal Intelligence");document.body.appendChild(panel)}
 panel.innerHTML='<h3>Seasonal Intelligence</h3><div>'+bodyHtml()+'</div>';panel.hidden=false;var c=panel.querySelector('[data-close]');if(c)c.onclick=function(){panel.hidden=true};if(window.__wire_se)window.__wire_se(panel,openPanel);return true}
function init(){if(app==='vr'||!document.body)return;var pill=document.createElement('button');pill.type='button';pill.className='se-pill';pill.textContent="\ud83c\udf42 Seasonal";pill.setAttribute('aria-label',"Seasonal Intelligence");pill.onclick=openPanel;document.body.appendChild(pill);
 if(app==='launcher'||app==='ornops'||app==='weatherops'){var card=document.createElement('section');card.className='se-card';card.innerHTML='<h3>Seasonal Intelligence</h3><p>'+esc(summaryLine())+'</p><button type="button" style="min-height:44px">Open</button>';card.querySelector('button').onclick=openPanel;(document.querySelector('main')||document.body).appendChild(card)}}
window.SuiteSeasonalIntelligence={version:VERSION,openPanel:openPanel,analyse:analyse,records:records};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
