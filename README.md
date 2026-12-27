# OrnOps × WeatherOps Tester Lab v17.0.0.25 — PWA 2.0 & Nest Observations Logged

Private engineering candidate · 28 December 2026. Based on v17.0.0.24 (original preserved untouched). Roadmap Phase 1 Progressive Web App 2.0 step: the suite launcher is now installable (root `manifest.webmanifest`, root service worker with versioned cache `suite-tester-v17.0.0.25`, reload offer when a new shell is staged, sub-apps never intercepted); OrnOps and WeatherOps manifests gained `lang`/`dir`, categories, `display_override`, app shortcuts (OrnOps observations/overview, WeatherOps radar/forecast/severe) and consistent `id`/`start_url`/`scope`; WeatherOps gained generated 192/512 PNG install icons (any + maskable) alongside its SVG. Service-worker install is now tolerant of missing optional binaries (PNG icons, `assets/dusk.webp` — e.g. on text-only deploys) while still failing if the app shell itself cannot cache, so a broken deploy cannot replace a working worker; offline navigations and deep links fall back to the cached shell; shell assets are runtime-filled and matched ignoring stale version queries; versioned caches and old-cache cleanup retained. Shared `assets/pwa2.js` captures the install prompt on launcher/WeatherOps/Horizon XR/OrnOps (OrnOps' existing install handling unchanged), exposes `window.SuitePWA`, and requests persistent storage after an accepted install. Screenshots were not added (no fabricated captures). Nest observations logged into the OrnOps notebook at Henry's request via an idempotent seed (`obs-20261228-0816-dusk-in-nest`, `obs-20261228-0849-dusk-egg-rolling`, `obs-20261228-0852-dusk-looked-hot`): Dusk in the nest from 08:16 AEDT, egg-rolling about 08:49, looked hot about 08:52 on 28 Dec 2026, incubation day 8, marked as Henry's genuine records; existing data is never overwritten and re-running adds no duplicates. Version markers aligned to v17.0.0.25. Physical S23 Ultra / Quest 3S testing still pending; live weather data unverified in sandbox. Earlier README notes below are historical.

# OrnOps × WeatherOps Tester Lab v17.0.0.24 — Navigation 2.0

Private engineering candidate · 28 December 2026. Based on v17.0.0.23 (original preserved untouched). Roadmap Phase 1 Navigation 2.0 step, delivered as an additive guarded layer (`assets/nav2.js` + `assets/nav2.css`, wired into launcher, OrnOps, WeatherOps and Horizon XR, and added to both service-worker cache lists): WeatherOps sidebar sections are now expandable/collapsible categories with persisted state (localStorage `suitehub_nav2_wo_cats_v1`), keyboard-operable buttons with `aria-expanded`, and auto-reopen when navigating into a collapsed category; the launcher gains a Navigation 2.0 drawer (menu button, left-edge swipe on phones using the same 32px edge zone and gesture tuning as the existing app drawers so chip bars/horizontal scrollers are untouched, scrim tap, swipe-left and Esc to close, focus moved in on open and returned on close); Esc now closes the existing OrnOps/WeatherOps drawers and returns focus to their triggers; OrnOps sidebar group summaries expose `aria-expanded` in sync with their existing expandable groups; desktop sidebars get clearer active-page markers and visible keyboard focus rings; Horizon XR gets quiet nav focus polish only, with no panels over the scene. Reduced-motion and the suite eco setting disable the new transitions. Existing drawers, gestures, routes, buttons and mouse/aura effects are unchanged. Nest observation logged at Henry's request: Dusk in the nest from 08:16 AEDT on 28 Dec 2026 and seen egg-rolling at about 08:49 AEDT, incubation day 8 (recorded in What's New and here; no notebook/observation data was modified). Version markers aligned to v17.0.0.24. Physical S23 Ultra / Quest 3S testing still pending; live weather data unverified in sandbox. Earlier README notes below are historical.

# OrnOps × WeatherOps Tester Lab v17.0.0.23 — Deep Bug Hunt & Interface Repair

Private engineering candidate · 28 December 2026. Based on v17.0.0.22 (original preserved untouched). Roadmap Phase 1 interface-repair step plus a whole-hub deep bug check: static syntax/reference/duplicate-ID/localStorage checks, and headless-Chrome runtime testing of all four entry pages (launcher, OrnOps, WeatherOps, Horizon XR) at 1280px, 412px, 360px and 320px, with ~890 controls clicked across routes, modals, settings and toggles at phone and desktop widths. No page errors, console errors, horizontal overflow or blank panels found; external weather API failures in the test sandbox are not app errors. Fix: the three featured nest clips (Kestrel feeding Dusk, evening meet-up, Dusk constructing nest) reference ./media/*.mp4 files that are not in the bundle, so they now show a clear "attach your local copy" note instead of a broken player when the file is absent (unchanged when the file is present). Version markers aligned to v17.0.0.23. No features added, no observation data changed. Physical S23 Ultra / Quest 3S testing still pending; live weather data unverified in sandbox. Earlier README notes below are historical.

# OrnOps × WeatherOps Tester Lab v17.0.0.22 — Engineering Audit

Private engineering candidate · 28 December 2026. Based on the supplied v17.0.0.21 tester ZIP (original preserved untouched). Phase 1 of the master roadmap: all four entry pages (launcher, OrnOps, WeatherOps, Horizon XR) boot-tested in headless Chrome at 1280px, 412px, 360px and 320px — no startup/page errors, no horizontal overflow, no blank renders; wide chip/pill rows are intentional horizontal scrollers. Fixes: missing favicon on launcher and Horizon XR (was 404), version markers aligned to v17.0.0.22 across release.json, manifests, service workers and UI. No features added, no observation data changed. External weather API failures in the test sandbox are not app errors. Physical S23 Ultra / Quest 3S testing still pending. Earlier README notes below are historical.

# OrnOps × WeatherOps Tester Lab v17.0.0.22 — Reliability & Field Evidence

Private engineering candidate · 28 December 2026. Based on the supplied v17.0.0.18 tester ZIP. Original archive preserved. Fixes include four-part PWA release validation, matching tester marker identity, scoped offline dependencies, accurate model retrieval timestamps, unknown data handling, real-only forecast charts, safer hatch corrections, and tighter mobile tester controls with XR preview pause.

215 automated syntax and mocked/source checks passed, in addition to archive/media invariants. See `qa/v170019/RELEASE_ASSURANCE.md` for detailed changes, tests, limitations and manual device acceptance. No physical device or live-host verification. No deployment or public publication.

Before updating, export the notebook and tester logs. Upload this entire extracted folder only to the existing access-controlled HTTPS origin; do not clear browser storage. The previous ZIP remains your rollback copy. All earlier README notes below are historical.

# OrnOps × WeatherOps v16.0.9 — Immersive atmosphere

Private candidate · Based on the supplied v16.0.8 archive (SHA-256 65c761e2bbcdbfecd6ec1495c2e12945cadd3aede4866209ac03d372478b2979).

First visual upgrade of the existing WebXR room: new procedural terrain, woodland edge, atmospheric floor rings, floating spatial particles, three particle density levels, desktop preview mouse parallax, and particle toggle. The ordinary launcher and both dashboards have a restored, lightweight floating-dot overlay that responds to mouse movement and respects reduced-motion and tab visibility. OrnOps and WeatherOps settings have particle density controls. XR camera remains headset-tracked and stationary; no forced locomotion. Existing regional model panel, notebook summary, scene controls and controller/optional hand input retained. Conceptual terrain and rings are not a geographic map or live radar. Separate fully dedicated immersive rooms, volumetric cloud raymarching and spatial atmospheric audio are still pending.

All 212 automated checks passed (203 inherited regression and mocked XR checks, 9 source-level immersion checks). No physical Quest 3S or actual browser visual/graphics performance validation. Existing original archive, notebook keys, updater and prior release files retained. No hosting deployed. Deploy privately at existing same HTTPS origin; then the installed apps can receive this release via the updater.

Earlier release notes follow.

# OrnOps × WeatherOps v16.0.8 — Horizon XR (Quest 3S)
Private release candidate · 27 December 2026.

This release adds a dedicated, opt-in immersive WebXR operations centre. Enter from Horizon XR in the suite launcher or either app menu. On a compatible headset browser over HTTPS, choose Enter immersive VR. Explore weather, local notebook totals, command and cloud lab stations by pointing and selecting with supported XR input. Hand tracking is requested as an optional capability; it must be tested on the physical device. Switch among clear night, clouds and rain, or pause scenery. Full apps still operate normally outside the immersive session. The 3D scenes are conceptual, not real radar or volumetric scientific observations. Open-Meteo regional data is fetched separately and identified; the local notebook panel does not write records or expose exact nest location. No cross-device notebook sync or private camera access has been added.

Install by uploading the entire extracted package to the existing access-controlled HTTPS host, maintaining the same origin and existing access rules. A ChatGPT ZIP save is not a hosting deployment. Keep an exported notebook backup; do not clear browser data. Browser/physical headset testing remains pending. See qa/v1608/RELEASE_ASSURANCE.md for checks and limitations. Historical releases follow.

# OrnOps × WeatherOps v16.0.7 — Update assurance

Private release candidate · 27 December 2026.

A user recording showed installed OrnOps v16.0.5 on reopening, but it did not establish the actual hosted release. The old update helper was cached under an unversioned URL, and ordinary settings changes or removed edit forms could keep the automatic updater deferred. This revision adds a version-matched helper URL and service worker cache route, network-revalidated navigation, and explicit same-origin release markers for both apps. It distinguishes installed vs hosted version, shows the last check, reports the worker state and offers Check now / Apply ready update controls from OrnOps Settings and WeatherOps diagnostics. It does not auto-reload with a connected edited field, active editor, open modal, failed save, or another same-app tab; removed draft elements are cleared, and sidebar visibility no longer blocks updates. The hosted version marker is a statement from the static host and does not prove every asset was deployed correctly.

## Required one-time hosting action
Upload the full extracted v16.0.7 folder to the same existing, access-controlled HTTPS origin and path used by the installed app. Updating a ZIP in ChatGPT does not upload it to hosting. Close all old app tabs and reopen online; an older installed worker may need a manual refresh on the first transition. Do not uninstall or clear browser data; export your existing observations before upgrading. Every future release still needs to be uploaded to that same private host.

Open the App updates panel and tap Check now. If installed/hosted match, the app is on the hosted release. If hosted is newer, wait for the worker or apply after saving. If the host is older or the marker unavailable, verify the uploaded package and path. The updater checks while open; it cannot guarantee background updating when closed.

197 automated checks passed, including 15 new update assurance checks. Live host version was not independently verified, and actual Android browser/PWA lifecycle tests remain pending. No public deployment, no change to hosting and no private data publication. Prior notes below are historical.

# OrnOps × WeatherOps v16.0.6 — Haptic feedback repair

Private release candidate · 27 December 2026.

The original haptic system missed ordinary OrnOps navigation, used early pointerdown vibration on WeatherOps, and included a separate 8 ms sound-coupled pulse that could replace longer pulses. Both apps and the suite launcher now use the same trusted completed-click engine, with direct menu, swipe, control and slider feedback, deduplication, separate audio and a shared enable/profile setting. Re-enabling after the Off profile selects Dynamic. Normal feedback respects app settings, reduced motion, quiet mute, visibility and browser activation. Duration profiles remain selectable, and the default single tap is 45 ms. Existing stored preferences are retained; a legacy WeatherOps opt-out is migrated when no shared choice exists.

Open Settings → Haptics & Tactile Profiles (OrnOps) or Haptic Nudge / Haptic Variation (WeatherOps). Tap Test vibration to request a single 100 ms pulse, even if normal feedback is off. Diagnostics say whether the browser accepted or rejected the request and whether normal feedback is inhibited. The web API cannot confirm the physical motor. If there is no sensation, verify your phone's vibration settings, browser support and Do Not Disturb/Silent behavior according to your preference. Do not override system or accessibility settings just to force feedback.

182 automated checks passed, including 22 isolated haptic tests. No physical vibration or actual Android browser acceptance has been performed. This must be installed through the existing private hosting to enable the new code; v16.0.5's updater remains present. No hosted installation changed, no publication.

Earlier release notes follow as historical documentation.

# OrnOps × WeatherOps v16.0.5 — Automatic app updates & WeatherOps swipe

Private release candidate · 27 December 2026.

Both installed web apps now check their same-origin service worker on launch and return online, on focus or visible resume, and every five minutes while open. The update downloads a complete fresh, scoped offline shell. The new worker is asked to activate automatically after a safe idle period (15 seconds) if there is only one same-app tab. The app reloads once safe, with draft/modal/failed-save guards and an explicit saved-work confirmation option. Existing notebook storage stays on the same origin. If an update is waiting on other tabs, close those tabs and return to the app. No unattended background polling or remote publication is implemented. The included optional Netlify _headers file requests revalidation for app shells and worker scripts; hosting still needs actual private access control.

WeatherOps now supports the same left-edge-to-right swipe and swipe-left close as OrnOps. Both retain their menu buttons and desktop layout. Start slightly inside the edge if Android intercepts the system back gesture. Gesture animation occurs after a completed swipe.

Installation: upload the full v16.0.5 extracted package to the existing private HTTPS origin and identical path, then launch the installed PWA. The previous version may require one manual Reload or closing all existing app windows to activate this first release. Future releases require publishing the full build to that same authorized private origin and changing the service worker revision. The installed PWA then receives them automatically while open or on return. No app reinstallation or clearing site data is needed in the normal upgrade path. Export a backup before upgrading. Browser/OS controls background suspension; there is no update promise while closed.

160 automated checks: 29 static, 37 runtime, 12 drawer, 9 clean header, 18 OrnOps swipe, 17 sidebar, 20 updater, 18 WeatherOps swipe. Tests are isolated; actual Android/desktop browser rendering, live PWA upgrade and Netlify caching have not been verified. No hosted changes or public deployment.

Earlier notes below are preserved as historical documentation.

# OrnOps × WeatherOps v16.0.4 — Sidebar organisation

Private release candidate · 27 December 2026.

OrnOps now shows four always-visible primary links: Overview, Observations, Live hatch cam and Timeline. All other tools are organised under six collapsible sections: Nest & breeding, Records & archive, Research & reports, Weather & habitat, Media & simulation, Settings & data. The original 47 visible route destinations remain accessible without duplicates, with shorter navigation labels only. No original page titles were changed. Search uses the original workspace search, and WeatherOps and Suite home remain in a compact footer. The active tool's group expands automatically; group choices persist in a separate local preference key. No notebook data is changed. Touch targets remain at least 44 CSS px on mobile; existing swipe drawer and desktop sidebar remain.

Current checks: 29 static, 37 isolated runtime, 12 drawer, 9 clean header, 18 swipe, 17 sidebar (122 total). No actual phone or laptop browser rendering was completed. Prior Chromium executable unavailable. No external live feed verification or hosted deployment. Keep previous ZIP and back up existing data before updating.

Earlier release notes follow as historical documentation.

# OrnOps × WeatherOps v16.0.3 — Touch navigation

Private release candidate · 27 December 2026.

On narrow touch viewports (up to 900 CSS px), start a single-finger rightward swipe within the leftmost 32 CSS px of OrnOps and travel at least 68 CSS px. The existing sidebar slides out. Swipe left on the open drawer or backdrop to close. Menu, More, close, backdrop and Escape remain available. Vertical scrolling, pinch zoom, non-edge gestures, open native dialogs and form controls are excluded. The motion preference is preserved. Native Android back gestures may intercept the very edge; begin slightly inside the display.

Laptop/desktop at widths over 900 CSS px retains the existing permanently visible sidebar; touch gesture does not activate. No new desktop layout redesign or functionality changes. Narrow laptop windows use responsive navigation, and mouse/keyboard remain available.

Current checks: 29 static, 37 isolated runtime, 12 drawer, 9 clean-header, 18 swipe (105 total). Test results are source and mocked interaction checks; physical device, real browser gesture handling and PWA acceptance remain pending. No public deployment was performed. Existing field records and storage keys were retained. Keep previous ZIP and back up browser data.

Earlier release notes follow as historical documentation.

# OrnOps × WeatherOps v16.0.2 — Clean mobile header

Private candidate · 27 December 2026.

The large Horizon strip has been removed from the OrnOps and WeatherOps dashboard HTML. The standalone suite home and research features remain available from the original sidebar and launcher. OrnOps now presents its brand at left, search and a compact icon-only Menu at right, and a separate full-width nest selector. The Menu continues to use the directly bound v16.0.1 drawer behavior; More remains available. Header controls can wrap, and the main content is constrained to viewport width. No pinch-zoom restrictions were added.

Current QA: 29 static, 37 isolated runtime, 12 drawer, 9 clean-header source checks (87 total). Device rendering remains unverified because Chromium was unavailable. No hosted installation was changed. Keep your backup and upgrade the complete private package, preserving browser data.

Earlier release notes below are retained as historical documentation.

# OrnOps × WeatherOps v16.0.1 — Mobile drawer repair

Private candidate, 27 December 2026.

OrnOps now has a dedicated ☰ Menu in the top-left on viewports up to 900 CSS pixels. Both Menu and More open the drawer directly, with backdrop, explicit close, and Escape support. Sidebar layers above normal dashboard controls, with a width of up to 320 CSS pixels. Desktop navigation stays visible. The cache revision is updated; do not clear site data.

78 current checks passed: 29 static, 37 isolated runtime, 12 isolated drawer. Actual Android rendering remains unverified: Chromium is missing in this environment. The reason for the users observed failure could not be reproduced on a physical device. No public or hosted deployment was made. See qa/v1601/ for current tests. Earlier reports below remain historical.

# OrnOps × WeatherOps v16.0.0 — Mobile & Research

Private engineering candidate · 27 December 2026 (Australia/Melbourne).

## Galaxy S23 Ultra repair
WeatherOps' aviation panel previously joined the main flex shell as a separate column, shrinking the dashboard. Now it is contained within the main dashboard (full width). Phone grids use one column, top tools wrap, comfort/wind/Heat Watch content stacks, aviation metrics fit, and table scrolling stays inside cards. OrnOps uses wrapping header tools, narrower grid fallbacks, scrollable tables and bottom navigation space. The original desktop design remains in place except for the corrected aviation panel placement.

## New research pages
From Horizon → Research or the OrnOps navigation: Individual Bird Intelligence and Breeding & Brood Intelligence. These are local evidence views; they do not infer an individual's identity, brood success or continuous nest attendance.

## Open or update
1. Keep your previous ZIP and export a backup of any browser-stored journal/WeatherOps records.
2. Extract this ZIP as a complete folder. Do not mix old and new HTML, assets or service workers.
3. For a private local test, run `python -m http.server 8765 --bind 127.0.0.1` from that folder, then open `http://127.0.0.1:8765/` on the same computer.
4. To update your established **private, access-controlled** installation, replace the full build at the same origin and path. Keep storage intact. Close old tabs and reload after the existing service worker has activated. Do not clear site data.
5. Verify WeatherOps Operations Centre and OrnOps Nest Watch in portrait and landscape on your phone, including menus, Heat Watch, tables and both new research pages.

No public deployment, no new private record uploads, and no change to the original embedded archive. This folder contains private data; the app's local passcode is a convenience lock, not actual access control. Do not publish it publicly.

## QA and known limitations
See `qa/v16/RELEASE_ASSURANCE.md` and accompanying output files. 151 automated checks passed (including 14 local HTTP asset checks). Browser launch could not proceed because Chromium is missing. Actual device appearance and real PWA installation remain pending. Weather services were not live-tested. Atmospheric research expansion remains deferred.
