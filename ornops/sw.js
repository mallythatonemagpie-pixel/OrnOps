'use strict';
// v17.0.0.30: Tester Lab 2.0 (Performance / Data assurance / Tactile / PWA 2.0 shell retained) — cache only known packaged dependencies for this release.
// Install tolerates missing optional binaries (PNG icons / dusk.webp may be
// absent on text-only deploys); the app shell itself must cache or install fails.
const SCOPE = new URL(self.registration.scope);
const CACHE_BASE = "ornops-tester-v17.0.0.30";
const CACHE = CACHE_BASE + ':' + SCOPE.pathname;
const ASSETS = ["index.html", "update-client.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "legacy-v10.html", "../assets/env-intel.js?v=17.0.0.30", "../assets/heat-advisory.js?v=17.0.0.30", "../assets/high-refresh.js?v=17.0.0.30", "../assets/horizon.css?v=17.0.0.30", "../assets/nav2.css?v=17.0.0.30", "../assets/nav2.js?v=17.0.0.30", "../assets/pwa2.js?v=17.0.0.30", "../assets/tactile.css?v=17.0.0.30", "../assets/tactile.js?v=17.0.0.30", "../assets/tester-lab.css?v=17.0.0.30", "../assets/tester-lab.js?v=17.0.0.30", "../assets/perf.js?v=17.0.0.30", "../assets/data-assurance.js?v=17.0.0.30", "../assets/dusk.webp", "../assets/motion.js?v=17.0.0.30", "../assets/pair-profiles.js?v=17.0.0.30", "../assets/research-analytics.js?v=17.0.0.30", "../assets/sfx.js?v=17.0.0.30", "../assets/tester-env.js?v=17.0.0.30", "../assets/whats-new.js?v=17.0.0.30", "update-client.js?v=17.0.0.30"].map(name => new URL(name, SCOPE).href);
const INDEX = new URL('index.html', SCOPE).href;
const INDEX_PATH = new URL('index.html', SCOPE).pathname;
const SHELL = new Set(ASSETS);
const SHELL_PATHS = new Set(ASSETS.map(url => new URL(url).pathname));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const results = await Promise.allSettled(ASSETS.map(url => cache.add(new Request(url, {cache: 'reload'}))));
    const indexResult = results[ASSETS.indexOf(INDEX)];
    if (indexResult && indexResult.status === 'rejected') throw indexResult.reason;
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key !== CACHE && (
      (key.startsWith("ornops-tester-v") || key.startsWith("ornops-shell-v")) &&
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
  const key = url.href === SCOPE.href ? INDEX : url.href;
  if (req.mode === 'navigate') {
    if (!url.pathname.startsWith(SCOPE.pathname)) return;
    // Network-first for fresh builds; offline (or deep-link) falls back to the cached shell.
    event.respondWith((async () => {
      try { return await fetch(req, {cache: 'reload'}); }
      catch (_) {
        const cache = await caches.open(CACHE);
        return (await cache.match(INDEX)) || unavailable();
      }
    })());
    return;
  }
  if (!SHELL.has(key) && !SHELL_PATHS.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = (await cache.match(key)) || (await cache.match(key, {ignoreSearch: true}));
    if (cached) return cached;
    try {
      const response = await fetch(req);
      if (response && response.ok) cache.put(key, response.clone()).catch(() => {});
      return response;
    } catch (_) { return unavailable(); }
  })());
});
