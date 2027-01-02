'use strict';
// v17.3.8.0: Command palette (Ctrl/Cmd+K + Search button, fuzzy search over real routes/tools + cross-app links, favourites/recents first, hatch shortcut pinned, keyboard/ARIA focus trap; adaptive dashboards retained (card grids adapt columns/spans to available space, comfortable/compact density auto by width with persisted manual toggle, priority hatch/nest/weather cards full-width on narrow phones; dynamic sidebars + iPhone install retained; Project Aurora identity + estimated hatch countdown retained; shared design system + estimated hatch countdown; Tester Lab 2.0 / Performance / Data assurance / Tactile / PWA 2.0 shell retained; launcher shell also caches aurora.css/js and hatch-countdown.js)) — cache only known packaged dependencies for this release.
// Install tolerates missing optional binaries (PNG icons / dusk.webp may be
// absent on text-only deploys); the app shell itself must cache or install fails.
const SCOPE = new URL(self.registration.scope);
const CACHE_BASE = "suite-tester-v17.3.8.0";
const CACHE = CACHE_BASE + ':' + SCOPE.pathname;
const ASSETS = ["index.html", "manifest.webmanifest", "release.json", "ornops/icon.svg", "weatherops/icon.svg", "assets/horizon.css?v=17.3.8.0", "assets/dusk.webp", "ornops/icon-192.png", "assets/nav2.css?v=17.3.8.0", "assets/nav2.js?v=17.3.8.0", "assets/pwa2.js?v=17.3.8.0", "assets/tactile.css?v=17.3.8.0", "assets/tactile.js?v=17.3.8.0", "assets/tester-lab.css?v=17.3.8.0", "assets/tester-lab.js?v=17.3.8.0", "assets/perf.js?v=17.3.8.0", "assets/data-assurance.js?v=17.3.8.0", "assets/whats-new.js?v=17.3.8.0", "assets/motion.js?v=17.3.8.0", "assets/sfx.js?v=17.3.8.0", "assets/high-refresh.js?v=17.3.8.0", "assets/heat-advisory.js?v=17.3.8.0", "assets/tester-env.js?v=17.3.8.0", "assets/aurora.css?v=17.3.8.0", "assets/aurora.js?v=17.3.8.0", "assets/hatch-countdown.js?v=17.3.8.0", "assets/dynamic-nav.css?v=17.3.8.0", "assets/dynamic-nav.js?v=17.3.8.0", "assets/ios-install.css?v=17.3.8.0", "assets/ios-install.js?v=17.3.8.0", "assets/adaptive-dash.css?v=17.3.8.0", "assets/adaptive-dash.js?v=17.3.8.0", "assets/command-palette.css?v=17.3.8.0", "assets/command-palette.js?v=17.3.8.0", "assets/iphone12.css?v=17.3.8.0", "assets/floating-toolbar.css?v=17.3.8.0", "assets/floating-toolbar.js?v=17.3.8.0", "assets/dynamic-widgets.css?v=17.3.8.0", "assets/dynamic-widgets.js?v=17.3.8.0", "assets/img-guard.js?v=17.3.8.0", "assets/live-predictions.css?v=17.3.8.0", "assets/live-predictions.js?v=17.3.8.0", "assets/next-hatch-predictor.css?v=17.3.8.0", "assets/next-hatch-predictor.js?v=17.3.8.0", "assets/battery-swap.css?v=17.3.8.0", "assets/battery-swap.js?v=17.3.8.0", "assets/atmospheric-effects.css?v=17.3.8.0", "assets/atmospheric-effects.js?v=17.3.8.0", "assets/display-modes.css?v=17.3.8.0", "assets/display-modes.js?v=17.3.8.0", "assets/focus-mode.css?v=17.3.8.0", "assets/focus-mode.js?v=17.3.8.0", "assets/individual-intelligence.css?v=17.3.8.0", "assets/individual-intelligence.js?v=17.3.8.0", "assets/nest-watch.css?v=17.3.8.0", "assets/nest-watch.js?v=17.3.8.0", "assets/interface-assurance.css?v=17.3.8.0", "assets/interface-assurance.js?v=17.3.8.0", "assets/fluid-interactions.css?v=17.3.8.0", "assets/fluid-interactions.js?v=17.3.8.0", "assets/hatch-watch.css?v=17.3.8.0", "assets/hatch-watch.js?v=17.3.8.0", "assets/pair-profiles-ultra.css?v=17.3.8.0", "assets/pair-profiles-ultra.js?v=17.3.8.0", "assets/pair-feed-ultra.css?v=17.3.8.0", "assets/pair-feed-ultra.js?v=17.3.8.0", "assets/egg-studio-ultra.css?v=17.3.8.0", "assets/egg-studio-ultra.js?v=17.3.8.0", "assets/behaviour-laboratory.css?v=17.3.8.0", "assets/behaviour-laboratory.js?v=17.3.8.0", "assets/feeding-analytics.css?v=17.3.8.0", "assets/feeding-analytics.js?v=17.3.8.0", "assets/brood-intelligence.css?v=17.3.8.0", "assets/brood-intelligence.js?v=17.3.8.0", "assets/incubation-intelligence.css?v=17.3.8.0", "assets/incubation-intelligence.js?v=17.3.8.0", "assets/seasonal-intelligence.css?v=17.3.8.0", "assets/wildlife-assurance.css?v=17.3.8.0", "assets/radar-intel.css?v=17.3.8.0", "assets/satellite-intel.css?v=17.3.8.0", "assets/soundings-intel.css?v=17.3.8.0", "assets/nwp-intel.css?v=17.3.8.0", "assets/regional-intel.css?v=17.3.8.0", "assets/weather-command.css?v=17.3.8.0", "assets/seasonal-intelligence.js?v=17.3.8.0", "assets/wildlife-assurance.js?v=17.3.8.0", "assets/radar-intel.js?v=17.3.8.0", "assets/satellite-intel.js?v=17.3.8.0", "assets/soundings-intel.js?v=17.3.8.0", "assets/wind-intel.css?v=17.3.8.0", "assets/wind-intel.js?v=17.3.8.0", "assets/severe-lab.css?v=17.3.8.0", "assets/severe-lab.js?v=17.3.8.0", "assets/nwp-intel.js?v=17.3.8.0", "assets/regional-intel.js?v=17.3.8.0", "assets/weather-command.js?v=17.3.8.0", "assets/acoustic-intelligence.css?v=17.3.8.0", "assets/acoustic-intelligence.js?v=17.3.8.0", "ornops/apple-touch-icon.png", "roadmap/index.html", "assets/roadmap-interactive.css?v=17.3.8.0", "assets/roadmap-interactive.js?v=17.3.8.0", "assets/roadmap-data.js?v=17.3.8.0", "assets/env-monitor.css?v=17.3.8.0", "assets/env-monitor.js?v=17.3.8.0"].map(name => new URL(name, SCOPE).href);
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
      (key.startsWith("suite-tester-v")) &&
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
    // Root shell + roadmap page; never intercept the sub-apps (own workers).
    var ROADMAP_PATH = new URL('roadmap/index.html', SCOPE).pathname;
    var ROADMAP_DIR = new URL('roadmap/', SCOPE).pathname;
    if (url.pathname === ROADMAP_PATH || url.pathname === ROADMAP_DIR) {
      event.respondWith((async () => {
        try { return await fetch(req, {cache: 'reload'}); }
        catch (_) {
          const cache = await caches.open(CACHE);
          return (await cache.match(new URL('roadmap/index.html', SCOPE).href)) || unavailable();
        }
      })());
      return;
    }
    if (url.pathname !== SCOPE.pathname && url.pathname !== INDEX_PATH) return;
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
