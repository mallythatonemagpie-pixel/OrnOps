(function(){'use strict';if(window.SuiteWeatherCommand)return;var VERSION='17.3.7.0',app=/\/vr(\/|$)/.test(location.pathname)?'vr':(/\/ornops/.test(location.pathname)?'ornops':(/\/weatherops/.test(location.pathname)?'weatherops':(/\/roadmap/.test(location.pathname)?'roadmap':'launcher')));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester}).slice().sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time))}):[]}catch(e){return[]}}
function store(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}} function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}


var KEY='suitehub_weather_command_v1';
function cachedWx(){try{var w=JSON.parse(localStorage.getItem('wo_last_wx_v1516')||'null');return w}catch(e){return null}}
function analyse(){var w=cachedWx();return{hasWx:!!w,wx:w,centre:'Buninyong / Ballarat',sources:['Open-Meteo','RainViewer','BOM links','NASA GIBS'],next:'17.3.7.0 Regional Intelligence'}}
function bodyHtml(){var a=analyse();var w=a.wx;var cur=w?esc(JSON.stringify(w).slice(0,300)):'No cached weather yet — open WeatherOps radar/forecast first, then this fills in. Nothing is invented here.';
 return '<p><span class="we-chip">Phase 4 opens</span> One command screen for Buninyong/Ballarat, Henry.</p><div class="we-stats"><span>Centre<br><strong>Buninyong</strong></span><span>Region<br><strong>Ballarat</strong></span><span>Sources<br><strong>4 linked</strong></span></div><h4>Cached conditions</h4><p>'+cur+'</p><h4>Source health</h4><ul><li>Open-Meteo forecast</li><li>RainViewer radar</li><li>BOM warnings (link)</li><li>NASA GIBS satellite</li></ul><p>Warnings always check BOM directly.</p> <button data-close>Close</button>'}
window.__wire_we=function(panel){};
function summaryLine(){return "Unified weather command: conditions, forecast, warnings, source health."}
var panel=null;
function openPanel(){if(app==='vr')return false;if(!panel){panel=document.createElement('section');panel.className='we-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',"Command");document.body.appendChild(panel)}
 panel.innerHTML='<h3>Command</h3><div>'+bodyHtml()+'</div>';panel.hidden=false;var c=panel.querySelector('[data-close]');if(c)c.onclick=function(){panel.hidden=true};if(window.__wire_we)window.__wire_we(panel,openPanel);return true}
function init(){if(app==='vr'||!document.body)return;var pill=document.createElement('button');pill.type='button';pill.className='we-pill';pill.textContent="\ud83c\udf42 Seasonal";pill.setAttribute('aria-label',"Command");pill.onclick=openPanel;document.body.appendChild(pill);
 if(app==='launcher'||app==='ornops'||app==='weatherops'){var card=document.createElement('section');card.className='we-card';card.innerHTML='<h3>Command</h3><p>'+esc(summaryLine())+'</p><button type="button" style="min-height:44px">Open</button>';card.querySelector('button').onclick=openPanel;(document.querySelector('main')||document.body).appendChild(card)}}
window.SuiteWeatherCommand={version:VERSION,openPanel:openPanel,analyse:analyse,records:records};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
