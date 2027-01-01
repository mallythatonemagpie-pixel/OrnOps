
(function(){'use strict';if(window.SuiteHatchWatch)return;var VERSION='17.2.3.0',app=/\/vr(\/|$)/.test(location.pathname)?'vr':(/\/ornops/.test(location.pathname)?'ornops':(/\/weatherops/.test(location.pathname)?'weatherops':(/\/roadmap/.test(location.pathname)?'roadmap':'launcher')));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var nb=JSON.parse(localStorage.getItem('ornops-v11-notebook')||'null');return nb&&Array.isArray(nb.records)?nb.records.filter(function(r){return r&&!r.tester}).slice().sort(function(a,b){return String(a.date+a.time).localeCompare(String(b.date+b.time))}):[]}catch(e){return[]}}
function mins(r){var m=/(\d\d):(\d\d)/.exec(r.time||'');return m?Date.parse(r.date+'T'+m[1]+':'+m[2]+':00+11:00')/60000:null}

var KEY='suitehub_hatch_watch_v1';
function notes(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&Array.isArray(v.notes)?v.notes:[]}catch(e){return[]}}
function analyse(recs){recs=recs||records();var ev=recs.filter(function(r){return/hatch|pip|crack|beak|shell|chick/i.test((r.title||'')+' '+(r.note||''))});
 return{evidence:ev,total:recs.length,chickConfirmedOut:false,window:'1–3 Jan 2027 (estimate)',
  eggs:[{n:1,laid:'18 Dec 2026',status:'Unknown assignment'},{n:2,laid:'19 Dec 2026 (apparent)',status:'Unknown assignment'},{n:3,laid:'20 Dec 2026',status:'Unknown assignment'}],
  note:'Estimate only, not a guarantee. Which numbered egg showed beak/crack is unknown.'}}
function summaryLine(){var a=analyse();return 'Hatch window '+a.window+' · '+a.evidence.length+' evidence records · chick not confirmed out.'}
function bodyHtml(){var a=analyse(),ns=notes();
 var tl=a.evidence.length?a.evidence.map(function(r){return '<li><time>'+esc(r.date+' '+(r.time||''))+'</time> '+esc(r.title||'Evidence')+'</li>'}).join(''):'<li>No hatch evidence logged yet.</li>';
 var eggs=a.eggs.map(function(e){return '<span><strong>Egg '+e.n+'</strong><br>Laid '+esc(e.laid)+'<br><small>'+esc(e.status)+'; chick not confirmed out</small></span>'}).join('');
 return '<p><span class="hw-chip">Estimate only</span> Estimated hatch window <strong>'+a.window+'</strong> from laying 18/19/20 Dec + incubation from 20 Dec. Generalised per clutch for future clutches.</p>'+
 '<div class="hw-stats">'+eggs+'</div><h4>Hatch evidence timeline</h4><ul class="hw-list">'+tl+'</ul>'+
 '<p>Known anchors: 08:30 hatching first seen → ~09:06 beak → ~09:12 crack line (1 Jan). Pipping, shell split, chick out and shell removal each need Henry’s own record before they are shown as fact.</p>'+
 (ns.length?'<h4>Henry’s hatch notes</h4><ul class="hw-list">'+ns.slice(-8).reverse().map(function(n){return '<li>'+esc(n.text)+'</li>'}).join('')+'</ul>':'')+
 '<label>Add hatch evidence note<input type="text" data-note maxlength="280" placeholder="What Henry saw, with time"></label>'+
 '<button type="button" data-add>Add note</button> <button type="button" data-close>Close</button>'}

var panel=null,pill=null;
function openPanel(){if(app==='vr')return false;if(!panel){panel=document.createElement('section');panel.className='hw-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Hatch Watch');document.body.appendChild(panel)}
 panel.innerHTML='<h3>Hatch Watch</h3><div>'+bodyHtml()+'</div>';panel.hidden=false;
 var c=panel.querySelector('[data-close]');if(c)c.onclick=function(){panel.hidden=true};
 var a=panel.querySelector('[data-add]');if(a)a.onclick=addNote;return true}
function addNote(){var i=panel.querySelector('[data-note]');if(!i||!i.value.trim())return;var ns=notes();ns.push({at:new Date().toISOString(),text:i.value.trim().slice(0,280)});try{localStorage.setItem(KEY,JSON.stringify({notes:ns.slice(-100)}))}catch(e){}openPanel()}
function init(){if(app==='vr'||!document.body)return;pill=document.createElement('button');pill.type='button';pill.className='hw-pill';pill.textContent='🐣 Hatch';pill.setAttribute('aria-label','Hatch Watch');pill.onclick=openPanel;document.body.appendChild(pill);
 if(app==='launcher'||app==='ornops'){var card=document.createElement('section');card.className='hw-card';card.innerHTML='<h3>Hatch Watch</h3><p>'+esc(summaryLine())+'</p><button type="button" style="min-height:44px">Open</button>';card.querySelector('button').onclick=openPanel;(document.querySelector('main')||document.body).appendChild(card)}}
window.SuiteHatchWatch={version:VERSION,openPanel:openPanel,analyse:analyse,records:records};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
