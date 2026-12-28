/* OrnOps x WeatherOps v17.0.0.30 — PWA 2.0 install + launcher offline shell (additive, guarded) */
(function(){
'use strict';
var deferred=null;
function standalone(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}}
function refresh(){
  var ready=!!deferred&&!standalone();
  try{
    document.querySelectorAll('[data-install-status]').forEach(function(el){
      if(standalone())el.textContent='App installed.';
      else if(ready)el.textContent='Ready to install.';
    });
    document.querySelectorAll('[data-install-button],[data-suite-install]').forEach(function(el){el.disabled=!ready;});
  }catch(e){}
}
window.addEventListener('beforeinstallprompt',function(e){
  e.preventDefault();deferred=e;refresh();
  try{document.dispatchEvent(new CustomEvent('suitepwa:installable'));}catch(err){}
});
window.addEventListener('appinstalled',function(){deferred=null;refresh();});
function install(){
  if(!deferred)return Promise.resolve(false);
  var prompt=deferred;deferred=null;refresh();
  try{
    prompt.prompt();
    return Promise.resolve(prompt.userChoice).then(function(choice){
      if(choice&&choice.outcome==='accepted'&&navigator.storage&&navigator.storage.persist){
        navigator.storage.persist().catch(function(){});
      }
      return !!(choice&&choice.outcome==='accepted');
    }).catch(function(){return false;});
  }catch(e){return Promise.resolve(false);}
}
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-suite-install]'):null;
  if(t){e.preventDefault();install();}
});
window.SuitePWA={canInstall:function(){return !!deferred;},install:install,isStandalone:standalone,
  requestPersistence:function(){try{return navigator.storage&&navigator.storage.persist?navigator.storage.persist():Promise.resolve(false);}catch(e){return Promise.resolve(false);}}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh);else refresh();

/* Launcher only: register the suite-root service worker (meta opt-in) and offer
   a reload when a new shell is staged, mirroring the app update banner. */
try{
  var meta=document.querySelector('meta[name="suite-pwa-root"]');
  var secure=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1';
  if(meta&&secure&&'serviceWorker' in navigator){
    var hadController=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(function(reg){
      function offer(worker){
        if(!worker||!hadController||document.getElementById('suitePwaUpdate'))return;
        var bar=document.createElement('div');bar.id='suitePwaUpdate';bar.setAttribute('role','status');
        bar.style.cssText='position:fixed;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:calc(76px + env(safe-area-inset-bottom));z-index:4900;max-width:540px;margin:0 auto;display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px;border-radius:12px;border:1px solid #547a73;background:#122a29;color:#edf8f4;box-shadow:0 8px 24px #0006;font:14px system-ui;';
        var text=document.createElement('span');text.style.cssText='flex:1 1 180px;min-width:0;';
        text.textContent='Suite update ready. Reload to use the newest build.';
        var button=document.createElement('button');button.type='button';button.textContent='Reload now';
        button.style.cssText='min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid #6fd1b8;background:#214a43;color:#fff;cursor:pointer;';
        button.onclick=function(){
          var reloaded=false;
          navigator.serviceWorker.addEventListener('controllerchange',function(){if(!reloaded){reloaded=true;location.reload();}});
          worker.postMessage({type:'SKIP_WAITING'});
          setTimeout(function(){if(!reloaded){reloaded=true;location.reload();}},3000);
        };
        bar.append(text,button);document.body.append(bar);
      }
      if(reg.waiting)offer(reg.waiting);
      reg.addEventListener('updatefound',function(){
        var worker=reg.installing;if(!worker)return;
        worker.addEventListener('statechange',function(){if(worker.state==='installed')offer(worker);});
      });
    }).catch(function(){});
  }
}catch(e){}
})();
