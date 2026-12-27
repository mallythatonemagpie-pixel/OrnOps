'use strict';
// v17.0.0.24: cache only known packaged dependencies for this release.
const SCOPE = new URL(self.registration.scope);
// Only explicitly packaged dependencies are cached; never cache API or arbitrary private paths.
const CACHE_BASE = "ornops-tester-v17.0.0.24";
const CACHE = CACHE_BASE + ':' + SCOPE.pathname;
const ASSETS = ["index.html", "update-client.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "legacy-v10.html", "../assets/env-intel.js?v=17.0.0.24", "../assets/heat-advisory.js?v=17.0.0.24", "../assets/high-refresh.js?v=17.0.0.24", "../assets/horizon.css?v=17.0.0.24", "../assets/nav2.css?v=17.0.0.24", "../assets/nav2.js?v=17.0.0.24", "../assets/dusk.webp", "../assets/motion.js?v=17.0.0.24", "../assets/pair-profiles.js?v=17.0.0.24", "../assets/research-analytics.js?v=17.0.0.24", "../assets/sfx.js?v=17.0.0.24", "../assets/tester-env.js?v=17.0.0.24", "../assets/whats-new.js?v=17.0.0.24", "update-client.js?v=17.0.0.24"].map(name => new URL(name, SCOPE).href);
const INDEX = new URL('index.html', SCOPE).href;
const SHELL = new Set(ASSETS);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(url=>new Request(url,{cache:"reload"})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key !== CACHE && (
      (key.startsWith("ornops-tester-v") || key.startsWith("ornops-shell-v") ) &&
      (key.endsWith(':' + SCOPE.pathname) || !key.includes(':'))
    )
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting(); // legacy manual updater
  if (event.data?.type === 'AUTO_ACTIVATE1605') {
    event.waitUntil((async()=>{
      const sender=event.source;
      if(!sender?.id)return;
      const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
      const scoped=clients.filter(client=>{try{const u=new URL(client.url);return u.origin===SCOPE.origin&&u.pathname.startsWith(SCOPE.pathname);}catch{return false;}});
      if(scoped.length!==1||scoped[0].id!==sender.id){sender.postMessage({type:'AUTO_UPDATE_BLOCKED1605'});return;}
      sender.postMessage({type:'AUTO_UPDATE_ACCEPTED1605'});
      await self.skipWaiting();
    })());
  }
});
const unavailable = () => new Response('Offline — requested resource is not cached.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.cache === 'no-store' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== SCOPE.origin) return;
  // Exact matching includes the query version; scoped clients can use shared packaged assets.
  const key = url.href === SCOPE.href ? INDEX : url.href;
  if (!SHELL.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = () => cache.match(key);
    if (req.mode !== 'navigate') return (await cached()) || fetch(req).catch(unavailable);
    try {
      const response = await fetch(req,{cache:"reload"});
      return response;
    } catch (_) { return (await cached()) || unavailable(); }
  })());
});
