(function(){'use strict';if(window.SuiteRadarIntel)return;var VERSION='17.3.2.0',app=/\/vr(\/|$)/.test(location.pathname)?'vr':(/\/ornops/.test(location.pathname)?'ornops':(/\/weatherops/.test(location.pathname)?'weatherops':(/\/roadmap/.test(location.pathname)?'roadmap':'launcher')));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester}).slice().sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time))}):[]}catch(e){return[]}}
function store(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}} function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}


var KEY='suitehub_radar_intel_v1';
function analyse(){return{layers:['RainViewer precipitation','BOM radar links','Satellite (NASA GIBS)'],playback:'Use WeatherOps radar playback controls',next:'17.3.3.0'}}
function bodyHtml(){var a=analyse();return '<p><span class="ra-chip">Most-used tool</span> Radar intelligence for Henry: layers, playback and honest timestamps.</p><div class="ra-stats"><span>Layers<br><strong>'+a.layers.length+'</strong></span><span>Centre<br><strong>Buninyong</strong></span></div><h4>Layers</h4><ul>'+a.layers.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul><p>Check frame timestamps before trusting a cell; radar shows where rain was, not a promise.</p> <button data-close>Close</button>'}
window.__wire_ra=function(panel){};
function summaryLine(){return "Radar layers, playback, honest timestamps."}
var panel=null;
function openPanel(){if(app==='vr')return false;if(!panel){panel=document.createElement('section');panel.className='ra-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',"Radar");document.body.appendChild(panel)}
 panel.innerHTML='<h3>Radar</h3><div>'+bodyHtml()+'</div>';panel.hidden=false;var c=panel.querySelector('[data-close]');if(c)c.onclick=function(){panel.hidden=true};if(window.__wire_ra)window.__wire_ra(panel,openPanel);return true}
function init(){if(app==='vr'||!document.body)return;var pill=document.createElement('button');pill.type='button';pill.className='ra-pill';pill.textContent="\ud83c\udf42 Seasonal";pill.setAttribute('aria-label',"Radar");pill.onclick=openPanel;document.body.appendChild(pill);
 if(app==='launcher'||app==='ornops'||app==='weatherops'){var card=document.createElement('section');card.className='ra-card';card.innerHTML='<h3>Radar</h3><p>'+esc(summaryLine())+'</p><button type="button" style="min-height:44px">Open</button>';card.querySelector('button').onclick=openPanel;(document.querySelector('main')||document.body).appendChild(card)}}
window.SuiteRadarIntel={version:VERSION,openPanel:openPanel,analyse:analyse,records:records};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
