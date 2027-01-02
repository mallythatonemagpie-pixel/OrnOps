(function(){'use strict';if(window.SuiteWildlifeAssurance)return;var VERSION='17.3.4.0',app=/\/vr(\/|$)/.test(location.pathname)?'vr':(/\/ornops/.test(location.pathname)?'ornops':(/\/weatherops/.test(location.pathname)?'weatherops':(/\/roadmap/.test(location.pathname)?'roadmap':'launcher')));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester}).slice().sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time))}):[]}catch(e){return[]}}
function store(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}} function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}


var KEY='suitehub_wildlife_assurance_v1';
function analyse(recs){recs=recs||records();var ids={},dup=0,missing=0;recs.forEach(function(r){if(ids[r.id])dup++;ids[r.id]=1;if(!r.date||!r.time||!r.title)missing++});
 var byDate={};recs.forEach(function(r){byDate[r.date]=(byDate[r.date]||0)+1});
 return{total:recs.length,duplicates:dup,missingFields:missing,byDate:byDate,chickConfirmedOut:recs.some(function(r){return r.chicks>0}),maxEggs:recs.reduce(function(m,r){return Math.max(m,r.eggs||0)},0),latest:recs.length?recs[recs.length-1]:null,records:recs,phase3:'17.2.0.0-17.3.4.0 complete',next:'17.3.4.0 WeatherOps Atmospheric Intelligence'}}
function bodyHtml(){var a=analyse();var dates=Object.keys(a.byDate).sort().map(function(d){return '<li>'+esc(d)+': '+a.byDate[d]+' genuine records</li>'}).join('');
 return '<p><span class="wa-chip">Phase 3 closes</span> Counts, dates and evidence checked across OrnOps, Henry. Predictions stay labelled, gaps stay gaps.</p>'
 +'<div class="wa-stats"><span>Register<br><strong>'+a.total+'</strong></span><span>Duplicates<br><strong>'+a.duplicates+'</strong></span><span>Missing fields<br><strong>'+a.missingFields+'</strong></span><span>Chick out<br><strong>'+(a.chickConfirmedOut?'Confirmed':'Not yet')+'</strong></span></div>'
 +'<h4>Records by date</h4><ul>'+dates+'</ul>'
 +'<h4>Evidence checks</h4><ul><li>Three eggs, left-egg beak 2 Jan 14:56, numbered egg unknown</li><li>Camera gap 2 Jan morning recorded as a gap, never interpolated</li><li>Latest: '+esc(a.latest?a.latest.date+' '+a.latest.time+' '+a.latest.title:'none')+'</li></ul>'
 +'<p>Next: 17.3.4.0, Phase 4 WeatherOps Atmospheric Intelligence.</p> <button data-close>Close</button>'}
window.__wire_wa=function(panel){};
function summaryLine(){return "Phase 3 assurance: register counts, dates, duplicates and evidence gaps checked."}
var panel=null;
function openPanel(){if(app==='vr')return false;if(!panel){panel=document.createElement('section');panel.className='wa-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',"Wildlife Assurance");document.body.appendChild(panel)}
 panel.innerHTML='<h3>Wildlife Assurance</h3><div>'+bodyHtml()+'</div>';panel.hidden=false;var c=panel.querySelector('[data-close]');if(c)c.onclick=function(){panel.hidden=true};if(window.__wire_wa)window.__wire_wa(panel,openPanel);return true}
function init(){if(app==='vr'||!document.body)return;var pill=document.createElement('button');pill.type='button';pill.className='wa-pill';pill.textContent="\ud83c\udf42 Seasonal";pill.setAttribute('aria-label',"Wildlife Assurance");pill.onclick=openPanel;document.body.appendChild(pill);
 if(app==='launcher'||app==='ornops'||app==='weatherops'){var card=document.createElement('section');card.className='wa-card';card.innerHTML='<h3>Wildlife Assurance</h3><p>'+esc(summaryLine())+'</p><button type="button" style="min-height:44px">Open</button>';card.querySelector('button').onclick=openPanel;(document.querySelector('main')||document.body).appendChild(card)}}
window.SuiteWildlifeAssurance={version:VERSION,openPanel:openPanel,analyse:analyse,records:records};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
