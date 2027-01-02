(function(){'use strict';if(window.SuiteRegionalIntel)return;var VERSION='17.3.7.0',app=/\/vr(\/|$)/.test(location.pathname)?'vr':(/\/ornops/.test(location.pathname)?'ornops':(/\/weatherops/.test(location.pathname)?'weatherops':(/\/roadmap/.test(location.pathname)?'roadmap':'launcher')));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester}).slice().sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time))}):[]}catch(e){return[]}}
function store(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}} function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}


var KEY='suitehub_regional_intel_v1';
function analyse(){return{places:['Buninyong','Ballarat','Mount Clear','Sebastopol','Delacombe','Wendouree','Lake Wendouree','Mount Buninyong'],centre:[-37.651,143.884],next:'17.3.7.0 Radar Intelligence'}}
function bodyHtml(){var a=analyse();return '<p><span class="re-chip">Central Victoria first</span> Ballarat and Buninyong as a region, Henry, not a pin.</p><div class="re-stats"><span>Home<br><strong>Buninyong</strong></span><span>City<br><strong>Ballarat</strong></span><span>Places<br><strong>'+a.places.length+'</strong></span></div><h4>Regional places</h4><ul>'+a.places.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul><p>Elevation, frost hollows and ranges shape local weather; observations beat generic forecasts.</p> <button data-close>Close</button>'}
window.__wire_re=function(panel){};
function summaryLine(){return "Ballarat/Buninyong regional intelligence."}
var panel=null;
function openPanel(){if(app==='vr')return false;if(!panel){panel=document.createElement('section');panel.className='re-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',"Region");document.body.appendChild(panel)}
 panel.innerHTML='<h3>Region</h3><div>'+bodyHtml()+'</div>';panel.hidden=false;var c=panel.querySelector('[data-close]');if(c)c.onclick=function(){panel.hidden=true};if(window.__wire_re)window.__wire_re(panel,openPanel);return true}
function init(){if(app==='vr'||!document.body)return;var pill=document.createElement('button');pill.type='button';pill.className='re-pill';pill.textContent="\ud83c\udf42 Seasonal";pill.setAttribute('aria-label',"Region");pill.onclick=openPanel;document.body.appendChild(pill);
 if(app==='launcher'||app==='ornops'||app==='weatherops'){var card=document.createElement('section');card.className='re-card';card.innerHTML='<h3>Region</h3><p>'+esc(summaryLine())+'</p><button type="button" style="min-height:44px">Open</button>';card.querySelector('button').onclick=openPanel;(document.querySelector('main')||document.body).appendChild(card)}}
window.SuiteRegionalIntel={version:VERSION,openPanel:openPanel,analyse:analyse,records:records};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
