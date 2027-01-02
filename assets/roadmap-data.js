/* OrnOps x WeatherOps v17.2.8.0 — Interactive roadmap DATA (single source).
   Generated faithfully from HUGE-ROADMAP-2027.md (88 releases, Phases 2-12).
   TO UPDATE PER RELEASE: edit this file only — add the shipped release to
   `completed`, adjust `declaredVersion`; done/current/next status is derived
   live in roadmap-interactive.js from the suite version (release.json),
   so the timeline auto-advances as versions ship. Every version is
   four-part x.y.z.w, sequential, no jumping. */
window.SuiteRoadmapData = {
 "declaredVersion": "17.3.4.0",
 "sourceDoc": "HUGE-ROADMAP-2027.md",
 "updated": "1 January 2027",
 "phases": [
  {
   "n": 2,
   "title": "Project Aurora",
   "range": "17.1.4.0 → 17.1.9.0",
   "track": "Interface",
   "intro": "Project Aurora is the next-generation interface: one design system across launcher, OrnOps, WeatherOps and Horizon XR. Done so far: 17.1.0.0 Aurora design system + estimated hatch countdown, 17.1.1.0 dynamic sidebars + iPhone install, 17.1.2.0 adaptive dashboards, 17.1.3.0 command palette, patches 17.1.3.1–17.1.3.8 (hatch logging, iPhone 12 support, iPhone haptics, Live Predictions, floating-toolbar fix, interactive roadmap, roadmap animations & tapping), 17.1.4.0 Dynamic widgets, 17.1.4.1 Battery Swap Plan, 17.1.5.0 Atmospheric effects, 17.1.5.1 Battery Swap Studio, 17.1.5.2 Blink Outdoor 2K+ exact-match Studio + sound effects, 17.1.5.3 Step back from the nest, 17.1.6.0 Display modes, patch 17.1.6.1 Next Hatch Predictor, 17.1.7.0 Fluid interactions, 17.1.8.0 Focus mode, and 17.1.9.0 Interface assurance closes Phase 2. Phase 3 is open: 17.2.0.0 Individual Intelligence 3.0.0.0 and 17.2.1.0 Nest Watch 2.0.0.0 shipped; Nest Watch is the current release."
  },
  {
   "n": 3,
   "title": "OrnOps Wildlife Intelligence",
   "range": "17.2.0.0 → 17.2.9.0",
   "track": "Wildlife",
   "intro": "OrnOps grows from field journal into a wildlife research instrument — still centred on Dusk, Kestrel and their offspring, still distinguishing confirmed observations, estimates, uncertain identities and missing information at every step. Timing note: this phase naturally overlaps the nestling/fledging period and the possible second brood, so releases are ordered to serve the live nest first."
  },
  {
   "n": 4,
   "title": "WeatherOps Atmospheric Intelligence",
   "range": "17.3.0.0 → 17.3.9.0",
   "track": "Weather",
   "intro": "WeatherOps becomes a full atmospheric intelligence workspace for Buninyong, Ballarat and Central Victoria — radar, satellite, models, soundings and severe-weather education, with source status and timestamps on everything. It remains a research and educational platform; official warnings come from authoritative sources."
  },
  {
   "n": 5,
   "title": "Atmospheric Simulation Laboratory",
   "range": "17.4.0.0 → 17.4.9.0",
   "track": "Simulation",
   "intro": "Henry's cloud laboratory grows into a full simulation suite: procedural clouds, convection, microphysics and volumetric atmosphere. Every simulation is clearly identified as conceptual — a model to learn from, never a live observation. This phase also serves Henry's Atmosphere Studio exploration (volumetric rendering, procedural terrain, no quizzes)."
  },
  {
   "n": 6,
   "title": "Horizon XR",
   "range": "17.5.0.0 → 17.5.9.0",
   "track": "Horizon XR",
   "intro": "The immersive revolution, done quietly: observatories Henry can sit in, with comfort controls, seated operation, reduced effects, a clear exit and no forced camera movement as permanent rules. Avoid intrusive navigation panels over the scene."
  },
  {
   "n": 7,
   "title": "Research Analytics and Data Science",
   "range": "17.6.0.0 → 17.6.7.0",
   "track": "Analytics",
   "intro": "Henry's records become research: diel patterns, environmental correlations, statistics with uncertainty, reports and scientific exports. Correlations are never presented as proof that weather caused a behaviour."
  },
  {
   "n": 8,
   "title": "Cross-device Ecosystem",
   "range": "17.7.0.0 → 17.7.7.0",
   "track": "Devices",
   "intro": "Phones, laptop and Quest as one ecosystem: adaptive layouts, offline intelligence, owner-initiated transfer, and carefully investigated optional private sync."
  },
  {
   "n": 9,
   "title": "Advanced Environmental Integration",
   "range": "17.8.0.0 → 17.8.6.0",
   "track": "Environment",
   "intro": "Habitat, shade, microclimate, sky and camera — the nest's environment measured and recorded, with privacy and authorisation at every step."
  },
  {
   "n": 10,
   "title": "17.9.0.0 Final Engineering Programme",
   "range": "17.9.0.0 → 17.9.6.0",
   "track": "Engineering",
   "intro": "Before v18, the platform earns it: architecture, privacy, storage, runtime, graphics and migration assurance, ending in a release candidate with critical regressions resolved."
  },
  {
   "n": 11,
   "title": "Project Atmosphere: Evolution",
   "range": "18.0.0.0 → 18.5.0.0",
   "track": "Evolution",
   "intro": "By this stage OrnOps, WeatherOps, Horizon XR and the research tools feel like different workspaces within one coherent platform. v18 is where the seams disappear — carefully, without losing a single record or habit Henry relies on."
  },
  {
   "n": 12,
   "title": "Beyond Evolution: Genesis → Infinity",
   "range": "19.0.0.0 → 20.0.0.0",
   "track": "Infinity",
   "intro": "The long horizon. These are directions, not promises — each begins only when Henry says so, and the platform is already complete and loved without them."
  }
 ],
 "releases": [
  {
   "v": "17.1.4.0",
   "title": "Dynamic widgets",
   "phase": 2,
   "track": "Interface",
   "goal": "Henry arranges his own dashboards: reorder, resize and customise cards in OrnOps, WeatherOps and the launcher, with layouts saved per device class.",
   "features": [
    "Drag-to-reorder cards (pointer + keyboard accessible alternative: move up/down buttons), resize between compact/standard/wide spans on the adaptive grid from 17.1.2.0.",
    "Widget catalogue: hatch/chick status, Live Predictions summary, nest weather strip, radar thumbnail, today's observations, feeding rhythm, sky summary, quick-log, season timeline.",
    "Per-device layouts (phone layout ≠ laptop layout), persisted locally, reset-to-default, export/import layout JSON.",
    "Pinned priority rule: hatch/chick card can be pinned so it never drops below the fold on phones during hatch/fledge windows.",
    "Edit mode clearly separated from viewing mode — no accidental drags while scrolling on iPhone."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Reorder/resize persists across reload and offline restart; keyboard-only rearrangement completes without a pointer; layout survives a version update (migration test).",
    "Drag interactions do not fight page scroll on 390×844 touch emulation; reduced-motion disables drag animations."
   ],
   "risks": "Drag-and-drop is the classic mobile bug farm. Ship behind a Tester Lab toggle first, default on only after Henry uses it on his phone."
  },
  {
   "v": "17.1.5.0",
   "title": "Atmospheric effects",
   "phase": 2,
   "track": "Interface",
   "goal": "Restore and unify the atmosphere Henry loves — floating dots, cursor aura, ambient glow — as one configurable effects engine shared identically by every app.",
   "features": [
    "Floating atmospheric particles (the restored dots) with density, drift and colour controls; weather-reactive mode (rain streaks when it's raining in Buninyong, heat shimmer on hot days) clearly labelled as decoration, not data.",
    "Cursor aura duplicated unchanged across apps (existing rule), touch equivalent: soft glow following touch on phones, off by default on touch if Henry prefers.",
    "Per-effect toggles + master effects switch + eco mode caps (particle counts, frame rate) building on 17.0.0.28 performance work.",
    "Effects pause when tab hidden, when battery saver is on, and under reduced-motion."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Particle counts measured at 390×844 and 1280; eco mode drops idle particles to zero; hidden-tab animation frames ≈ 0.",
    "Aura script/style byte-identical in OrnOps and WeatherOps (diff check in tests)."
   ],
   "risks": "Effects must never obscure data or steal taps (pointer-events none, z-index discipline) and never cost battery in the background."
  },
  {
   "v": "17.1.6.0",
   "title": "Display modes",
   "phase": 2,
   "track": "Interface",
   "goal": "Four first-class themes — Midnight, Aurora, Daylight and OLED — applied consistently across every workspace, with scheduling and per-app overrides.",
   "features": [
    "Theme tokens extended from the Aurora design system; charts, radar overlays and XR sky colours follow the theme.",
    "Auto mode: follow system light/dark, or solar schedule (daylight by day, Midnight after sunset in Buninyong — computed locally, labelled).",
    "OLED true-black mode for night nest checks without lighting up the deck; red-light night mode option to protect night vision during evening observations.",
    "Contrast audit per theme (WCAG AA for text), colour-blind-safe chart palettes."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Every route screenshot-checked in all four themes at phone and desktop widths; no unreadable text, no invisible controls.",
    "Theme persists, syncs across apps via shared settings, and applies before first paint (no flash)."
   ],
   "risks": "Radar/satellite imagery must stay truthful in every theme — no colour-shifting data layers."
  },
  {
   "v": "17.1.7.0",
   "title": "Fluid interactions",
   "phase": 2,
   "track": "Interface",
   "goal": "Motion that feels expensive and stays honest: smooth transitions, refresh-rate-aware animation, and gestures that match the phone in Henry's hand.",
   "features": [
    "Page/route transitions, drawer physics (swipe-out menus with velocity-aware snap), card entrance choreography — all reduced-motion aware.",
    "120 Hz-aware animation timing on S23 Ultra and iPhone Pro-class displays; frame budget monitoring in Tester Lab diagnostics.",
    "Pull-to-refresh data gesture in WeatherOps; swipe-between-days in the observation calendar; long-press quick actions on observation rows.",
    "Haptic choreography: distinct tick patterns on Android, single-tick equivalents on iPhone, tied to the tactile settings."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Frame-time sampling during drawer/palette/dashboard animations; no long-task jank over budget on emulated mid-tier CPU.",
    "Every gesture has a non-gesture equivalent (button/keyboard) for accessibility."
   ],
   "risks": "Motion sickness and distraction: everything can be turned down or off; Focus mode (next release) depends on that."
  },
  {
   "v": "17.1.8.0",
   "title": "Focus mode",
   "phase": 2,
   "track": "Interface",
   "goal": "A minimal-distraction observation and research workspace: one thing on screen, everything else quiet — built for hatch nights and deep weather study.",
   "features": [
    "Focus layouts: Nest Focus (live status, predictions, quick-log, today's timeline), Sky Focus (radar, satellite, sounding), Study Focus (notes + reference).",
    "Effects, badges and non-essential panels suppressed; floating toolbar collapses to a single button.",
    "Session timer + observation session notes (start/stop watch sessions that timestamp genuine observations — sessions are containers, never invented data).",
    "Do-not-disturb styling: OLED/red-light friendly, haptics softened."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Focus mode enter/exit preserves scroll, route and unsaved note text; quick-log still stamps exact Melbourne time.",
    "Keyboard shortcut and palette command to toggle focus; Esc always exits."
   ],
   "risks": "Focus mode must never hide a genuine alert state (e.g. severe weather warning banner stays visible, calmly)."
  },
  {
   "v": "17.1.9.0",
   "title": "Interface assurance",
   "phase": 2,
   "track": "Interface",
   "goal": "Close Phase 2 with proof: mobile, desktop, touch and accessibility regression across the whole Aurora interface.",
   "features": [
    "Full click-through regression (target: exceed the 1,742-action 17.0.0.30 run) at 412 and 1280, plus 390×844 interaction suite.",
    "Accessibility audit: focus order, ARIA roles/labels, contrast per theme, touch target sizes, screen-reader route announcements.",
    "Visual regression snapshots of key screens per theme/device width, stored with the release.",
    "Phase 2 acceptance report: what shipped, what slipped, honest device limits, and the Phase 3 entry checklist."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Zero critical accessibility violations on audited routes; all floating controls pass bounding-box overlap assertions at 320–1280 widths."
   ],
   "risks": "Assurance releases find bugs — budget patch releases 17.1.9.1 onward for fixes before Phase 3 begins. No jumping ahead to hide a bug."
  },
  {
   "v": "17.2.0.0",
   "title": "Individual Intelligence 3.0.0.0",
   "phase": 3,
   "track": "Wildlife",
   "goal": "Expanded, beautiful profiles for Dusk and Kestrel — and, as they become distinguishable, each chick — built only from genuine records.",
   "features": [
    "Profile pages: identity, sex, distinguishing features Henry has actually observed, nest attendance history, feeding observations, behaviour records, media archive, environmental context.",
    "Illustrative species photos clearly captioned as illustrative — never presented as photos of Dusk or Kestrel themselves; Henry's own photos labelled with date/time.",
    "Relationship map: pair bond, parent–chick links, territory notes; uncertain identities shown as uncertain.",
    "Profile timelines auto-built from the observation register (no hand-typed duplicates to drift out of sync)."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Every fact on a profile traces to a register record or is labelled reference/illustrative; profile renders correctly with zero records for a new individual."
   ],
   "risks": "Anthropomorphism creep: personality labels only where Henry's observations support them, phrased as observations."
  },
  {
   "v": "17.2.1.0",
   "title": "Nest Watch 2.0.0.0",
   "phase": 3,
   "track": "Wildlife",
   "goal": "A redesigned nest overview: the whole Nest #1 story on one screen, live status first.",
   "features": [
    "Nest overview 2.0.0.0: current stage banner (incubation/hatching/nestling/fledging/second-brood watch), Live Predictions, today's timeline, attendance summary, weather strip, quick-log.",
    "Observation summaries: today / this week / season counts with coverage honesty (\"no observations logged\" ≠ \"nothing happened\").",
    "Nest condition log: fern growth, shade notes, camera battery changes, deck disturbance notes — Henry's records only.",
    "Multi-nest readiness: data model supports Nest #2 without redesigning, even if it never exists."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Overview state machine tested across mocked stages (laying → post-fledge → second brood); counts reconcile exactly with register queries."
   ],
   "risks": "Overview must stay fast on phone: it is the screen Henry opens most."
  },
  {
   "v": "17.2.2.0",
   "title": "Incubation Intelligence",
   "phase": 3,
   "track": "Wildlife",
   "goal": "Attendance science: who was on the nest, for how long, and how sure are we?",
   "features": [
    "Attendance sessions from logged on/off events; session duration stats; recess length distribution; changeover patterns between Dusk and Kestrel.",
    "Uncertain intervals rendered as uncertain (hatched/grey spans), never interpolated into fake precision.",
    "Egg-rolling log and turning frequency; night attendance summary.",
    "Retrospective view for the completed 20 Dec–1 Jan incubation using the genuine record, gaps and all."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Session maths unit-tested incl. open sessions, overlapping reports and unknown-time events; charts show gaps as gaps."
   ],
   "risks": "Small samples: statistics labelled with n= counts so one long recess doesn't become a \"pattern\"."
  },
  {
   "v": "17.2.3.0",
   "title": "Hatch Watch",
   "phase": 3,
   "track": "Wildlife",
   "goal": "The permanent hatch instrument: countdown estimates, evidence log and hatch timeline for this and every future clutch.",
   "features": [
    "Estimated hatch countdown generalised per clutch (laying dates + incubation start → window), estimate labelling everywhere.",
    "Hatch evidence log: pipping, crack lines, beak sightings, shell split, chick out, shell removal — each with Henry's time and photo if provided.",
    "Hatch timeline visualisation (08:30 first seen → 09:06 beak → 09:12 crack → …) generated from records.",
    "Per-egg hatch status (Egg 1/2/3 cards mature from Live Predictions into record-backed cards; unknown assignments stay unknown)."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Countdown boundaries mocked (before/in/after window); evidence entries seed idempotently; timeline order stable with unknown-time events."
   ],
   "risks": "Emotional moments, exact data: the UI celebrates, the register stays precise."
  },
  {
   "v": "17.2.4.0",
   "title": "Brood Intelligence",
   "phase": 3,
   "track": "Wildlife",
   "goal": "Individual chick records and development milestones from hatch to fledging and beyond.",
   "features": [
    "Chick cards: hatch order/time, names when Henry chooses them, milestone checklist (observed vs typical-reference clearly split).",
    "Growth and development chart by age; sibling comparison without ranking language.",
    "Firsts log integrated (first cheep/feed/eyes-open/pin-feather/wing-flap/fledge) with exact times.",
    "Fledgling ground-stage guide: what normal looks like, when to just watch."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Milestone logic mocked across chick ages 0–20 days; chick identity merge/split tools preserve record history."
   ],
   "risks": "Chicks look identical early on — the app must support \"a chick\" observations without forcing false attribution."
  },
  {
   "v": "17.2.5.0",
   "title": "Feeding Analytics",
   "phase": 3,
   "track": "Wildlife",
   "goal": "What the parents bring, how often, and how it changes as chicks grow.",
   "features": [
    "Feeding visit log (quick-log first-class), adult identification (Dusk/Kestrel/uncertain), food type tally (Kestrel menu).",
    "Visits-per-hour by time of day and chick age; inter-visit interval distribution.",
    "Weather overlay option: feeding rate vs temperature/rain from cached WeatherOps data, correlation-not-causation labelling.",
    "Faecal sac removal and nest hygiene events as recordable behaviours."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Analytics reconcile with raw visit records; uncertain-adult visits excluded from per-adult stats but counted in totals, labelled."
   ],
   "risks": "Quick-log speed is everything during a feeding frenzy: two taps maximum, exact timestamp automatic."
  },
  {
   "v": "17.2.6.0",
   "title": "Behaviour Laboratory",
   "phase": 3,
   "track": "Wildlife",
   "goal": "A behaviour tagging system and daily activity pattern explorer for the whole family.",
   "features": [
    "Ethogram: curated blackbird behaviour list (brooding, egg-rolling, alarm call, song, foraging, bathing, preening, territorial chase…) with plain-English definitions.",
    "Tag observations with behaviours; daily activity pattern charts (diel curves) from genuine tags only.",
    "Behaviour sequences: what tends to follow what (e.g. Kestrel arrival → Dusk recess), with sample sizes shown.",
    "Custom behaviours Henry can add without breaking the standard list."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Tagging round-trips through backup/export; diel chart bins reconcile with tagged records; empty-state honesty."
   ],
   "risks": "Tagging burden: optional, fast, never required to save an observation."
  },
  {
   "v": "17.2.7.0",
   "title": "Acoustic Intelligence",
   "phase": 3,
   "track": "Wildlife",
   "goal": "Local bird-call recordings and spectrogram visualisation — Henry's recordings, analysed on-device.",
   "features": [
    "Record/import audio clips attached to observations; spectrogram rendering (Web Audio + canvas) with time/frequency axes labelled.",
    "Call-type tagging (alarm, contact, song, chick begging) by Henry's ear; reference examples labelled as reference.",
    "Dawn chorus log: first song time by date across the season, from Henry's records.",
    "Privacy: audio stays on device; no cloud upload, no automatic species ID claims."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Spectrogram renders for test tones at known frequencies; large audio files don't block the UI; storage usage reported."
   ],
   "risks": "Microphone permissions and file sizes on iPhone; graceful denial handling."
  },
  {
   "v": "17.2.8.0",
   "title": "Seasonal Intelligence",
   "phase": 3,
   "track": "Wildlife",
   "goal": "Breeding-season comparisons and the long historical record.",
   "features": [
    "Season pages: 2026–27 baseline vs future seasons — laying dates, clutch size, hatch success, fledge count, timeline overlays.",
    "Year-on-year phenology chart (first egg, hatch, fledge) as seasons accumulate.",
    "Second-brood tracking within a season; inter-brood interval.",
    "Historical record browser: every genuine observation, searchable, with provenance."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Season maths mocked across two synthetic seasons (tester-flagged) without touching genuine data; baseline season numbers match the register exactly."
   ],
   "risks": "One season is an anecdote: comparison UI must say so until real multi-season data exists."
  },
  {
   "v": "17.2.9.0",
   "title": "Wildlife assurance",
   "phase": 3,
   "track": "Wildlife",
   "goal": "Validate counts, dates, evidence and biological assumptions across OrnOps.",
   "features": [
    "Data-quality dashboard: orphan records, impossible dates, count mismatches (eggs/chicks), duplicate detection, evidence completeness.",
    "Biological plausibility checks (incubation length, fledge age ranges) as warnings, never silent corrections.",
    "Full OrnOps regression + register integrity re-verification; Phase 3 acceptance report."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Validator catches seeded corrupt fixtures; genuine register passes clean; warnings never mutate records."
   ],
   "risks": "Assurance must not nag Henry about honest unknowns — unknown is a valid value."
  },
  {
   "v": "17.3.0.0",
   "title": "Weather Command Centre",
   "phase": 4,
   "track": "Weather",
   "goal": "One unified command screen: current conditions, forecast, warnings links and source health at a glance.",
   "features": [
    "Command layout: current obs, hourly/daily forecast, warning banner (official-source linked), radar/satellite thumbnails, nest-weather summary for Dusk's deck.",
    "Source status panel: each data feed with last-updated timestamp, age colour-coding, and graceful stale/offline states.",
    "Units system (metric default, imperial toggle) applied consistently; timezone discipline (Australia/Melbourne everywhere, UTC shown where meteorologically standard)."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Stale-data states mocked (feed down, feed old, feed partial); no panel ever shows undated numbers.",
    "Command centre usable one-handed at 390×844; priority order: warnings → nest → current → forecast."
   ],
   "risks": "Data-source terms of use: only permitted layers/endpoints, attribution preserved."
  },
  {
   "v": "17.3.1.0",
   "title": "Regional Intelligence",
   "phase": 4,
   "track": "Weather",
   "goal": "Ballarat, Buninyong and surrounding Central Victoria as a first-class region, not a pin on a generic map.",
   "features": [
    "Regional dashboard: nearby towns' conditions, elevation-aware comparisons (Buninyong vs Ballarat), local climatology context (averages labelled as averages with period).",
    "Microclimate notes: frost hollows, deck shade, nest-corner exposure — Henry's local knowledge recorded as local knowledge.",
    "Regional event log: heat days, storm days, frost mornings that mattered to the nest, linked to observations."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Regional values carry station/source labels; climatology never presented as forecast."
   ],
   "risks": "Avoid false precision: suburb-level numbers from grid models are estimates and say so."
  },
  {
   "v": "17.3.2.0",
   "title": "Radar Intelligence",
   "phase": 4,
   "track": "Weather",
   "goal": "Permitted radar layers and precipitation playback worthy of Henry's most-used tool.",
   "features": [
    "Radar loop playback with time scrubber, speed control, accumulation estimates labelled as estimates.",
    "Storm-cell tracking matured: cell history trails, ETA and closest point of approach to Buninyong (existing strength), cell intensity trend.",
    "Range rings, town labels, nest-location-safe framing (region level, no precise deck pin in shared views).",
    "Radar outage/artefact honesty: anomalous propagation and beam-blockage notes in plain English."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Playback timing verified against frame timestamps; cell ETA maths unit-tested on synthetic tracks."
   ],
   "risks": "Radar data licensing/availability can change — adapter layer isolates sources so a feed swap doesn't rewrite the UI."
  },
  {
   "v": "17.3.4.0",
   "title": "Satellite Intelligence",
   "phase": 4,
   "track": "Weather",
   "goal": "Visible and infrared imagery where available, with day/night terminator awareness.",
   "features": [
    "Layer picker matured (VIIRS NOAA-20 true colour, IR day/night, MODIS Aqua — existing verified layers) plus animation loops.",
    "Cloud-top temperature interpretation guide; fog/low-cloud detection notes for Central Victoria mornings.",
    "Sunrise/sunset/terminator overlay; image age displayed on every frame."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Layer list verified against provider catalogue at build time; broken layer fails gracefully with message, not blank map."
   ],
   "risks": "Imagery latency: satellite is never \"live\" — age labels mandatory."
  },
  {
   "v": "17.3.4.0",
   "title": "Numerical Weather Prediction",
   "phase": 4,
   "track": "Weather",
   "goal": "Model comparison and forecast disagreement — seeing uncertainty instead of a single fake-certain line.",
   "features": [
    "Multi-model forecast comparison (available open models via existing providers), spread visualisation, agreement score in plain words.",
    "Forecast vs observed verification: yesterday's forecast scored against what happened in Buninyong.",
    "Ensemble plume charts for temperature/rain with percentile bands explained simply."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Spread maths unit-tested; verification scores reconcile with stored forecast snapshots; disagreement never hidden."
   ],
   "risks": "Model data volume on mobile data: cache, compress, and let Henry choose refresh behaviour."
  },
  {
   "v": "17.3.5.0",
   "title": "Atmospheric Soundings",
   "phase": 4,
   "track": "Weather",
   "goal": "Improved Skew-T diagrams and vertical profiles — Henry's upper-air laboratory.",
   "features": [
    "Skew-T Pro matured: parcel traces, CAPE/CIN, LCL/LFC/EL markers with tap-to-explain, hodograph inset.",
    "Pressure-level profile table (temperature, dewpoint, wind by level) with unit discipline.",
    "Sounding time machine: compare today's profile with a storm day vs a stable day (archived/model profiles labelled by source).",
    "Plain-English stability summary generated from the numbers, honest-science wording."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Thermodynamic calculations checked against reference cases; diagram renders correctly at phone width without label collisions."
   ],
   "risks": "Soundings are model/analysis products for Buninyong, not balloon launches from the deck — labelled as such."
  },
  {
   "v": "17.3.6.0",
   "title": "Severe Weather Laboratory",
   "phase": 4,
   "track": "Weather",
   "goal": "Educational thunderstorm and instability tools — learning, not warning.",
   "features": [
    "Instability explorer: CAPE, CIN, shear, helicity proxies with \"what this does and doesn't mean\" explainers.",
    "Storm-mode education: single-cell, multicell, supercell schematics linked to simulation lab (Phase 5).",
    "Historical severe-day case studies for Central Victoria with sources.",
    "Heat intelligence: heatwave tracking, overnight minimums, nest heat-risk context (shade, water, disturbance guidance) — the 29 Dec 2026 lesson, systematised."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Every index shows formula/source and limitations; no output resembles an official warning."
   ],
   "risks": "Never compete with BOM warnings; link out prominently during severe weather."
  },
  {
   "v": "17.3.7.0",
   "title": "Wind Intelligence",
   "phase": 4,
   "track": "Weather",
   "goal": "Direction, gusts and atmospheric flow visualisation.",
   "features": [
    "Wind rose for Buninyong (observed/modelled labelled), gust factor tracking, direction-shift detection (cool changes!).",
    "Animated flow visualisation over the region (particle advection from model winds, labelled as model).",
    "Nest wind exposure: deck-corner shelter notes vs regional gusts during warnings."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Flow particles pause off-screen/eco; wind units consistent (km/h, knots toggle for Henry's aviation interest — display only, no aviation features)."
   ],
   "risks": "Particle flow is beautiful and battery-hungry: strict eco caps."
  },
  {
   "v": "17.3.8.0",
   "title": "Environmental Monitoring",
   "phase": 4,
   "track": "Weather",
   "goal": "Air quality, UV, humidity and the wider environment around the nest.",
   "features": [
    "Air quality (PM2.5/PM10 where available), UV index with sun-protection guidance, pollen where available, humidity/dewpoint comfort.",
    "Smoke/haze awareness during fire season with official-source links (EPA Vic, Emergency Vic).",
    "Environmental timeline strip aligning conditions with nest observations."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "Each metric carries source + timestamp; unavailable metrics show unavailable, not zero."
   ],
   "risks": "Health guidance stays general and sourced; no medical advice."
  },
  {
   "v": "17.3.9.0",
   "title": "Meteorological assurance",
   "phase": 4,
   "track": "Weather",
   "goal": "Timestamp, unit, source and forecast-accuracy testing across WeatherOps.",
   "features": [
    "Automated checks: unit conversions, timezone edges (DST transitions), timestamp freshness, source attribution presence.",
    "Forecast accuracy report generated from stored snapshots; Phase 4 acceptance report."
   ],
   "acceptance": [
    "Boot launcher, OrnOps, WeatherOps and Horizon XR at 1280, 412, 390×844, 360 and 320 widths: zero page errors, zero horizontal overflow, no blank renders.",
    "Seeded genuine observations intact and idempotent (reload adds 0); tester data still flagged and excluded from genuine exports.",
    "Service worker installs (including with binary assets absent) and offline reload serves the shell; version aligned everywhere declared; live Cloudflare URL verified serving the new version.",
    "DST boundary tests (April/October transitions) pass; every panel passes the \"dated, sourced, unit-labelled\" audit."
   ],
   "risks": "Assurance findings become patch releases before Phase 5 — no jumping. ---"
  },
  {
   "v": "17.4.0.0",
   "title": "Cloud Dynamics Engine 2.0.0.0",
   "phase": 5,
   "track": "Simulation",
   "goal": "Redesigned procedural cloud renderer as the shared engine for every lab and the XR sky.",
   "features": [
    "GPU-friendly volumetric-ish cloud rendering with quality tiers (phone → laptop → Quest), resolution scaling, eco caps.",
    "Procedural terrain option (Atmosphere Studio thread): generated hills/valleys under the clouds, seedable and shareable as settings.",
    "Time-of-day lighting: dawn gold, midday white, dusk amber, moonlit night; sun position from real Buninyong solar maths or manual scrub.",
    "Engine diagnostics: frame time, particle/raymarch step counts, quality auto-tuner."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Frame budgets met at each quality tier on emulated devices; engine pauses when hidden; screenshots deterministic for a given seed."
   ],
   "risks": "Volumetrics eat batteries: default quality conservative on phones, beauty scales up on laptop/Quest."
  },
  {
   "v": "17.4.1.0",
   "title": "Cumulus laboratory",
   "phase": 5,
   "track": "Simulation",
   "goal": "Interactive convection: surface heating → rising thermals → cumulus growth, under Henry's control.",
   "features": [
    "Controls: surface temperature, humidity, lapse rate, wind shear; watch thermals form, clouds bubble, tops glaciate or dissipate.",
    "Cloud classification readout (cumulus humilis/mediocris/congestus) from simulated top height — labelled as simulation classification.",
    "Preset days: \"Buninyong summer afternoon\", \"stable winter morning\", \"pre-storm build-up\"."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Physics sanity: hotter/moister surface → stronger convection in tests; presets reproducible."
   ],
   "risks": "Conceptual model honesty: simplified physics stated on-screen."
  },
  {
   "v": "17.4.2.0",
   "title": "Stratus laboratory",
   "phase": 5,
   "track": "Simulation",
   "goal": "Layered cloud and fog formation — Central Victoria winter mornings, simulated.",
   "features": [
    "Radiation fog formation overnight: cooling, dewpoint spread, fog depth growth, morning burn-off.",
    "Stratus deck controls: inversion height/strength, cloud-base lowering to fog.",
    "Visibility readout in metres with plain-English impact notes."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Fog forms only when temperature–dewpoint spread closes in simulation tests; burn-off follows solar input."
   ],
   "risks": "Fog + driving safety: educational only, official sources linked."
  },
  {
   "v": "17.4.3.0",
   "title": "Cirrus laboratory",
   "phase": 5,
   "track": "Simulation",
   "goal": "Upper-atmosphere ice-cloud visualisations.",
   "features": [
    "Cirrus streaks, mare's tails, fallstreaks (virga ice trails) with upper-wind shear controls.",
    "Jet-stream ribbon visualisation tying cirrus motion to upper flow.",
    "Halo optics: 22° halo and sundogs from ice-crystal simulation, labelled conceptual."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Shear controls visibly stretch fallstreaks in snapshot tests; halo geometry angles correct."
   ],
   "risks": "Subtle visuals on bright phone screens: contrast-checked."
  },
  {
   "v": "17.4.4.0",
   "title": "Cumulonimbus laboratory",
   "phase": 5,
   "track": "Simulation",
   "goal": "Educational thunderstorm development, from cumulus congestus to mature storm and decay.",
   "features": [
    "Life-cycle stages: growth, mature (rain shaft, anvil, gust front), dissipation; controls for CAPE/shear/moisture in plain words.",
    "Lightning as visual education only (flash rate tied to simulated updraft), sound optional and off by default.",
    "Outflow boundary and shelf-cloud formation; storm-relative view toggle."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Stage transitions follow control changes predictably; no flashing above photosensitivity-safe rates; reduced-motion/flash settings honoured."
   ],
   "risks": "Photosensitivity: strict flash limits, warnings, and an off switch that actually turns it off."
  },
  {
   "v": "17.4.5.0",
   "title": "Cloud Microphysics",
   "phase": 5,
   "track": "Simulation",
   "goal": "Condensation, ice crystals and precipitation at droplet scale.",
   "features": [
    "Droplet growth visualisation: condensation nuclei, coalescence, Bergeron ice process in mixed-phase cloud.",
    "Precipitation types: drizzle, rain, hail growth layers, snow crystal habits by temperature.",
    "Interactive temperature slider sweeping a parcel from cloud base to top."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Phase-change temperatures correct; crystal habit changes at documented thresholds."
   ],
   "risks": "Microphysics is deep science: keep explanations layered (simple first, detail on tap)."
  },
  {
   "v": "17.4.6.0",
   "title": "Atmospheric Layers",
   "phase": 5,
   "track": "Simulation",
   "goal": "Interactive exploded cross-sections of the atmosphere.",
   "features": [
    "Troposphere→exosphere explorer with temperature profile curve, pressure scale, notable features (tropopause, ozone layer, aurora heights, ISS orbit for scale).",
    "\"Where is today's weather?\" marker showing how thin the weather layer is.",
    "Aurora connection: geomagnetic activity context when available, labelled by source."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Scale labels verified; layer boundaries match standard atmosphere values cited on-screen."
   ],
   "risks": "Vertical scale distortion disclosed (not to scale, and why)."
  },
  {
   "v": "17.4.7.0",
   "title": "Fluid Dynamics",
   "phase": 5,
   "track": "Simulation",
   "goal": "Airflow, turbulence and thermal circulation playground.",
   "features": [
    "2.0.0.0-style flow visualisations: sea-breeze front, valley winds, mountain waves, thermal streets for soaring birds (and blackbird commuting).",
    "Obstacle flow: wind around the house/deck/fern conceptual model — why the nest corner is sheltered.",
    "Tracer particles with speed colouring and legend."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Flow solver stability tests; particle counts eco-capped; legend units correct."
   ],
   "risks": "Deck airflow model is conceptual, not measured — labelled, and never used to claim nest safety."
  },
  {
   "v": "17.4.8.0",
   "title": "Volumetric Atmosphere",
   "phase": 5,
   "track": "Simulation",
   "goal": "Fog, cloud lighting and light scattering with performance fallbacks.",
   "features": [
    "God rays through cloud gaps, fog depth cueing, sunset colour scattering (Rayleigh/Mie in plain English).",
    "Quality ladder with automatic fallback; still-image \"render postcard\" export of a simulated sky, watermarked as simulation.",
    "Shared sky state: same simulated sky in WeatherOps lab and Horizon XR."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Fallback tiers engage under frame-budget pressure; exported postcards carry simulation label in image and metadata."
   ],
   "risks": "Postcards must never be mistaken for photos — watermark is permanent."
  },
  {
   "v": "17.4.9.0",
   "title": "Scientific assurance",
   "phase": 5,
   "track": "Simulation",
   "goal": "Check educational accuracy and rendering performance across the laboratory.",
   "features": [
    "Science review checklist per lab: claims, simplifications, sources; corrections shipped as patches.",
    "Performance audit across quality tiers/devices; Phase 5 acceptance report."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Every lab passes the \"conceptual, not observational\" labelling audit; frame budgets documented per tier."
   ],
   "risks": "Accuracy debt is real debt: fix before XR builds on these labs."
  },
  {
   "v": "17.5.0.0",
   "title": "Horizon XR 2.0.0.0",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Redesigned immersive operations centre as the XR home.",
   "features": [
    "Hub environment with portals to OrnOps Observatory, WeatherOps Observatory, Cloud Laboratory, Night Observatory.",
    "Comfort suite: seated height adjustment, vignette options, snap-turn, effects density, instant exit to launcher.",
    "Live status in XR: nest stage, predictions summary, current Buninyong weather — same data, spatial presentation."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "WebXR session start/stop clean; fallback 2.0.0.0-style preview on non-XR devices; frame-rate target documented for Quest 3S."
   ],
   "risks": "Motion comfort outranks spectacle; default settings are the comfortable ones."
  },
  {
   "v": "17.5.1.0",
   "title": "OrnOps Observatory",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Dedicated wildlife research environment: the staghorn, the season, the story — spatially.",
   "features": [
    "Woodland observatory scene with nest timeline walkway (laying → hatch → fledge as stations).",
    "Individual profile panels for Dusk/Kestrel/chicks; observation register browsing in XR (read-first, quick-log via controller).",
    "Season storybook as a spatial exhibit."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Text legibility at panel distances; register data identical to phone (same store); no nest-location disclosure in scene metadata."
   ],
   "risks": "XR is for experiencing records, not replacing careful logging on phone/laptop."
  },
  {
   "v": "17.5.2.0",
   "title": "WeatherOps Observatory",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Dedicated 360-degree atmospheric research environment.",
   "features": [
    "Sky dome with live-data-driven cloud cover (labelled), radar floor map of Central Victoria, satellite wall.",
    "Sounding tower: Skew-T as a walk-around 3.0.0.0-style profile with parcel path.",
    "Storm-cell hologram table with ETA rings to Buninyong."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Data timestamps visible in-scene; stale data visibly stale in XR too."
   ],
   "risks": "Data density vs comfort: layered panels, nothing shouting."
  },
  {
   "v": "17.5.3.0",
   "title": "Spatial Interface",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Interactive panels positioned throughout the environment, arranged by Henry.",
   "features": [
    "Grab/move/pin panels, layout persistence per environment, reset layout.",
    "Panel catalogue mirrors dynamic widgets (17.1.4.0) so XR and flat dashboards share concepts.",
    "Gaze + controller + hand input parity for core actions."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Layout persists across sessions; panels never spawn inside geometry or behind the user."
   ],
   "risks": "Panel clutter: curated defaults, Henry adds what he wants."
  },
  {
   "v": "17.5.4.0",
   "title": "Controller Intelligence",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Improved Quest controller selection and interaction.",
   "features": [
    "Ray casting with hover states, haptic ticks on hover/select (Quest controllers), two-handed scaling of holograms.",
    "Laser pointer smoothing, dwell-select option for accessibility."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Selection accuracy tests on target grids; haptics respect global settings."
   ],
   "risks": "Controller tracking loss handled gracefully, never a frozen scene."
  },
  {
   "v": "17.5.5.0",
   "title": "Hand Tracking",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Optional supported hand-tracking interactions.",
   "features": [
    "Pinch select, grab panels, palm-up menu — only where the device/browser supports it, detected honestly.",
    "Controller fallback always available; hand tracking never required."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Feature detection correct on unsupported browsers; no dead-end states."
   ],
   "risks": "WebXR hand-tracking support varies: promise only what's detected."
  },
  {
   "v": "17.5.6.0",
   "title": "Spatial Sound",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Adjustable environmental wind, rain and wildlife ambience.",
   "features": [
    "Procedural ambience: wind by simulated speed, rain intensity, dawn chorus synthesis labelled as synthesis (or Henry's own recordings, labelled as recordings).",
    "Volume/mute integration with suite sound settings; quiet-hours respect."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Audio starts only after user gesture; mute is instant and total."
   ],
   "risks": "Synthesised birdsong must never be presented as Dusk or Kestrel."
  },
  {
   "v": "17.5.7.0",
   "title": "Environmental Effects",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Floating particles, foliage, clouds, fog and precipitation in XR.",
   "features": [
    "Atmospheric particles (the dots, in 3.0.0.0-style space), fern foliage sway, cloud chamber fog, rain observatory precipitation.",
    "Effects density tied to eco/quality settings; photosensitivity-safe lightning."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Frame budget held with effects at each density; reduced-effects mode verified."
   ],
   "risks": "Precipitation in XR is conceptual weather, labelled, even when driven by live data."
  },
  {
   "v": "17.5.8.0",
   "title": "XR Optimisation",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Adaptive render resolution, effects density and graphics quality.",
   "features": [
    "Dynamic resolution scaling, foveated-friendly layout choices, texture/particle budgets per device.",
    "Thermal/battery awareness: quality steps down before the headset gets hot, with on-screen honesty."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Sustained frame-rate tests in heaviest scenes; quality transitions without hitches."
   ],
   "risks": "Optimisation must not silently remove data — visuals scale, information doesn't."
  },
  {
   "v": "17.5.9.0",
   "title": "Quest 3S assurance",
   "phase": 6,
   "track": "Horizon XR",
   "goal": "Physical headset compatibility and performance testing.",
   "features": [
    "On-device acceptance checklist with Henry: comfort, legibility, controllers, hand tracking, session length, battery.",
    "Phase 6 acceptance report with honest limits."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Checklist completed on physical Quest 3S before any \"Quest supported\" claim."
   ],
   "risks": "Browser XR support shifts with headset updates: re-verify each phase."
  },
  {
   "v": "17.6.0.0",
   "title": "Research Laboratory",
   "phase": 7,
   "track": "Analytics",
   "goal": "Dedicated research workspace tying OrnOps and WeatherOps data together.",
   "features": [
    "Research home: questions board (Henry's hypotheses), datasets, saved analyses, report drafts.",
    "Dataset builder: filter genuine observations by date/individual/behaviour/weather, preview counts and coverage before analysing."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Dataset counts reconcile with register; tester data excluded unless explicitly included and labelled."
   ],
   "risks": "Research workspace must not become a second, drifting copy of the data — it queries the register."
  },
  {
   "v": "17.6.1.0",
   "title": "Diel Activity Analysis",
   "phase": 7,
   "track": "Analytics",
   "goal": "24-hour wildlife observation distributions.",
   "features": [
    "Activity by hour for Dusk/Kestrel/chicks, dawn/dusk markers by date, observation-effort overlay (when Henry was watching vs not).",
    "Effort correction honesty: raw counts and effort-aware views side by side."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Hour bins reconcile; effort overlay uses session logs only where they exist."
   ],
   "risks": "Watching bias is the story: the chart must teach it, not hide it."
  },
  {
   "v": "17.6.2.0",
   "title": "Environmental Correlation",
   "phase": 7,
   "track": "Analytics",
   "goal": "Compare observations with available regional weather readings.",
   "features": [
    "Scatter/overlay tools: feeding rate vs temperature, attendance vs wind, song time vs sunrise.",
    "Correlation coefficients with sample sizes and plain-English strength labels; causation disclaimer built into every view/export."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Statistics unit-tested on known datasets; weather joins use timestamped cached readings with source labels."
   ],
   "risks": "Small-n correlations flagged as exploratory."
  },
  {
   "v": "17.6.3.0",
   "title": "Historical Intelligence",
   "phase": 7,
   "track": "Analytics",
   "goal": "Compare records across days, months and breeding seasons.",
   "features": [
    "Timeline explorer with zoom (day → season → years), event annotations (heatwave, hatch, fledge, trip gaps).",
    "Anniversary view: \"on this day last season\" as data accumulates."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Zoom rendering performance with large record sets (synthetic tester data); genuine record counts exact."
   ],
   "risks": "Gap honesty: unobserved periods shaded, not interpolated."
  },
  {
   "v": "17.6.4.0",
   "title": "Statistical Toolbox",
   "phase": 7,
   "track": "Analytics",
   "goal": "Counts, distributions, averages and observation coverage.",
   "features": [
    "Descriptive stats kit: mean/median/spread, histograms, box plots, coverage metrics, confidence intervals where appropriate.",
    "Every statistic shows n, period, filters and exclusions; copyable methods note for reports."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Stats verified against reference calculations; methods note generated accurately from actual filters."
   ],
   "risks": "No p-value theatre: significance testing only with guardrails and explanations."
  },
  {
   "v": "17.6.5.0",
   "title": "Report Generator",
   "phase": 7,
   "track": "Analytics",
   "goal": "Daily, weekly and seasonal research reports from genuine records.",
   "features": [
    "Report templates: nest daily, weekly summary, season report, weather week; auto-filled from records, Henry edits the words.",
    "Charts embedded with captions, sources, uncertainty notes; print/PDF-friendly layout."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Generated numbers reconcile with register; template text never invents events — empty sections say so."
   ],
   "risks": "Auto-generated prose must be clearly draft until Henry approves it."
  },
  {
   "v": "17.6.6.0",
   "title": "Scientific Exports",
   "phase": 7,
   "track": "Analytics",
   "goal": "CSV, JSON and printable reports for Henry's records.",
   "features": [
    "Observation export (genuine only by default) with data dictionary; weather snapshot export; full backup bundle.",
    "Darwin Core-inspired fields for wildlife records (event date, species, behaviour) for future citizen-science compatibility — export only, nothing uploaded.",
    "Export checksums and version stamps."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Export → wipe (tester profile) → import round-trip identical; dictionary matches actual fields."
   ],
   "risks": "Exports contain nest-adjacent detail: warn before sharing, strip precise location fields by default."
  },
  {
   "v": "17.6.7.0",
   "title": "Research assurance",
   "phase": 7,
   "track": "Analytics",
   "goal": "Validate calculations, provenance and uncertainty.",
   "features": [
    "Audit: every chart/stat/report traces to records; uncertainty labels present; Phase 7 acceptance report."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Provenance audit passes on sampled outputs; calculation test suite green."
   ],
   "risks": "Fix findings in patches before Phase 8."
  },
  {
   "v": "17.7.0.0",
   "title": "Adaptive Device Engine",
   "phase": 8,
   "track": "Devices",
   "goal": "Shared layouts for phones, tablets and desktops from one design system.",
   "features": [
    "Breakpoint system formalised (320/360/390/412/tablet/laptop/wide), container queries for cards, foldable posture awareness where detectable."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Layout matrix screenshots all breakpoints; no orphaned breakpoints with overlap/clipping."
   ],
   "risks": "Tablet is a real layout, not a stretched phone."
  },
  {
   "v": "17.7.1.0",
   "title": "Galaxy Optimisation",
   "phase": 8,
   "track": "Devices",
   "goal": "High-refresh-rate support and reliable touch controls on the S23 Ultra.",
   "features": [
    "120 Hz animation paths, edge-swipe tuning, S Pen hover previews on charts, Android install polish."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Physical S23 Ultra acceptance with Henry before claiming optimisation."
   ],
   "risks": "Samsung browser quirks tested, not assumed."
  },
  {
   "v": "17.7.2.0",
   "title": "Laptop Optimisation",
   "phase": 8,
   "track": "Devices",
   "goal": "Keyboard shortcuts and multi-panel layouts for research sessions.",
   "features": [
    "Shortcut map, command palette depth, split-view (register + chart, radar + sounding), drag-drop photo attach."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Full keyboard-only task completion tests; split-view state persists."
   ],
   "risks": "Shortcuts never hijack browser/OS essentials."
  },
  {
   "v": "17.7.3.0",
   "title": "Offline Intelligence",
   "phase": 8,
   "track": "Devices",
   "goal": "Local reports, records and offline status that make the PWA trustworthy anywhere.",
   "features": [
    "Offline queue for observations logged without connection (they're local anyway — status clarity), cached weather with age labels, offline report generation."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Airplane-mode test script: log observation, view predictions, generate report, reconnect, verify integrity."
   ],
   "risks": "Offline weather is old weather: age labels grow more prominent, not less."
  },
  {
   "v": "17.7.4.0",
   "title": "Local Data Transfer",
   "phase": 8,
   "track": "Devices",
   "goal": "Owner-initiated encrypted backup and restore between Henry's devices.",
   "features": [
    "Export bundle with optional passphrase encryption (Web Crypto), QR/file transfer flows, restore preview with conflict report (never silent overwrite).",
    "Merge logic: records union by stable ID, conflicts listed for Henry to decide."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Encrypted round-trip tests; wrong passphrase fails safely; merge conflicts surfaced, genuine records never lost."
   ],
   "risks": "Passphrase loss = bundle loss: warnings in plain English, unencrypted option remains Henry's choice."
  },
  {
   "v": "17.7.5.0",
   "title": "Optional Private Sync",
   "phase": 8,
   "track": "Devices",
   "goal": "Investigate authenticated, opt-in device synchronisation — investigation first, build only if Henry wants it.",
   "features": [
    "Research spike: sync options (self-hosted, reputable E2E services), threat model, cost, complexity; written recommendation.",
    "If approved: opt-in sync with end-to-end encryption, per-device keys, sync status honesty, offline-first conflict handling."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "No sync code ships without Henry's explicit go-ahead after the spike report."
   ],
   "risks": "Sync is the biggest privacy decision in the platform's life: slow, explicit, reversible."
  },
  {
   "v": "17.7.6.0",
   "title": "Device Diagnostics",
   "phase": 8,
   "track": "Devices",
   "goal": "Storage, rendering and browser compatibility reports per device.",
   "features": [
    "Diagnostics page: storage quota/usage by store, SW/cache status, feature detection matrix, frame-rate probe, error ring buffer (from Tester Lab).",
    "Shareable diagnostic summary (no personal data) for bug reports to Tim."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Diagnostics accurate on emulated devices; summary contains no observation content or location."
   ],
   "risks": "Diagnostics must not become telemetry: local only, shared only by Henry."
  },
  {
   "v": "17.7.7.0",
   "title": "Device assurance",
   "phase": 8,
   "track": "Devices",
   "goal": "Real-device acceptance testing across the fleet.",
   "features": [
    "Acceptance checklists per device completed with Henry; Phase 8 report with honest per-device status."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Each device claim backed by a dated physical test."
   ],
   "risks": "Devices change (new phone, headset updates): assurance expires and is re-run."
  },
  {
   "v": "17.8.0.0",
   "title": "Habitat Intelligence",
   "phase": 9,
   "track": "Environment",
   "goal": "Connect regional weather to recorded habitat conditions.",
   "features": [
    "Habitat page: fern/nest condition log, garden context, food-source notes (worms after rain, berry ripening) from Henry's records.",
    "Seasonal habitat timeline aligned with breeding stages."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Habitat entries are Henry's records or labelled reference; no invented garden data."
   ],
   "risks": "Habitat notes stay private like everything else."
  },
  {
   "v": "17.8.1.0",
   "title": "Shade Watch",
   "phase": 9,
   "track": "Environment",
   "goal": "Manually recorded shade and conceptual thermal context for the nest corner.",
   "features": [
    "Shade diary: Henry records sun/shade on the nest by time; solar-position model predicts shade windows, labelled model vs recorded.",
    "Heat-day playbook panel: shade status, water dish reminder, disturbance guidance (29 Dec 2026 lessons)."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Solar maths verified for Buninyong coordinates at suburb precision; model/recorded visually distinct."
   ],
   "risks": "Shade model must never overrule Henry's eyes: recorded beats predicted."
  },
  {
   "v": "17.8.2.0",
   "title": "Nest Microclimate",
   "phase": 9,
   "track": "Environment",
   "goal": "Optional authorised temperature and humidity sensor imports.",
   "features": [
    "Import path for sensor logs Henry chooses to collect (CSV/manual), calibration notes, nest-vs-regional comparison charts.",
    "No sensor is assumed or required; absence is a normal state."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Import validation (units, timestamps, outliers flagged not deleted); sensor data labelled by device/placement."
   ],
   "risks": "Sensor placement must never disturb the nest: guidance emphasises distance and timing."
  },
  {
   "v": "17.8.3.0",
   "title": "Sky Watch",
   "phase": 9,
   "track": "Environment",
   "goal": "Dawn, dusk and solar-position information for the observer.",
   "features": [
    "Sunrise/sunset, twilight phases, golden hour, moon phase/illumination, planet visibility basics for Buninyong.",
    "Dawn chorus planner: first-song predictions labelled predictions, compared with Henry's logged first-song times.",
    "Stargazing notes section for Henry's astronomy interest (meteorology notebook companion)."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Solar/lunar calculations checked against known almanac values."
   ],
   "risks": "Sky data is computed, labelled computed; cloud cover still decides what Henry actually sees."
  },
  {
   "v": "17.8.4.0",
   "title": "Camera Intelligence",
   "phase": 9,
   "track": "Environment",
   "goal": "Optional owner-authorised local camera references.",
   "features": [
    "Nest camera reference panel: battery-change log, camera status notes, snapshot attach flow from Henry's Blink captures (manual, local).",
    "Motion-event diary: Henry logs camera alerts he chooses to record; no automated surveillance claims."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "No camera credentials stored; no streams embedded without Henry's explicit setup; snapshots stay local."
   ],
   "risks": "Camera privacy is absolute: the suite never accesses the camera itself."
  },
  {
   "v": "17.8.5.0",
   "title": "Environmental Timeline",
   "phase": 9,
   "track": "Environment",
   "goal": "Combine timestamped weather and wildlife observations on one timeline.",
   "features": [
    "Unified timeline: observations, weather snapshots, warnings, habitat notes, photo moments — filterable layers.",
    "Event windows: heatwave, storm, hatch morning, fledge day as zoomable chapters."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Timeline counts reconcile per layer; timestamp alignment across sources verified incl. DST."
   ],
   "risks": "Timeline density on phone: clustering with honest counts."
  },
  {
   "v": "17.8.6.0",
   "title": "Integration assurance",
   "phase": 9,
   "track": "Environment",
   "goal": "Confirm sources, privacy, units and data alignment.",
   "features": [
    "Audit of every environmental data path: source, authorisation, units, privacy; Phase 9 acceptance report."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "No unauthorised data path exists; privacy audit documented."
   ],
   "risks": "Fix in patches before the final engineering programme."
  },
  {
   "v": "17.9.0.0",
   "title": "Architecture audit",
   "phase": 10,
   "track": "Engineering",
   "goal": "Inspect dependencies and remove verified duplication.",
   "features": [
    "Module map of the whole suite; dead-code removal with regression proof; legacy palette/template cleanup; shared-library consolidation (effects, settings, storage)."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Full regression before/after each removal; bundle size and boot time measured improvements or honest no-change."
   ],
   "risks": "Refactoring a working beloved app is surgery: small steps, tests each step, rollback ready."
  },
  {
   "v": "17.9.1.0",
   "title": "Privacy assurance",
   "phase": 10,
   "track": "Engineering",
   "goal": "Review access controls and local data handling.",
   "features": [
    "Data inventory: what is stored, where, for how long; passcode/lock review; export/share warnings audit; nest-location leakage sweep (metadata, filenames, screenshots)."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Privacy report written in plain English for Henry; findings patched."
   ],
   "risks": "Privacy findings outrank feature work, always."
  },
  {
   "v": "17.9.2.0",
   "title": "Storage assurance",
   "phase": 10,
   "track": "Engineering",
   "goal": "Test storage quotas, failed writes and recovery.",
   "features": [
    "Quota exhaustion simulation, corrupt-record quarantine drills, backup/restore under failure, storage migration between schema versions."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "No drill loses a genuine record; recovery paths documented and rehearsed."
   ],
   "risks": "Browser storage eviction on iOS is a real risk: persistent-storage requests + backup reminders."
  },
  {
   "v": "17.9.3.0",
   "title": "Runtime assurance",
   "phase": 10,
   "track": "Engineering",
   "goal": "Test navigation, calculations and error handling.",
   "features": [
    "Deep click-through beyond 17.1.9.0 scale; calculation test suites (weather, stats, predictions, countdowns); error-boundary behaviour (one broken panel never blanks the app)."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Zero unhandled errors in regression; boot safety net verified by fault injection."
   ],
   "risks": "Fault injection stays in tester profiles, never near genuine data."
  },
  {
   "v": "17.9.4.0",
   "title": "Graphics assurance",
   "phase": 10,
   "track": "Engineering",
   "goal": "Stress-test effects and resource usage.",
   "features": [
    "Effects stress: max particles + radar + simulation simultaneously; memory ceilings; thermal behaviour notes per device."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "Budgets from §19 verified or revised honestly with Henry."
   ],
   "risks": "Beauty that drains the phone during hatch watch is a bug."
  },
  {
   "v": "17.9.5.0",
   "title": "Migration assurance",
   "phase": 10,
   "track": "Engineering",
   "goal": "Test upgrading and rolling back releases.",
   "features": [
    "Upgrade drills across version gaps (old backup → new build), rollback procedure documented and rehearsed, service-worker update flow end-to-end."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "A 17.0.0.30-era backup restores correctly into the release candidate."
   ],
   "risks": "Rollback must preserve observations logged on the newer version."
  },
  {
   "v": "17.9.6.0",
   "title": "Final release candidate",
   "phase": 10,
   "track": "Engineering",
   "goal": "Resolve critical regressions before 18.0.0.0.0.0.0.",
   "features": [
    "Release-candidate freeze, critical-fix patches only (17.9.6.1 onward), 17.9.6.0 completion report, 18.0.0.0 entry plan with Henry."
   ],
   "acceptance": [
    "Boot all four entry pages at 1280, 412, 390×844, 360 and 320: zero errors, zero overflow; seeded observations intact/idempotent; offline shell works; version aligned; live URL verified.",
    "RC passes every phase acceptance suite; Henry sign-off before 18.0.0.0 work begins."
   ],
   "risks": "No jumping to v18 with known critical bugs — the rule that built trust in the 17.0.0.0 line. ---"
  },
  {
   "v": "18.0.0.0",
   "title": "Evolution — Unified environmental research platform",
   "phase": 11,
   "track": "Evolution",
   "goal": "The unified platform release: one shell, four workspaces, shared identity.",
   "features": [
    "Unified navigation and design language finalised; cross-workspace search (command palette everywhere); shared settings/themes/effects fully converged.",
    "Migration from 17.9.6.0 with rehearsed rollback; v17 archive preserved untouched."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Migration drill from real 17.9.6.0 backup; every Phase 2–10 acceptance suite re-run green."
   ],
   "risks": "Big-bang risk: ship as evolution of the existing shell, not a rewrite, unless Henry chooses otherwise with eyes open."
  },
  {
   "v": "18.1.0.0",
   "title": "Observatory 3.0.0.0 — Advanced wildlife research",
   "phase": 11,
   "track": "Evolution",
   "goal": "OrnOps at research-grade maturity.",
   "features": [
    "Multi-season, multi-nest, multi-individual research tools; behaviour/acoustic/feeding analytics unified; season storybooks as publications Henry can print."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Multi-season synthetic + genuine baseline reconciliation; print outputs proofed."
   ],
   "risks": "Complexity must stay optional: the two-tap quick-log remains two taps."
  },
  {
   "v": "18.2.0.0",
   "title": "Atmosphere 3.0.0.0 — Advanced meteorological laboratory",
   "phase": 11,
   "track": "Evolution",
   "goal": "WeatherOps + Simulation Laboratory as one atmospheric institute.",
   "features": [
    "Live data, models, soundings and simulations cross-linked (today's sounding → today's simulated sky); case-study library; forecast verification maturity."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Cross-links preserve source/timestamp labelling; simulation vs observation never blurred."
   ],
   "risks": "Scope creep: every new data source needs terms/attribution review."
  },
  {
   "v": "18.3.0.0",
   "title": "Horizon XR 3.0.0.0 — Immersive environmental research world",
   "phase": 11,
   "track": "Evolution",
   "goal": "XR as a place, not a feature.",
   "features": [
    "Persistent observatory world reflecting season/time/weather; research exhibits; comfort and accessibility maturity."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Physical Quest acceptance; session comfort report with Henry."
   ],
   "risks": "Headset platform changes: re-verify, adapt, never strand Henry's world."
  },
  {
   "v": "18.4.0.0",
   "title": "Research Studio — Custom dashboards, analytics and reports",
   "phase": 11,
   "track": "Evolution",
   "goal": "Henry builds his own research views.",
   "features": [
    "Dashboard builder (widgets + analytics + charts), saved studies, scheduled report drafts (local), publication-quality exports."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Custom dashboards survive updates; exports reconcile."
   ],
   "risks": "Builder complexity vs phone usability: build on laptop, view anywhere."
  },
  {
   "v": "18.5.0.0",
   "title": "Private Ecosystem — Device integration and release assurance",
   "phase": 11,
   "track": "Evolution",
   "goal": "The ecosystem release: devices, backup, optional sync decision implemented or consciously declined.",
   "features": [
    "Device fleet polish, transfer/sync final state, ecosystem acceptance report, v19 planning with Henry."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Per-device physical acceptance current within the phase."
   ],
   "risks": "Ecosystem promises must match Henry's actual devices at the time."
  },
  {
   "v": "19.0.0.0",
   "title": "Genesis — Modular environmental research architecture",
   "phase": 12,
   "track": "Infinity",
   "goal": "Rebuild the foundations as clean modules while preserving every record and behaviour.",
   "features": [
    "Modular architecture (data, effects, weather, wildlife, XR) with the v17/v18 behaviour as the specification; parallel-run comparison before cutover."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Behavioural parity suite: same inputs, same outputs, old vs new."
   ],
   "risks": "Rewrites are where beloved software dies: parity tests and Henry's veto protect it."
  },
  {
   "v": "19.1.0.0",
   "title": "Biosphere — Multi-species wildlife observation support",
   "phase": 12,
   "track": "Infinity",
   "goal": "Beyond blackbirds: the garden, the neighbourhood, Central Victoria's wildlife — Henry's observations leading.",
   "features": [
    "Species catalogue maturity, multi-species seasons, garden bird community log, iNaturalist-friendly exports (manual, Henry-controlled)."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Species data sourced and credited; blackbird experience undiluted."
   ],
   "risks": "Scope: Henry's patch first, always."
  },
  {
   "v": "19.2.0.0",
   "title": "Stratosphere — Expanded atmospheric research capabilities",
   "phase": 12,
   "track": "Infinity",
   "goal": "Upper atmosphere, climate context and long records.",
   "features": [
    "Climate normals and extremes for the region, long-term trend views with sources, upper-air climatology, space-weather/aurora maturity."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Climate claims sourced with periods and uncertainty."
   ],
   "risks": "Climate communication honesty: trends, variability and uncertainty together."
  },
  {
   "v": "19.3.0.0",
   "title": "Immersion — Further interactive XR science environments",
   "phase": 12,
   "track": "Infinity",
   "goal": "XR science worlds: inside a cumulonimbus, on the tropopause, in the dawn chorus.",
   "features": [
    "Guided immersive lessons (no quizzes unless Henry asks), scale journeys, shared observation sessions if Henry ever wants company in XR."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Comfort/accessibility acceptance per environment."
   ],
   "risks": "Immersion serves curiosity, never replaces going outside."
  },
  {
   "v": "19.4.0.0",
   "title": "Continuum — Long-term historical research and data portability",
   "phase": 12,
   "track": "Infinity",
   "goal": "Decades-scale record keeping: Henry's data outlives every device and platform.",
   "features": [
    "Archival export formats, integrity manifests, format migration tools, printed season volumes."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Archive restore drill on a clean device/profile."
   ],
   "risks": "Portability is tested, not asserted."
  },
  {
   "v": "20.0.0.0",
   "title": "Project Atmosphere: Infinity",
   "phase": 12,
   "track": "Infinity",
   "goal": "The mature, unified, private environmental intelligence platform.",
   "features": [
    "Everything integrated, assured, documented and Henry's: wildlife, atmosphere, simulation, XR, research, ecosystem — one platform, honest at every layer.",
    "Infinity is a milestone, not an ending: maintenance, seasons and curiosity continue at Henry's pace."
   ],
   "acceptance": [
    "Full regression at phone/desktop widths; genuine records intact/idempotent; offline shell; version aligned; live URL verified; Henry sign-off for major milestones.",
    "Full platform acceptance across devices; complete data-integrity verification; Henry sign-off."
   ],
   "risks": "Infinity must still open fast on a phone on hatch morning. That is the test that matters."
  }
 ],
 "completed": [
  {
   "v": "17.0.0.22",
   "title": "Engineering audit"
  },
  {
   "v": "17.0.0.23",
   "title": "Deep bug-check / interface repair"
  },
  {
   "v": "17.0.0.24",
   "title": "Navigation 2.0"
  },
  {
   "v": "17.0.0.25",
   "title": "Progressive Web App 2.0 + observations in register"
  },
  {
   "v": "17.0.0.26",
   "title": "Tactile experience"
  },
  {
   "v": "17.0.0.27",
   "title": "Data assurance"
  },
  {
   "v": "17.0.0.28",
   "title": "Performance"
  },
  {
   "v": "17.0.0.29",
   "title": "Tester Lab 2.0"
  },
  {
   "v": "17.0.0.30",
   "title": "Release assurance — Phase 1 complete"
  },
  {
   "v": "17.1.0.0",
   "title": "Project Aurora + estimated hatch countdown"
  },
  {
   "v": "17.1.1.0",
   "title": "Dynamic sidebars + iPhone install"
  },
  {
   "v": "17.1.2.0",
   "title": "Adaptive dashboards"
  },
  {
   "v": "17.1.3.0",
   "title": "Command palette"
  },
  {
   "v": "17.1.3.1",
   "title": "Hatch logged"
  },
  {
   "v": "17.1.3.2",
   "title": "Hero label removed, hatch watch logged"
  },
  {
   "v": "17.1.3.3",
   "title": "iPhone 12 support + Dusk image fix"
  },
  {
   "v": "17.1.3.4",
   "title": "iPhone haptic feedback"
  },
  {
   "v": "17.1.3.5",
   "title": "Live predictions — Dusk, Kestrel, Egg 1/2/3"
  },
  {
   "v": "17.1.3.6",
   "title": "Floating buttons fixed"
  },
  {
   "v": "17.1.3.7",
   "title": "Interactive roadmap — this page"
  },
  {
   "v": "17.1.3.8",
   "title": "Roadmap animations & tapping"
  },
  {
   "v": "17.1.4.0",
   "title": "Dynamic widgets"
  },
  {
   "v": "17.1.4.1",
   "title": "Battery Swap Plan"
  },
  {
   "v": "17.1.5.0",
   "title": "Atmospheric effects"
  },
  {
   "v": "17.1.5.1",
   "title": "Battery Swap Studio — 3D rehearsal + practice mode"
  },
  {
   "v": "17.1.5.2",
   "title": "Blink Outdoor 2K+ exact-match Battery Swap Studio + sound effects"
  },
  {
   "v": "17.1.5.3",
   "title": "Step back from the nest — mount handling + 13:59 log"
  },
  {
   "v": "17.1.6.0",
   "title": "Display modes — Midnight / Aurora / Daylight / OLED"
  },
  {
   "v": "17.1.6.1",
   "title": "Next Hatch Predictor — per-egg hatch windows"
  },
  {
   "v": "17.1.7.0",
   "title": "Fluid interactions — spring press, scroll reveal, frame check"
  },
  {
   "v": "17.1.8.0",
   "title": "Focus mode — Nest / Sky / Study, timer + session note"
  },
  {
   "v": "17.1.9.0",
   "title": "Interface assurance"
  },
  {
   "v": "17.2.0.0",
   "title": "Individual Intelligence 3.0.0.0"
  },
  {
   "v": "17.2.1.0",
   "title": "Nest Watch 2.0.0.0"
  },
  {
   "v": "17.2.1.1",
   "title": "Battery Studio ultra graphics + selection fix"
  },
  {
   "v": "17.2.1.2",
   "title": "Deck, nest below + Dusk on abort"
  },
  {"v": "17.2.2.0", "title": "Incubation Intelligence"},
  {"v": "17.2.3.0", "title": "Hatch Watch"},
  {"v": "17.2.4.0", "title": "Brood Intelligence"},
  {"v": "17.2.5.0", "title": "Feeding Analytics"},
  {"v": "17.2.6.0", "title": "Behaviour Laboratory"},
  {"v": "17.2.6.1", "title": "Egg Development Studio Ultra"},
  {"v": "17.2.6.2", "title": "Pair & Feed Ultra"},
  {"v": "17.2.6.3", "title": "Nest #1 Pair Profiles Ultra"},
  {
   "v": "17.3.4.0",
   "title": "Satellite Intelligence"
  }
 ],
 "hatch": {
  "events": [
   {
    "when": "18 Dec 2026",
    "what": "Egg 1 confirmed laid"
   },
   {
    "when": "19 Dec 2026",
    "what": "Egg 2 apparent"
   },
   {
    "when": "20 Dec 2026",
    "what": "Egg 3 confirmed; steady incubation begins"
   },
   {
    "when": "28 Dec 2026 08:16",
    "what": "Dusk in nest, incubation day 8; camera battery replaced"
   },
   {
    "when": "28 Dec 2026 ~08:49",
    "what": "Dusk egg-rolling"
   },
   {
    "when": "1 Jan 2027 08:30",
    "what": "Hatching first seen — hatch window day 1"
   },
   {
    "when": "1 Jan 2027 09:06",
    "what": "Chick beak poking out of egg (Henry)"
   },
   {
    "when": "1 Jan 2027 09:12",
    "what": "Bottom egg crack line (photo)"
   },
   {
    "when": "1 Jan 2027 09:29",
    "what": "Dusk head-down tending eggs (photo)"
   },
   {
    "when": "1 Jan 2027 ~10:30–10:40",
    "what": "Dusk recess (approx times); battery swap deferred — camera above nest, plan added in 17.1.4.1"
   },
   {
    "when": "1 Jan 2027 10:53–13:36",
    "what": "Egg-rolling 10:53; Dusk in nest 13:14; tentative Kestrel calls; two blackbirds by shed ~13:34; Dusk off nest ~13:36, pair likely together — chick not yet confirmed out"
   },
   {
    "when": "1 Jan 2027 13:45",
    "what": "Dusk back in nest; recess at least ~12 min (off by ~13:33) — chick still not confirmed out"
   },
   {
    "when": "1 Jan 2027 13:59",
    "what": "Blackbird heard (Henry; which bird not identified) — chick still not confirmed out"
   },
   {
    "when": "1 Jan 2027 14:02–15:02",
    "what": "Blackbird heard 14:02; Dusk in nest 15:02 on CCTV and itched herself — chick still not confirmed out"
   },
   {
    "when": "1 Jan 2027 ~15:13–17:18",
    "what": "Tentative egg-roll ~15:13; itching + feather 15:17; camera batteries swapped ~15:34 in a Dusk recess, camera online, Dusk back ~15:45; Kestrel + kookaburra heard 16:30; blind scare ~16:54, Dusk back 17:00; no Dusk at 17:18 check — chick still not confirmed out; Next Hatch Predictor added in 17.1.6.1"
   },
   {
    "when": "1 Jan 2027 ~17:27–17:51",
    "what": "Blackbirds everywhere ~17:27, one scurried from bushes; nest empty 17:31; Dusk back by 17:51, chirping heard before she reached the nest — chick still not confirmed out; Fluid interactions added in 17.1.7.0"
   }
  ],
  "next": [
   {
    "when": "Hatch days 1–3 Jan",
    "what": "Log shell split, chick out, first cheep, first feed — exact times, seeded same day"
   },
   {
    "when": "Nestling stage",
    "what": "Chick cards, growth milestones, feeding rhythm from Henry’s logs only"
   },
   {
    "when": "11 Jan",
    "what": "Surfers Paradise trip overlaps fledging window — pre-trip summary, honest gap-marking"
   },
   {
    "when": "13–17 Jan est.",
    "what": "Fledge watch: wing exercises, nest-edge perching, first flight, ground fledgling"
   },
   {
    "when": "After fledging",
    "what": "Season storybook + second-brood watch in the staghorn fern"
   }
  ],
  "note": "Which numbered egg (1, 2 or 3) is the bottom cracking egg is unknown and stays unknown until evidence says otherwise."
 }
};
