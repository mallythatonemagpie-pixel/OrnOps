/* Suite v17.0.0.24 — same-origin PWA update controller. No telemetry, no remote version provider. */
(function(root){
'use strict';
function registerSuiteAutoUpdate1605(options={}){
 const win=options.win||root,doc=win.document,nav=win.navigator,sw=nav.serviceWorker;
 const protocol=win.location.protocol,host=win.location.hostname;
 if(!sw||!(protocol==='https:'||host==='localhost'||host==='127.0.0.1')){
  options.status?.('Automatic updates unavailable in this preview.');return null;
 }
 const now=()=>Date.now(),CHECK=300000,IDLE=15000,RETRY=30000;
 const panels=new Set(),edits=new Set();
 let hostVersion=null,checkTime=null,statusText="Checking update service…",markerStatus="Not checked";
 let reg=null,hadController=!!sw.controller,changed=false,dirty=false,lastActivity=now(),lastCheck=-Infinity,lastAttempt=-Infinity,checking=false,reloading=false,manual=false,blocked=false,bar=null;
 const visible=()=>doc.visibilityState!=='hidden';
 const online=()=>nav.onLine!==false;
 const activeEditor=()=>!!doc.activeElement?.matches?.('input:not([type="button"]):not([type="checkbox"]):not([type="radio"]),textarea,select,[contenteditable="true"]');
 const openModal=()=>Array.from(doc.querySelectorAll('dialog[open],[aria-modal="true"]')).some(e=>!e.hidden&&e.getClientRects().length>0);
 function hasDraft(){for(const el of edits){if(el.isConnected===false)edits.delete(el);}return dirty||edits.size>0;}
 function hardSafe(){try{return (!options.safe||options.safe())&&!openModal()&&!activeEditor();}catch{return false}}
 function safe(){return visible()&&online()&&hardSafe()&&!hasDraft()&&(manual||now()-lastActivity>=IDLE);}
 function showStatus(message){statusText=message;options.status?.(message);renderPanels();}
 function renderPanels(){
  for(const panel of panels){
   if(panel.isConnected===false){panels.delete(panel);continue;}
   const field=(name,value)=>{const e=panel.querySelector('[data-upd="'+name+'"]');if(e)e.textContent=value;};
   field('installed',options.version||'Unknown');
   field('hosted',hostVersion?'v'+hostVersion:markerStatus);
   field('checked',checkTime?new Date(checkTime).toLocaleTimeString():'Not yet checked');
   field('state',statusText);
  }
 }
 function mount(panel){
  if(!panel)return;
  if(!panel.querySelector('[data-upd="installed"]')){
   panel.innerHTML='<h3>App updates</h3><div style="display:grid;gap:7px;margin:10px 0;"><div>Installed: <strong data-upd="installed">—</strong></div><div>Hosted release: <strong data-upd="hosted">—</strong></div><div>Last checked: <strong data-upd="checked">—</strong></div><div role="status" data-upd="state" style="overflow-wrap:anywhere;">—</div></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" data-upd-check style="min-height:44px;">Check now</button><button type="button" data-upd-apply style="min-height:44px;">Apply ready update</button></div><p style="font-size:.85rem;opacity:.8;margin-top:10px;">New builds must be uploaded to the same private host first. Save any edits before applying.</p>';
   panel.querySelector('[data-upd-check]').onclick=()=>check(true);
   panel.querySelector('[data-upd-apply]').onclick=()=>{if(!changed&&!reg?.waiting){showStatus('No staged update. Checking the host…');check(true);return;}apply();};
  }
  panels.add(panel);renderPanels();
 }
 async function checkMarker(){
  if(!options.version||!options.app||typeof win.fetch!=='function')return;
  let timer=null;
  try{
   const controller=typeof win.AbortController==='function'?new win.AbortController():null;
   if(controller)timer=win.setTimeout(()=>controller.abort(),6000);
   const response=await win.fetch('./release.json?check='+now(),{cache:'no-store',credentials:'same-origin',redirect:'error',...(controller?{signal:controller.signal}:{})});
   if(!response.ok)throw Error('not available');
   const data=await response.json();
   if(data.app!==options.app||!/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(data.version))throw Error('invalid release marker');
   hostVersion=data.version;markerStatus='Verified';
  }catch{hostVersion=null;markerStatus='Unavailable (old or incomplete hosted build, or offline)';}
  finally{if(timer!==null)win.clearTimeout(timer);}
  renderPanels();
 }
 function comparison(){
  if(!hostVersion||!options.version)return 'Hosted version could not be verified.';
  const local=options.version.replace(/^v/,'');
  if(local===hostVersion)return 'Installed release matches the hosted version.';
  const a=local.split('.').map(Number),b=hostVersion.split('.').map(Number);
  const delta=Array.from({length:Math.max(a.length,b.length)},(_,i)=>(b[i]||0)-(a[i]||0)).find(n=>n!==0)||0;
  if(delta===0)return 'Installed release matches the hosted version.';
  return delta>0?'Newer release on host; waiting for worker installation.':'Host is older than this installed app.';
 }
 function setBanner(message){
  showStatus(message);
  if(!doc.body)return;
  if(!bar){
   bar=doc.createElement('div');bar.id='suiteUpdate1605';bar.setAttribute('role','status');
   bar.style.cssText='position:fixed;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:calc(76px + env(safe-area-inset-bottom));z-index:4900;max-width:540px;margin:0 auto;display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px;border-radius:12px;border:1px solid #547a73;background:#122a29;color:#edf8f4;box-shadow:0 8px 24px #0006;font:14px system-ui;';
   const text=doc.createElement('span');text.style.cssText='flex:1 1 180px;min-width:0;overflow-wrap:anywhere';text.dataset.updateMessage='1';
   const button=doc.createElement('button');button.type='button';button.textContent='Apply after saving';button.style.cssText='min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid #6fd1b8;background:#214a43;color:#fff;cursor:pointer;';button.onclick=apply;
   bar.append(text,button);doc.body.append(bar);
  }
  bar.querySelector('[data-update-message]').textContent=message;
 }
 function ready(){setBanner(blocked?'Update ready. Close other tabs of this app, then it will install.':'Update ready. Waiting for a safe moment.');attempt();}
 function apply(){
  if(!hardSafe()){setBanner('Save or export your work and close editing dialogs before updating.');return;}
  if(hasDraft()&&!win.confirm('Confirm that you have saved all edits before updating. Unsaved entries may be lost.'))return;
  dirty=false;edits.clear();manual=true;lastAttempt=-Infinity;attempt();
 }
 function attempt(){
  if(reloading||!safe())return;
  if(changed){reloading=true;win.location.reload();return;}
  if(!reg?.waiting||!sw.controller||now()-lastAttempt<RETRY)return;
  lastAttempt=now();reg.waiting.postMessage({type:'AUTO_ACTIVATE1605'});
 }
 async function check(force=false){
  if(!reg||!visible()||!online()||checking)return;
  if(reg.waiting&&sw.controller)ready();
  if(!force&&now()-lastCheck<CHECK){attempt();return;}
  checking=true;lastCheck=now();checkTime=lastCheck;showStatus('Checking hosted release and service worker…');
  const marker=checkMarker();
  try{await reg.update();await marker;if(reg.waiting&&sw.controller)ready();else if(changed)setBanner('Update installed. Reloading when safe.');else showStatus(comparison());}
  catch{await marker;showStatus('Worker check unavailable; '+comparison());}
  finally{checking=false;}
 }
 function observe(worker){if(!worker)return;worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&sw.controller)ready();else if(worker.state==='redundant')showStatus('Worker installation failed or was replaced. Check the complete uploaded build.');else if(worker.state==='installing')showStatus('Downloading the update…');});}
 sw.addEventListener('controllerchange',()=>{
  if(!hadController){hadController=!!sw.controller;return;}
  if(!sw.controller)return;
  changed=true;setBanner('Update installed. Reloading when safe.');attempt();
 });
 sw.addEventListener('message',e=>{
  if(e.data?.type==='AUTO_UPDATE_BLOCKED1605'){blocked=true;setBanner('Update ready. Close other tabs of this app, then it will install.');}
  if(e.data?.type==='AUTO_UPDATE_ACCEPTED1605'){blocked=false;setBanner('Installing update…');}
 });
 const touch=()=>{lastActivity=now();manual=false;};
 for(const event of ['pointerdown','keydown','scroll'])doc.addEventListener(event,touch,{passive:true,capture:true});
 for(const event of ['input','change'])doc.addEventListener(event,e=>{
  touch();const t=e.target;if(e.isTrusted===false||!t?.matches)return;
  // Search, sliders and immediately applied settings are not permanent draft blockers.
  // Legacy mocks/clients without a version retain the earlier conservative flag.
  if(!options.version&&t.matches('input,textarea,select,[contenteditable="true"]')){dirty=true;return;}
  if(t.matches('textarea,[contenteditable="true"],input[type="text"],input:not([type]),input[type="file"],input[type="email"],input[type="number"],input[type="url"],input[type="date"],input[type="time"]')&&!t.matches('[type="search"],#searchInput,#query12'))edits.add(t);
 },true);
 doc.addEventListener('visibilitychange',()=>{if(visible())check(true);});
 win.addEventListener('pageshow',()=>check(true));win.addEventListener('focus',()=>check(false));win.addEventListener('online',()=>check(true));
 const timer=win.setInterval(()=>{if(visible()){attempt();check(false);}},15000);
 sw.register('./sw.js',{updateViaCache:'none'}).then(r=>{
  reg=r;options.registration?.(r);showStatus(r.active?'Automatic updates enabled':'Installing offline app');
  r.addEventListener('updatefound',()=>observe(r.installing));observe(r.installing);
  if(r.waiting&&sw.controller)ready();check(true);
 }).catch(()=>{win.clearInterval(timer);showStatus('Offline app setup unavailable.');});
 return {check,attempt,apply,mount};
}
root.registerSuiteAutoUpdate1605=registerSuiteAutoUpdate1605;
})(typeof window!=='undefined'?window:globalThis);
