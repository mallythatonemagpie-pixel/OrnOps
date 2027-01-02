/* OrnOps x WeatherOps v16.2.1 — Shared "What's New in This Update" Modal */
(function(){
  'use strict';
  const CURRENT_VERSION = '17.3.8.0';
  const SEEN_KEY = 'suitehub_seen_ver_v1';

  const RELEASES = [
    {ver:'17.3.8.0',date:'Jan 2, 2027',title:"Environmental Monitoring",items:["Environmental Monitoring, Henry: Air quality, UV, humidity and the wider environment around the nest.","Register 52 preserved, chick not confirmed out, install worker kept. Next: 17.3.9.0 Meteorological assurance."]},
    {ver:'17.3.7.0',date:'Jan 2, 2027',title:"Wind Intelligence",items:["Wind Intelligence, Henry: Direction, gusts and flow — gust factor, cool-change shifts, nest exposure.","Huge bug check: history labels fixed, scripts checked, register 52, chick not out, install kept. Next: 17.3.8.0 Environmental Monitoring."]},
    {ver:'17.3.6.0',date:'Jan 2, 2027',title:"Severe Weather Laboratory",items:["Severe Weather Laboratory, Henry: CAPE, CIN, shear and heat intelligence — learning, not warning.","Huge bug check: history labels fixed, scripts checked, register 52, chick not out, install kept. Next: 17.3.7.0 Wind Intelligence."]},
    {ver:'17.3.5.0',date:'Jan 2, 2027',title:"Atmospheric Soundings",items:["Atmospheric Soundings, Henry: Skew-T diagrams and vertical profiles, Henry's upper-air laboratory.","Dusk settled photo 4:43pm logged, register 52, chick not yet out, install fix kept. Next: 17.3.6.0 next Phase 4 release."]},
    {ver:'17.3.4.0',date:'Jan 2, 2027',title:"Numerical Weather Prediction",items:["Numerical Weather Prediction, Henry: model comparison and forecast disagreement, uncertainty instead of one fake-certain line.","Register 51 preserved, chick not yet out, install fix kept. Next: 17.3.5.0 Atmospheric Soundings."]},
    {ver:'17.3.3.0',date:'Jan 2, 2027',title:"Satellite Intelligence",items:["Satellite Intelligence, Henry: VIIRS / IR / MODIS layers, terminator and image-age honesty.","Register 51 preserved, chick not yet out, install fix kept. Next: 17.3.4.0 Numerical Weather Prediction."]},
    {ver:'17.3.2.1',date:'Jan 2, 2027',title:"Install Fix",items:["Chrome install fixed, Henry: real PNG icons now served, so Install should replace Create shortcut.","Dusk back 3:36pm logged, register 51, chick not yet out. Next: 17.3.5.0."]},
    {ver:'17.3.2.0',date:'Jan 2, 2027',title:"Radar Intelligence",items:["Radar Intelligence, Henry: permitted radar layers and precipitation playback, honest timestamps.","Register 50 with Dusk out 3:32pm logged, chick not yet out. Next: 17.3.5.0."]},
    {ver:'17.3.1.0',date:'Jan 2, 2027',title:"Regional Intelligence",items:["Regional Intelligence, Henry: Ballarat, Buninyong and Central Victoria as a first-class region.","Local places, elevation and frost-hollow context. Register 49. Next: 17.3.2.0 Radar Intelligence."]},
    {ver:'17.3.0.0',date:'Jan 2, 2027',title:"Weather Command Centre",items:["Weather Command Centre, Henry: Phase 4 opens. Current conditions, forecast, warnings links and source health at a glance.","Cached weather only, nothing invented; BOM for warnings. Register 49. Next: 17.3.1.0 Regional Intelligence."]},
    {ver:'17.2.9.0',date:'Jan 2, 2027',title:"Wildlife Assurance",items:["Wildlife Assurance, Henry: register counts, dates, duplicates and evidence gaps checked across OrnOps. Phase 3 closes.","Register 49, chick not yet out, camera gap kept as a gap. Next: 17.3.0.0 Phase 4 WeatherOps."]},
    {ver:'17.2.8.1',date:'Jan 2, 2027',title:"Hatch Day Two Logged",items:["2 Jan observations seeded, Henry: camera gap, Dusk 2:24pm, battery swap about 2:52pm, beak in left egg 2:56pm, Dusk back 3:09pm.","Register 49, chick not yet out. Next: 17.2.9.0 Wildlife assurance."]},
    {ver:'17.2.8.0',date:'Jan 1, 2027',title:"Seasonal Intelligence",items:[
      "Seasonal Intelligence, Henry: 2026\u201327 baseline \u2014 first egg 18 Dec, clutch 3, hatch 1\u20133 Jan, fledge 13\u201317 Jan.",
      "Phenology and second-brood tracking; one season is an anecdote until future seasons accumulate.",
      "Searchable historical record browser, genuine records with provenance. Register 43. Next: 17.2.9.0 Wildlife assurance."
    ]},
    {ver:'17.2.7.0',date:'Jan 1, 2027',title:"Acoustic Intelligence",items:[
      "Acoustic Intelligence, Henry: log calls by ear or import a clip (metadata only, audio stays on your device).",
      "Spectrogram with labelled time/frequency axes and a 2 kHz test tone; microphone asks permission and denial is handled gracefully.",
      "Dawn chorus first-song log. No cloud upload, no automatic species ID. Register 43. Next: 17.2.8.0 Seasonal Intelligence."
    ]},
    {ver:'17.2.6.3',date:'Jan 1, 2027',title:'Nest #1 Pair Profiles Ultra',items:[
      'Nest #1 Pair Profiles Ultra, Henry: animated Dusk/Kestrel and relationship map.',
      'Timelines auto-built from genuine register.',
      'Ultra graphics, selection-none, reduced-motion respected. Register 43. Next: 17.2.7.0 Acoustic Intelligence.'
    ]},
    {ver:'17.2.6.2',date:'Jan 1, 2027',title:'Pair & Feed Ultra',items:[
      'Pair & Feed Ultra, Henry: animated Dusk + Kestrel pair view.',
      'Feeding timeline/rhythm from genuine register only.',
      'Ultra graphics, selection-none, reduced-motion respected. Register 43. Next: 17.2.6.3 Pair Profiles Ultra.'
    ]},
    {ver:'17.2.6.1',date:'Jan 1, 2027',title:'Egg Development Studio Ultra',items:[
      'Egg Development Studio Ultra, Henry: 3D-ish candled egg with crack animation.',
      'Day-by-day stages, Egg 1/2/3 genuine dates, predictions labelled.',
      'Ultra graphics, selection-none, reduced-motion respected. Register 43. Next: 17.2.6.2 Pair & Feed Ultra.'
    ]},
    {ver:'17.2.6.0',date:'Jan 1, 2027',title:'Behaviour Laboratory',items:[
      'Behaviour Laboratory, Henry: blackbird ethogram with plain-English definitions.',
      'Daily pattern bins from genuine records, Henry tags and custom behaviours.',
      'Tagging optional, sample sizes shown. Register stays at 43. Next: 17.2.7.0 Acoustic Intelligence.'
    ]},
    {ver:'17.2.5.0',date:'Jan 1, 2027',title:'Feeding Analytics',items:[
      'Feeding Analytics, Henry: two-tap visit log with Dusk/Kestrel/uncertain and food tally.',
      'Intervals and per-adult stats labelled; uncertain excluded per-adult, counted in totals.',
      'Weather correlation-not-causation labelling. Register stays at 43. Next: 17.2.6.0 Behaviour Laboratory.'
    ]},
    {ver:'17.2.4.0',date:'Jan 1, 2027',title:'Brood Intelligence',items:[
      'Brood Intelligence, Henry: Egg/Chick 1/2/3 cards, names when you choose them, firsts log.',
      'Observed milestones split from typical reference; chick not confirmed out, no false attribution.',
      'Fledgling ground-stage guide included. Register stays at 43. Next: 17.2.5.0 Feeding Analytics.'
    ]},
    {ver:'17.2.3.0',date:'Jan 1, 2027',title:'Hatch Watch',items:[
      'Hatch Watch, Henry: permanent hatch instrument — estimated window, evidence timeline and Egg 1/2/3 cards.',
      '08:30 first seen, ~09:06 beak, ~09:12 crack anchors; unknown egg assignments stay unknown, chick not confirmed out.',
      'Add your own hatch evidence notes. Register stays at 43. Next: 17.2.4.0 Brood Intelligence.'
    ]},
    {ver:'17.2.2.0',date:'Jan 1, 2027',title:'Incubation Intelligence',items:[
      'Incubation Intelligence, Henry: attendance sessions, recess lengths and egg-rolling from your genuine register, every stat labelled n=.',
      'Uncertain intervals stay uncertain — gaps shown as gaps, never fake precision. Retrospective 20 Dec–1 Jan included.',
      'Register stays at 43, chick not confirmed out. Next: 17.2.3.0 Hatch Watch.'
    ]},
    {ver:'17.2.1.2',date:'Jan 1, 2027',title:'Deck, nest below + Dusk on abort',items:[
      'Battery Swap Studio scene, Henry: back deck now under the nest, nest clearly below the Blink camera at every angle.',
      'When abort triggers, Dusk flies into view labelled “Dusk returns!” — walk away, next recess.',
      'Ultra graphics, selection fix and exact two-cell procedure kept. Register stays at 43, chick not confirmed out. Next: 17.2.2.0 Incubation Intelligence.'
    ]},
    {ver:'17.2.1.1',date:'Jan 1, 2027',title:'Battery Studio ultra graphics + selection fix',items:[
      'Bug fixed, Henry: dragging the Battery Swap Studio no longer pops up the browser text-selection menu. Reading text still selects normally.',
      'Ultra graphics touch-up: richer light, glass reflections, contact shadows and metallic AA L91 cells on the Blink Outdoor 2K+ scene — still offline, phone-friendly.',
      'Exact two-cell procedure unchanged, register stays at 43, chick not confirmed out. Next: 17.2.2.0 Incubation Intelligence.'
    ]},
    {ver:'17.2.1.0',date:'Jan 1, 2027',title:'Nest Watch 2.0.0.0',items:[
      'Nest Watch 2.0.0.0, Henry: the whole Nest #1 story on one screen. Tap the Nest pill or search Nest Watch overview.',
      'Stage banner first (hatching window, chick not confirmed out), today / this week / season counts, attendance, latest timeline — all from your genuine register, with coverage honesty.',
      'Nest condition log for fern, shade, battery and disturbance notes, plus multi-nest readiness. Register stays at 43. Next: 17.2.2.0 Incubation Intelligence.'
    ]},
    {ver:'17.2.0.0',date:'Jan 1, 2027',title:'Individual Intelligence 3.0.0.0',items:[
      'Phase 3 opens, Henry: Individual Intelligence. Tap the Profiles pill or search Dusk and Kestrel profiles for their own profile pages.',
      'Counts and timelines are auto-built from your genuine register (43 records, tester excluded) — Dusk on/off nest, Kestrel nearby, latest records, no duplicates to drift.',
      'Pair + Eggs tab keeps it honest: which egg is cracking is still unknown and the chick is not confirmed out. Next: 17.2.1.0 Nest Watch 2.0.0.0.'
    ]},
    {ver:'17.1.9.0',date:'Jan 1, 2027',title:'Interface assurance',items:[
      'Phase 2 closes, Henry: Interface assurance. Tap the Assurance pill or search Interface assurance for a live audit of the screen you are on — accessible names, image alt, tap targets, overflow, dialogs, motion settings and register integrity.',
      'Suite-wide fixes underneath: a clear keyboard focus ring everywhere, no sideways scrolling, and reduced-motion stillness. Copy report button if you want the results as text.',
      'Register stays at 43 and the chick is still not confirmed out. Next: 17.2.0.0 Individual Intelligence 3.0.0.0 — Dusk and Kestrel profiles built from your genuine records.'
    ]},
    {ver:'17.1.8.0',date:'Jan 1, 2027',title:'Focus mode',items:[
      'Focus mode, Henry: one thing on screen, everything else quiet. Tap the Focus pill, search Focus mode, or press Shift+F. Esc always exits.',
      'Three presets \u2014 Nest Focus for hatch watch (hatch, predictions, battery, observations), Sky Focus for radar and weather, Study Focus for notes and reference. Other cards tuck away, the toolbar collapses to Focus, and genuine alerts always stay visible.',
      'Optional session timer (15 / 25 / 45 minutes) and a session note saved on this device. Scroll and your note are preserved when you exit. Chick still not confirmed out; register stays at 43. Roadmap: next feature is 17.1.9.0 Interface assurance.'
    ]},
    {ver:'17.1.7.0',date:'Jan 1, 2027',title:'Fluid interactions',items:[
      'Motion upgrade, Henry: springy button press, smooth drawers, palette and dialogs, and cards that ease in as you scroll. Tap the Fluid pill or search Fluid interactions for Off / Soft / Full.',
      'Reduced motion and eco mode keep everything still automatically, and every display mode works with it. A small frame check in the panel shows how smoothly your phone is animating.',
      'Evening logs in the register (43 total): blackbirds everywhere with one scurrying from the bushes ~5:27 pm, nest empty 5:31, and Dusk back at the nest by 5:51 with chirping heard before she arrived. Chick still not confirmed out. Roadmap: next feature is 17.1.8.0 Focus mode.'
    ]},
    {ver:'17.1.6.1',date:'Jan 1, 2027',title:'Next Hatch Predictor',items:[
      'New module, Henry: Next Hatch Predictor in OrnOps under Live Predictions (summary on the launcher, or search Next hatch predictor). Egg 1, Egg 2 and Egg 3 each get a most-likely hatch window with earliest and latest bounds and a confidence grade \u2014 clearly labelled Prediction, not an observation.',
      'Windows use laid 18/19/20 Dec, incubation from 20 Dec, the 1\u20133 Jan hatch window and today\u2019s facts: hatching seen 8:30 am, beak ~9:06, crack 9:12, chick not confirmed out at 5:18 pm. Egg 1 most likely Fri 1 Jan 2:30 pm \u2013 Sat 2 Jan 8:30 am, Egg 2 Sat 2 Jan 2:30 am \u2013 8:30 pm, Egg 3 Sat 2 Jan 2:30 pm \u2013 Sun 3 Jan 8:30 am (Melbourne). Which numbered egg is cracking is still unknown.',
      'Tap signs per egg \u2014 pip seen, crack, chick out, shell removed \u2014 and the windows recalculate; taps are remembered on this device and never written into the observation register. Signs that confirm a hatch and the reasoning are on the card.',
      'Afternoon logs in the register (40 total): tentative egg-roll ~3:13 pm, itching and a feather at 3:17, blackbird from the backyard tree 3:23, camera online with Dusk away ~3:35, no Dusk 3:43, Dusk back ~3:45, in nest 4:27, Kestrel and kookaburra heard 4:30, blind scare ~4:54, back 5:00, no Dusk 5:18. Battery log records the ~3:34 pm Blink swap. Chick still not confirmed out. Roadmap: next feature is 17.1.7.0 Fluid interactions.'
    ]},
    {ver:'17.1.6.0',date:'Jan 1, 2027',title:'Display modes',items:[
      'Four display modes suite-wide, Henry: Midnight, Aurora, Daylight and true-black OLED. Tap the Display pill in the floating toolbar or use the command palette (Display mode).',
      'Optional Auto by Melbourne time: Daylight 7am\u20136pm, Aurora 6\u201310pm, Midnight 10pm\u20135am, OLED 5\u20137am for pre-dawn nest checks. Per-app override if you want one app different. Atmospheric effects adapt to each mode; eco and reduced motion respected.',
      'Afternoon logs in the register: blackbird heard 2:02 pm, Dusk in nest 3:02 pm on CCTV, and Dusk itched herself. Chick still not confirmed out. Roadmap: next feature is 17.1.7.0 Fluid interactions.'
    ]},
    {ver:'17.1.5.3',date:'Jan 1, 2027',title:'Step back from the nest',items:[
      'Battery Swap Studio, Henry\u2019s mounting note folded in: the Blink Outdoor 2K+ sits on its mount above the nest, so slide it off carefully, step back away from the nest to swap the batteries \u2014 never fumble over the nest \u2014 then remount at the same angle as before. Checklist and safety rules say it too.',
      'Blackbird heard at 1:59 pm on 1 Jan is in the observation register (which bird not identified; chick still not confirmed out). Sound effects, exact Blink procedure, go/no-go NO-GO mid-hatch and practice mode unchanged. Roadmap: next feature is still 17.1.6.0 Display modes.'
    ]},
    {ver:'17.1.5.2',date:'Jan 1, 2027',title:'Blink Outdoor 2K+ exact-match Studio',items:[
      'Your exact camera now, Henry: the Battery Swap Studio matches your Blink Outdoor 2K+. Two AA 1.5V lithium cells only (Energizer Ultimate Lithium L91 recommended), NOT four and NOT rechargeable. The generic illustration label is gone.',
      'Exact procedure in the 3D rehearsal and practice mode: watch 2\u20133 minutes, slide the camera off its ball-joint mount, flat opening tool into the notch at the bottom of the back cover and gently pry/twist it off, note +/\u2212 polarity, old pair out, fresh L91 pair in matching +/\u2212 and seated flat, back cover snapped firmly until it clicks (that click is the weather seal), slide back onto the mount, walk away and check the Blink app \u2014 online within about 30 seconds to 1 minute.',
      'Sound effects too, as Henry asked mid-build: synthesized in the browser, no files \u2014 slide-off whoosh, opening-tool pop, snap-click, battery clunks, polarity chime, app beep, success fanfare, gentle abort ticking and timer ticks. Toggle in the Studio, respects mute, volume, eco and quiet hours.',
      'Checklist, go/no-go (still NO-GO mid-hatch), 60s/120s committed timer, recess tracker, battery log, practice grades and the random Dusk-returns abort drill all unchanged. Roadmap: next feature is still 17.1.6.0 Display modes.'
    ]},
    {ver:'17.1.5.1',date:'Jan 1, 2027',title:'Battery Swap Studio',items:[
      'Battery Swap Studio, as Henry asked \u2014 the plan grew a full 3D rehearsal stage in OrnOps. Drag (or arrow-key) to rotate the nest camera above the staghorn nest, hit Exploded view or scrub the slider and the battery door swings open, old AA-style cells slide out and new ones slide in with +/\u2212 polarity glow, door closes, LED blinks. It is labelled an illustration: generic cells, not your exact camera model.',
      'Animated rehearsal: Play walks the whole swap step by step \u2014 watch 2\u20133 minutes, approach quietly, open, old out, new in, close + LED, walk away \u2014 synced to the readiness checklist, with tap-any-step chips, a scrub bar, pause, and the abort path (Dusk returns / 120 seconds) as its own flashing step. Reduced-motion and eco mode get still frames with captions.',
      'Practice mode: a timed tap-through ground rehearsal scored against the 60-second target with grades, your best time remembered, confetti on a clean run \u2014 and a random Dusk-returns abort drill where hitting Abort is the only right move. Checklist, go/no-go, committed timer, recess tracker and battery log all unchanged. Dusk back in the nest at 1:45 pm is in the register too (recess at least ~12 minutes). Roadmap: next feature is still 17.1.6.0 Display modes.'
    ]},
    {ver:'17.1.5.0',date:'Jan 1, 2027',title:'Atmospheric effects',items:[
      'Atmospheric effects: one configurable ambient layer across the launcher, OrnOps and WeatherOps \u2014 floating particles and a soft aurora gradient drifting behind the app, never over your data and never stealing taps. Tap the new Atmosphere pill in the floating toolbar (or search Atmospheric effects) for Off, Soft or Full, remembered on this device. Horizon XR stays quiet.',
      'Weather-reactive tint: when a fresh Buninyong reading is cached, the glow warms on hot days, cools on cold ones, turns misty when humid and drifts faster when gusty. Decoration only, labelled as such \u2014 not weather data, and no new network calls. The cursor aura and existing floating dots are unchanged.',
      'Kind to your phone: particle counts are capped by screen size, the layer stills under reduced-motion or eco mode, pauses when the tab is hidden, and eases off on low battery. Henry\u2019s afternoon observations are in the register too: 10:53 egg-rolling, 1:14 pm Dusk in nest, tentative Kestrel near the trampoline and back bushes, blackbird calls, two blackbirds by the shed, and Dusk off the nest about 1:36 pm with the pair likely together \u2014 tentative wording kept, chick still not confirmed out. Roadmap: 17.1.4.1 Battery Swap Plan completed; next is 17.1.6.0 Display modes.'
    ]},
    {ver:'17.1.4.1',date:'Jan 1, 2027',title:'Battery Swap Plan',items:[
      'Battery Swap Plan, as Henry asked: a proper plan for changing the nest camera batteries, because the camera sits above the nest. In OrnOps under Live Predictions (summary on the launcher): readiness checklist \u2014 batteries in hand, practise the swap on the ground, chick fully out and dry (never mid-hatch), watch 2\u20133 minutes that Dusk is properly gone, quiet approach, abort plan clear.',
      'Go / no-go helper weighs chick status, how long Dusk has been gone, weather and checklist progress, and says plainly GO, WAIT or NO-GO with reasons. Committed timer with countdown ring: target under 60 seconds at the camera, hard abort at 120, haptic ticks at 30, 60 and 120 seconds, Done and Abort buttons that log the outcome.',
      'Recess tracker (tap Dusk left / Dusk back, durations worked out) seeded with today\u2019s genuine recess, left around 10:30, back nearing 10:40, labelled approx; battery log seeded with Henry\u2019s 28 Dec 2026 change, record each new swap. Safety rules on the card: no touching fern or nest, abort and walk away if she returns or alarms. Today\u2019s 9:29 tending photo and the 10:30/10:40 recess are also in the observation register. Roadmap: 17.1.4.0 Dynamic widgets completed; next feature 17.1.5.0 Atmospheric effects.'
    ]},
    {ver:'17.1.4.0',date:'Jan 1, 2027',title:'Dynamic widgets',items:[
      'Dynamic widgets: your dashboards are yours to arrange now. Tap the new Widgets pill (or search Customise widgets) to enter edit mode in the launcher, OrnOps and WeatherOps, then drag cards into your order \u2014 on iPhone press and hold a card first, so scrolling never drags by accident. Move up/down buttons and full keyboard control (arrow keys, Home, End) work too.',
      'Resize any card S, M or L, pin favourites to the front \u2014 pin the hatch card and it stays at the top on your phone through hatching and fledging \u2014 and hide cards you do not need, restoring them any time from the panel. Presets (Focus, Compact, Showcase, Minimal), reset-to-default, and export/import of your layouts as JSON are in the same panel.',
      'Layouts are remembered per app and per device \u2014 your iPhone layout and laptop layout are separate \u2014 and survive updates. Density, adaptive dashboards, Live Predictions and the hatch countdown are unchanged, haptic ticks fire on drags and taps, and reduced-motion or eco mode stills the animations. Roadmap: Dynamic widgets is the current release; next is 17.1.5.0 Atmospheric effects.'
    ]},
    {ver:'17.1.3.8',date:'Jan 1, 2027',title:'Roadmap animations & tapping',items:[
      'The roadmap got a lot more alive, as Henry asked: animated phase timeline with a pulsing current marker, count-up stats, progress bars that draw themselves, springy expand/collapse for phases and releases, tap ripples and press glow, and cards that reveal as you scroll.',
      'More to tap: swipe the phase chips sideways (they snap and centre the current phase), tap a phase to smooth-scroll and flash-highlight it, tap a finished phase for a confetti celebration, tap the hatching egg in the hatch track to wiggle it and cycle the latest genuine nest facts, and star \u2605 any release to pin it as a favourite \u2014 pins are remembered on the device and there is a Pinned filter.',
      'Filtering now animates too, with cards fading/sliding in and survivors gliding to their new spots. Haptic ticks on taps via the existing tactile engine. All motion is transform/opacity-first and switches off completely with reduced-motion or eco mode; layout stays phone-first for iPhone 12 with 44px targets.'
    ]},
    {ver:'17.1.3.7',date:'Jan 1, 2027',title:'Interactive roadmap',items:[
      'The Huge Roadmap is now its own interactive page in the suite, laid out like OrnOps: dark Aurora cards, mint accents, floating dots, phone-first for iPhone 12. Open it from the launcher Roadmap button, the OrnOps quick-bar chip, or Search (command palette) — ornops.pages.dev/roadmap/.',
      'All 12 phases and 88 planned releases (17.1.4.0 Dynamic widgets through 20.0.0.0 Infinity), each expandable with goal, features, acceptance tests and risks. Search, filter by phase, status or track, expand/collapse all — your place is remembered on the device.',
      'It updates itself: done, current and next status plus progress bars are derived live from the current suite version, the hatch special track is highlighted with Henry\u2019s genuine timeline, and the What\u2019s New feed is read live from the suite data. Works offline once visited.'
    ]},
    {ver:'17.1.3.6',date:'Jan 1, 2027',title:'Floating buttons fixed',items:[
      'Floating buttons fixed on iPhone: the Density pill, Search button and Quick Log pill were overlapping on narrow screens because each was positioned on its own. They now live in one stacked toolbar at the bottom corner with proper gaps, safe-area spacing and 44px tap targets, sitting above the phone bottom bar and the install hint.',
      'Verified with bounding-box overlap checks at iPhone 12 size, 360px, 320px and landscape: no floating control overlaps another, and no label is clipped. Desktop layout is unchanged apart from the tidier stack.'
    ]},
    {ver:'17.1.3.5',date:'Jan 1, 2027',title:'Live predictions',items:[
      'Live predictions: a new panel in OrnOps (summary on the launcher) predicting what Dusk and Kestrel may each be doing right now, separately, from the breeding stage, Melbourne time of day and typical blackbird behaviour \u2014 with a confidence level and plain-words reasoning. It updates every minute and is clearly labelled: prediction, not an observation.',
      'The eggs, separately: Egg 1 (laid 18 Dec), Egg 2 (19 Dec) and Egg 3 (20 Dec) each get their own card with age, predicted stage, hatch likelihood and a laid-to-fledging progress timeline. One egg was seen hatching on 1 Jan (beak about 9:06 am, crack line 9:12 am); which numbered egg it is remains unknown and the panel says so.',
      'Weather-aware when a fresh Buninyong reading is cached, graceful offline, and correct after hatching too: chick, growing-chick and fledging-window (13\u201317 Jan) predictions are built in. Predictions are never written into the observation register; Henry\u2019s genuine 1 Jan observations (9:02, 9:06, 9:11, 9:12 am) are seeded once only.'
    ]},
    {ver:'17.1.3.4',date:'Jan 1, 2027',title:'iPhone haptic feedback',items:[
      'Haptic feedback on iPhone: nav taps, buttons, toggles, drawer open/close, command-palette picks and hatch quick-log now give a subtle Taptic tick on iPhone/iPad. iOS Safari has no vibration API, so this uses the native switch tick built into iOS 17.4+ Safari.',
      'Same controls as Android haptics: the Haptic feedback toggle, eco mode, reduced motion and quiet-hours mute all pause it, and rapid taps are throttled so it never machine-guns. On iPhone it is one subtle tick only \u2014 intensity and patterns cannot be controlled there.'
    ]},
    {ver:'17.1.3.3',date:'Jan 1, 2027',title:'iPhone 12 support, Dusk image fixed',items:[
      'iPhone 12 support: safe-area padding for the notch and home indicator, dynamic viewport height so Safari\'s URL bar does not clip the layout, 16px form fields so iOS does not zoom on focus, and 44px main tap targets at phone widths.',
      'Dusk card image fixed: the blackbird artwork is now embedded in the page, so it shows on the live site without the separate image file. Any other missing image is hidden cleanly instead of showing a broken-image icon.'
    ]},
    {ver:'17.1.3.2',date:'Jan 1, 2027',title:'Hero label removed, hatch watch logged',items:[
      'Removed the reference-artwork label from the Project Horizon hero on the launcher, as Henry asked. The artwork itself is unchanged.',
      'Hatch watch logged: Dusk left the nest at 8:39 am and rolled the eggs at about 8:41 am on 1 Jan 2027 (hatching progress not visible) are now in the OrnOps observation register. Seeded once only, existing records untouched.'
    ]},
    {ver:'17.1.3.1',date:'Jan 1, 2027',title:'Hatch logged',items:[
      'Egg hatching logged: Henry\'s 8:30 am 1 Jan 2027 observation (3 eggs, Dusk off nest, hatch window day 1) and Dusk back in the nest at 8:35 am are now in the OrnOps observation register, alongside the 28 Dec observations. Seeded once only, existing records untouched.'
    ]},
    {ver:'17.1.3.0',date:'Jan 1, 2027',title:'Command palette',items:[
      'Command palette: press Ctrl+K (or Cmd+K), or tap the new Search button in the launcher, OrnOps and WeatherOps, to fuzzy-search every real route, tool and action in the app you are in — plus cross-app jumps to the launcher, OrnOps, WeatherOps and Horizon XR. Type a few letters, use the arrow keys and Enter, Esc to close, or just tap a result.',
      'Your favourites and recently visited pages (from the dynamic sidebars) surface first, and the Dusk & Kestrel hatch shortcut is pinned at the top — straight to the estimated hatch countdown and observations, window 1\u20133 Jan 2027. A clear no-matches message shows when nothing fits.',
      'Activating a result clicks the real navigation item, so routes behave exactly as before; focus returns to where you were when you close the palette. Project Aurora, adaptive dashboards, dynamic sidebars, swipe menus, cursor aura and floating dots are unchanged, and Horizon XR stays quiet with no button or panel unless you invoke the palette with Ctrl/Cmd+K. Version markers aligned to v17.1.3.0. No aviation features.'
    ]},
    {ver:'17.1.2.0',date:'Jan 1, 2027',title:'Adaptive dashboards',items:[
      'Adaptive dashboards: card grids on the launcher, the OrnOps overview and the WeatherOps dashboard now adapt their columns and spans to the space actually available — measured from each grid\u2019s real container width, not just the screen — so the same dashboard lays out correctly beside the desktop sidebar and full-width on a phone.',
      'Density: comfortable or compact, automatic by width (compact on phone widths) or pinned with the new Density toggle at the bottom corner, which cycles Auto, Comfortable and Compact and is remembered on this device. Compact fits more columns where there is room.',
      'Priority cards stay prominent: the estimated hatch countdown (window 1\u20133 Jan 2027), nest status and key weather stay full-width and readable on narrow phone widths down to 320px, with no sideways scrolling.',
      'Project Aurora identity, dynamic sidebars, the live estimated hatch countdown, cursor aura and floating dots are unchanged, and Horizon XR stays quiet with no new panels. Version markers aligned to v17.1.2.0. No aviation features.'
    ]},
    {ver:'17.1.1.0',date:'Jan 1, 2027',title:'Dynamic sidebars',items:[
      'Dynamic sidebars: the OrnOps and WeatherOps sidebars (desktop and phone swipe-out drawers) and the launcher navigation drawer now have a filter box at the top — type to narrow the real nav items in place, arrow keys move through matches, Enter opens the first match, Esc clears, and a clear no-matches message shows when nothing fits. Expandable groups open while searching and return to how they were when you clear.',
      'Favourites: every nav item has a star — pin the pages you use most (Dusk & Kestrel watch pages included) and they sit in a Favourites section at the top of the sidebar, saved on this device across reloads. Tap a favourite to jump straight there; tap its star again to unpin.',
      'Recently visited: the sidebar remembers the last pages you opened in each app, newest first, with a Clear button. Stored only in this browser; no observation data is read or changed.',
      'Install on iPhone: proper 180px Apple touch icons, standalone Home Screen metas on every page, and a one-time hint on iOS Safari explaining the manual steps — iOS has no automatic install prompt, so tap Share, then Add to Home Screen. Dismiss it and it stays away for 30 days; it never shows on Android, desktop, or once installed.',
      'Project Aurora identity, the live estimated hatch countdown (window 1–3 Jan 2027), cursor aura and floating dots are unchanged, and Horizon XR stays quiet with no new panels. Version markers aligned to v17.1.1.0. No aviation features.'
    ]},
    {ver:'17.1.0.0',date:'Jan 1, 2027',title:'Project Aurora',items:[
      'Project Aurora: a shared design system across the launcher, OrnOps, WeatherOps and Horizon XR — design tokens for colour, spacing, radius, shadow and typography, an aurora gradient identity (ribbon, soft glow, gradient wordmarks; quiet in XR with no panel over the scene), and consistent card, button and chip styling. Paint only: layouts, swipe-out phone menus and the desktop sidebar are unchanged.',
      'Every Aurora effect is individually configurable in Tester Lab (identity, gradient, card styling, floating dots) and respects eco mode and reduced-motion. The existing cursor aura, atmosphere canvas and floating ambient dots are unchanged — Aurora only adds a hide switch for the dots.',
      'Estimated hatch countdown: the OrnOps hatch card (and a new launcher card) now updates live every second in Melbourne time — countdown to the 1 Jan window opening, day X of 3 with elapsed/remaining time while the window is open, then estimated chick age from the window opening. Clearly an estimate, not a guarantee; Dusk and Kestrel records untouched.',
      'Version markers aligned to v17.1.0.0. No aviation features; no observation data changed.'
    ]},
    {ver:'17.0.0.30',date:'Dec 28, 2026',title:'Release assurance',items:[
      'Phase 1 acceptance pass: every page, nav route and reachable control exercised headlessly at phone and desktop widths, plus boot checks at four widths — no startup or click errors, no horizontal overflow, no duplicate IDs.',
      'Offline shell completed: the launcher service worker now also caches the Horizon stylesheet, the Dusk image and the app icon, so the installed launcher looks right with no connection. All three service workers verified installing, activating and serving their shells offline, including with the optional icon/image binaries missing.',
      'Data verified end to end: the 28 Dec Dusk observations seed exactly once across reloads, the integrity validator passes clean, backup export, wipe and re-import round-trips identically, corrupt-notebook quarantine and recovery work, and TEST records stay separate from genuine records.',
      'Version markers aligned to v17.0.0.30. No new features; Dusk and Kestrel records untouched.'
    ]},
    {ver:'17.0.0.29',date:'Dec 28, 2026',title:'Tester Lab 2.0',items:[
      'Tester Lab 2.0 panel in the launcher quick-jump tile and the OrnOps/WeatherOps settings areas (also from the Tester Lab popover): experimental feature controls for the real existing toggles — Tester Mode, Blind-Watch, Horizon XR link, eco, performance saver, atmosphere FX, cursor aura, ambient particles, 60 Hz cap and sound mute — each labelled experimental/optional, persisted in the existing suitehub_* settings, with a reset-to-defaults button. Horizon XR gets a small diagnostics link only, no panel over the scene.',
      'Read-only diagnostics: suite and per-app release versions, service-worker and cache status with sizes, localStorage usage by key group plus quota estimate, device/viewport/eco/reduced-motion status, and a capped recent-error log (copy/clear) captured from page load.',
      'Separate TEST records: add a sample record that is obviously labelled TEST and flagged tester:true with a tester: ID, so the Data assurance validator counts it separately from genuine Dusk and Kestrel observations and the genuine-only export excludes it; delete-all removes only TEST records, with confirmation.',
      'Version markers aligned to v17.0.0.29. Genuine Dusk and Kestrel records untouched.'
    ]},
    {ver:'17.0.0.28',date:'Dec 28, 2026',title:'Performance',items:[
      'Performance pass: decorative particles, the cursor aura and atmosphere effects now pause completely when the tab is hidden and stop in eco mode or with reduced motion, instead of drawing frames nobody can see. Desktop look is unchanged; small screens get capped particle counts.',
      'Less background churn: the atmosphere canvas no longer reallocates its bitmap every frame, aura/settings panels no longer re-read storage or rebuild unchanged cards on timers, and polling intervals that found nothing to do were removed.',
      'Slider drags (volume, hatch-cam contrast/zoom) coalesce their storage writes and flush on release, and identical preference writes are skipped. Observation data and the notebook save path are untouched.',
      'Version markers aligned to v17.0.0.28. Dusk and Kestrel records untouched.'
    ]},
    {ver:'17.0.0.27',date:'Dec 28, 2026',title:'Data assurance',items:[
      'Data assurance panel in the OrnOps Data centre and Notebook integrity pages: read-only pass/warn/fail checks for record schema, duplicate IDs, date/time sanity, nest/season references and egg/chick counts. Nothing is auto-deleted; only deep-identical duplicate copies can be removed, with your explicit confirmation.',
      'Backups now carry an exported-at time, record counts and a checksum, verified on restore, compare and additive import. Older backups without a checksum still import, and new backups still open in older builds.',
      'If the stored notebook is ever corrupt, a copy is preserved under a timestamped quarantine key, the original is never overwritten, and a recovery notice offers the quarantined data for download.',
      'Genuine and tester-flagged records are counted separately, with a genuine-only export. Version markers aligned to v17.0.0.27. Dusk and Kestrel records untouched.'
    ]},
    {ver:'17.0.0.26',date:'Dec 28, 2026',title:'Tactile experience',items:[
      'Tactile experience: haptics now pause in eco mode as well as reduced motion, and Horizon XR gained the same subtle nav/toggle/confirm buzzes as the rest of the suite (same shared on/off setting).',
      'Sound settings are shared everywhere: one volume and mute, remembered across launcher, OrnOps and WeatherOps, with a Tactile & sound panel in each app\'s settings.',
      'Consistent press feedback and visible keyboard focus rings across all four pages; existing mouse/aura effects unchanged.',
      'Version markers aligned to v17.0.0.26. No observation data changed; Dusk and Kestrel records untouched.'
    ]},
    {ver:'17.0.0.25',date:'Dec 28, 2026',title:'PWA 2.0 & nest observations logged',items:[
      'Progressive Web App 2.0: the suite launcher is now installable with its own offline shell, both apps gained richer manifests with shortcuts, and WeatherOps has proper install icons.',
      'Offline and updates are tougher: a missing optional icon or image can no longer break installation, offline deep links fall back to the cached app, and the launcher offers a reload when a new build is staged.',
      'Nest observations logged into OrnOps at Henry\'s request: Dusk in the nest from 8:16 am, egg-rolling at about 8:49 am, and looking hot at about 8:52 am AEDT on 28 Dec 2026, incubation day 8.',
      'Version markers aligned to v17.0.0.25. Existing observation data is preserved; the three new records are added once only.'
    ]},
    {ver:'17.0.0.24',date:'Dec 28, 2026',title:'Navigation 2.0',items:[
      'Navigation 2.0: WeatherOps sidebar categories now expand and collapse (your choices are remembered), the launcher gains a swipe-out suite menu on phones, and Esc closes open menus everywhere.',
      'Clearer keyboard focus and active-page markers in both sidebars; reduced-motion and eco settings are respected. All existing routes, buttons and swipe gestures unchanged.',
      'Nest log, 28 Dec 2026: Dusk was in the nest from 8:16 am and was seen egg-rolling at about 8:49 am AEDT, incubation day 8.',
      'Version markers aligned to v17.0.0.24. No observation data changed.'
    ]},
    {ver:'17.0.0.23',date:'Dec 28, 2026',title:'Deep bug hunt & interface repair',items:[
      'Whole-hub bug check: every page, nav route and control exercised at desktop and phone widths — no startup or click errors found.',
      'Featured nest clips now show a clear note instead of a broken player when the clip file is not in the build.',
      'Version markers aligned to v17.0.0.23. No observation data changed; Dusk and Kestrel records untouched.'
    ]},
    {ver:'17.0.0.22',date:'Dec 28, 2026',title:'Engineering audit',items:[
      'Phase 1 engineering audit: launcher, OrnOps, WeatherOps and Horizon XR boot-tested at desktop and phone widths with no startup errors or horizontal overflow.',
      'Missing favicon on the launcher and Horizon XR fixed; version markers aligned across both apps.',
      'No observation data changed. Dusk and Kestrel records untouched.'
    ]},
    {ver:'17.0.0.21',date:'Dec 28, 2026',title:'Reliability & field evidence',items:[
      'Four-part release checks and versioned offline dependencies repaired for both apps.',
      'Tester Lab now clarifies which actions are isolated and confirms before resetting logs.',
      'Pair profiles distinguish estimated hatch windows from confirmed observations; missing weather values stay unknown.',
      'Mobile tester controls and XR preview pause improved. Physical device testing remains pending.'
    ]},
                                        {
      ver: '17.0.0.18',
      date: 'Dec 28, 2026',
      title: 'Inline Top-Bar Tester Lab Pill',
      items: [
        'Added an inline Tester Lab pill directly inside the OrnOps top header action bar right beside ↗ WeatherOps, Search Ctrl K, 2026–27 season, and + Log observation (zero overlap).',
        'Switches cleanly between Tester Lab (Normal mode, default OFF on fresh load) and Tester · Active with a glowing amber dot when Tester Mode is enabled.',
        'Popover anchors neatly below the top-bar pill on desktop and wraps smoothly on S23 Ultra (360–412px) while keeping all sidebar buttons and bottom-left safe-area badge fixes intact.'
      ]
    },
    {
      ver: '17.0.0.10',
      date: 'Dec 28, 2026',
      title: 'Normal Mode Default on Startup',
      items: [
        'Tester Lab now starts in Normal mode (data-tester-mode="off", TESTER · LAB pill hidden) by default on fresh load.',
        'Open Tester Lab from the OrnOps sidebar (or window.SuiteTester.open()) and click Enter Tester Mode anytime to enable isolated tester_* sandbox storage and reveal the bottom-left zero-overlap pill.',
        'Retains all v17.0.0.9 safe-area badge fixes, Dusk & Kestrel profiles, 2 GB uploads, 120 Hz smooth display, and unified SFX.'
      ]
    },
    {
      ver: '17.0.0.9',
      date: 'Dec 28, 2026',
      title: 'Zero-Overlap TESTER · LAB Badge Fix',
      items: [
        'Moved the TESTER · LAB pill out of the top-right header corner (where it overlapped + Log observation in OrnOps) into a compact bottom-left safe-area badge with pointer-events: none.',
        'Automatically clears mobile bottom navigation bars on S23 Ultra (360–412px) while keeping Tester Lab controls accessible from the OrnOps sidebar button and window.SuiteTester.open().',
        'Added Enter / Exit Tester Mode toggle inside the bottom-left Tester Lab panel (with ACTIVE / NORMAL status pill), showing or hiding the badge and syncing sidebar status cleanly.'
      ]
    },
    {
      ver: '17.0.0.8',
      date: 'Dec 28, 2026',
      title: 'Tester Lab Sidebar Option & Quick Shortcut',
      items: [
        'Added both Dusk & Kestrel (inline SVG bird icon) and Tester Lab (inline SVG flask icon) directly in the OrnOps sidebar footer beside Horizon XR · VR, WeatherOps, and Suite home.',
        'Clicking Tester Lab opens the isolated Tester Lab panel (auto-closing the mobile drawer on S23 Ultra) with tester_* key count, Open Dusk & Kestrel Profiles shortcut, and Reset Tester Data.',
        'Exposed window.SuiteTester.open() helper while keeping the subtle TESTER · LAB badge pill intact.'
      ]
    },
    {
      ver: '17.0.0.7',
      date: 'Dec 28, 2026',
      title: 'Tester Lab · Dusk & Kestrel Profiles',
      items: [
        'Isolated Tester Lab build with TESTER · LAB pill across all 4 pages, separate tester_* localStorage namespace, Reset Tester Data button, and distinct Tester Lab SW caches & manifests.',
        'Added Dusk & Kestrel Pair Profiles (via #ooQuickBar1516 pill) with bespoke inline SVG silhouettes, real #archive activity, Incubation Day, Avg Return Time, Mate Feedings, Chick Feed Shifts, and Pair Moments.',
        'Side-by-side 2-column bento on desktop/laptop (>=900px) and Dusk / Kestrel / Pair switcher tabs on S23 Ultra portrait (<900px).'
      ]
    },
    {
      ver: '17.0.0.6',
      date: 'Dec 28, 2026',
      title: 'Pre-Heat Advisory (>=32°C) & 24h Sparklines',
      items: [
        'Added automatic dismissible amber Heat Advisory banner in Suite Hub, OrnOps, and WeatherOps whenever Buninyong live/cached temperature or daily max reaches >= 32°C.',
        'Added 1-tap Log Shade Check button inside OrnOps heat banner logging straight to ornops_disturbance_v1516 with SuiteSFX audio confirmation.',
        'Added pure-SVG responsive 24-hour Temperature & Wind sparklines inside WeatherOps #ei162Card (zero external chart libraries).'
      ]
    },
    {
      ver: '17.0.0.5',
      date: 'Dec 28, 2026',
      title: 'Media Filter, Thumbnails & Local Clip Attach Fix',
      items: [
        'Fixed the Media filter in OrnOps so it accurately shows all photo, video, Nest camera, and attached-media records instead of only 2.',
        'Replaced generic egg icons on media rows with real embedded photo thumbnails and crisp Obsidian Glass inline SVG video/photo badges plus Watch / View / Attach status pills.',
        'Added graceful missing-clip handling on both record modals and Featured Nest Clips: shows expected ornops/media/ filename with a 1-tap Choose local file button (up to 2 GB, zero-copy streaming).'
      ]
    },
    {
      ver: '17.0.0.4',
      date: 'Dec 28, 2026',
      title: '120 Hz Smooth Display & Buttery Motion',
      items: [
        'Added shared assets/high-refresh.js detecting actual panel refresh rate (60 / 90 / 120 / 144 Hz+) with Auto, 60 Hz Cap, and Eco modes saved in suitehub_hz_mode_v1.',
        'Normalized cursor halo & aura loops to elapsed delta-time (dt) with GPU translate3d() transforms so 120 Hz+ screens run buttery smooth at exact natural speed.',
        'Scoped will-change strictly to active animated nodes, preserved native momentum scrolling on #ooQuickBar1516, drawers, and modals, and added live Hz readouts in Suite Hub, OrnOps, and WeatherOps.'
      ]
    },
    {
      ver: '17.0.0.3',
      date: 'Dec 28, 2026',
      title: 'Audible Unified Web Audio SFX',
      items: [
        'Added shared assets/sfx.js engine across Suite Hub, OrnOps, and WeatherOps with consistent localStorage keys (weatherops_sfx_v15, suitehub_sfx_quiet_mute_v1 defaulting OFF).',
        'Fixed first-tap suspended AudioContext race by calling resume() synchronously and scheduling notes once active.',
        'Boosted whisper-quiet oscillator gains (0.01–0.025) to crisp, comfortable 0.09–0.15 peaks with smooth attack/decay envelopes, plus a Test Sound button and live AudioContext diagnostic.'
      ]
    },
    {
      ver: '17.0.0.2',
      date: 'Dec 28, 2026',
      title: 'Larger Local Media Uploads (2 GB)',
      items: [
        'Raised local photo & video upload limit from 100 MB to 2 GB across every device (desktop, laptop, tablet, and phone) in OrnOps observation logs.',
        'Streams clips directly via URL.createObjectURL with raw IndexedDB Blob storage (no localStorage or base64 bloat) and exact file size preview.',
        'Graceful QuotaExceededError fallback: oversized clips play seamlessly for your current session instead of crashing or rejecting the file.'
      ]
    },
    {
      ver: '17.0.0.1',
      date: 'Dec 28, 2026',
      title: 'Purposeful Motion & Interaction Polish',
      items: [
        'Added progressive-enhancement motion layer (assets/motion.js + horizon.css) across Suite Hub, OrnOps, WeatherOps, and VR.',
        'Gentle below-the-fold scroll entrances (350–440ms, IntersectionObserver play-once, 55ms capped stagger) keeping above-the-fold headlines & controls immediately visible.',
        'Tactile button/press feedback (165ms) and subtle arrow nudges (3.5px) on desktop hover/focus-visible, fully bypassed under prefers-reduced-motion and Eco Mode.'
      ]
    },
    {
      ver: '17.0.0',
      date: 'Dec 28, 2026',
      title: 'Phase 3 — Cloud Dynamics & Research Analytics',
      items: [
        'WeatherOps Cloud Dynamics Control Strip (Cumulus / Stratus / Cirrus presets, live cloud-cover coupling, NOAA solar/lunar scattering, WebGPU capability pill) keeping GLSL ES 1.00 strictly safe.',
        'OrnOps Research Analytics modal (Analytics chip): live disturbance stats, SVG trigger bar chart, 24-hour diel activity heatmap, Dusk vs Kestrel post-hatch feeding shift counter, and Print Field Monograph.',
        'Strict 3-part SemVer versioning (17.0.0) across all SW caches, manifests, release.json, and update clients.'
      ]
    },
    {
      ver: '16.2.1',
      date: 'Dec 28, 2026',
      title: "What's New in This Update",
      items: [
        "Shared \"What's New\" release modal across Suite Hub, OrnOps, and WeatherOps (auto-shows once per version).",
        "Collapsible history of recent milestones (v16.2.0, v16.1.0, v16.0.9.1, v15.1.11) stored locally with zero network calls.",
        "S23 Ultra safe-area layout (100dvh, 44px Got it button, Light/Dark/Midnight/OLED high-contrast styling)."
      ]
    },
    {
      ver: '16.2.0',
      date: 'Dec 28, 2026',
      title: 'Phase 2 — Observatory & Environmental Intelligence',
      items: [
        'VR Observatory Station selector pills (Nest #1 Beacon, Canopy Wind, Sky & Solar, Night Watch) with offline NOAA sky tinting.',
        'Environmental Intelligence Risk Engine (assets/env-intel.js) with VPD, FFDI proxy, and Heat/Wind/Fire/Nest Comfort pills.',
        'Persisted Eco / Reduced-Motion toggle (suitehub_eco_v1) and cross-device responsive breakpoints.'
      ]
    },
    {
      ver: '16.1.0',
      date: 'Dec 27, 2026',
      title: 'Phase 1 — VR Telemetry & Spatial Audio',
      items: [
        'Floating Atmospheric Telemetry HUD, rotating SVG Horizon Compass, and dynamic Nest #1 Hatch Beacon inside vr/.',
        'Opt-in procedural Web Audio API Spatial Audio Engine (vr/spatial-audio.js, StereoPannerNode, default OFF).'
      ]
    },
    {
      ver: '16.0.9.1',
      date: 'Dec 27, 2026',
      title: 'Slim Deploy & VR Safe-Area Polish',
      items: [
        'Added viewport-fit=cover, 100dvh, and safe-area insets to vr/index.html.',
        'Removed archived qa/ directory from the deploy zip (214 -> 22 runtime files).'
      ]
    },
    {
      ver: '15.1.11',
      date: 'Dec 27, 2026',
      title: 'Quick Bar Flex-Shrink Fix',
      items: [
        'Fixed squished/overlapping pills in #ooQuickBar1516 on Galaxy S23 Ultra with flex: 0 0 auto and smooth horizontal touch scroll.',
        'Tightened purple Nest KPI 2-up card sizing and aligned Day 7/12–14 labeling.'
      ]
    }
  ];

  function injectCSS(){
    if (document.getElementById('wn1621-css')) return;
    const st = document.createElement('style');
    st.id = 'wn1621-css';
    st.textContent = [
      '#wn1621Backdrop{position:fixed;inset:0;z-index:10250;background:rgba(4,9,11,.76);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));box-sizing:border-box}',
      '#wn1621Backdrop.open{display:flex}',
      '#wn1621Modal{width:100%;max-width:520px;max-height:min(86vh,86dvh);display:flex;flex-direction:column;border-radius:18px;border:1px solid rgba(125,225,201,.32);background:rgba(10,22,26,.96);color:#e9f7f3;box-shadow:0 22px 54px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.05);font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}',
      '.wn1621-head{padding:16px 18px 12px;border-bottom:1px solid rgba(125,225,201,.18);display:flex;align-items:flex-start;justify-content:space-between;gap:12px}',
      '.wn1621-badge{display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(125,225,201,.16);border:1px solid rgba(125,225,201,.38);color:#9bf0da;margin-bottom:6px}',
      '.wn1621-title{margin:0;font-size:18px;font-weight:800;letter-spacing:-.01em}',
      '.wn1621-x{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#dff3ee;border-radius:999px;min-width:44px;min-height:44px;font:600 18px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}',
      '.wn1621-body{padding:14px 18px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;font-size:13.5px;line-height:1.5;color:#cde4df}',
      '.wn1621-body ul{margin:6px 0 12px 18px;padding:0}',
      '.wn1621-body li{margin-bottom:6px}',
      '.wn1621-det{margin-top:10px;border:1px solid rgba(125,225,201,.18);border-radius:12px;padding:8px 12px;background:rgba(6,15,18,.6)}',
      '.wn1621-det summary{cursor:pointer;font-weight:700;font-size:13px;color:#b8ddd5;padding:4px 0;list-style:none}',
      '.wn1621-prev{margin-top:8px;padding-top:8px;border-top:1px solid rgba(125,225,201,.12)}',
      '.wn1621-prev strong{display:block;font-size:12.5px;color:#e7f6f2}',
      '.wn1621-prev span{font-size:11px;color:#8bb4ab}',
      '.wn1621-foot{padding:12px 18px;border-top:1px solid rgba(125,225,201,.16);display:flex;justify-content:flex-end;gap:8px}',
      '.wn1621-ok{border:1px solid rgba(125,225,201,.55);background:rgba(125,225,201,.22);color:#fff;border-radius:999px;padding:0 22px;min-height:44px;font:700 14px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}',
      '.wn1621-trig{border:1px solid rgba(125,225,201,.34);background:rgba(125,225,201,.11);color:#d8f3ec;border-radius:999px;padding:5px 11px;font:600 11.5px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap;touch-action:manipulation}',
      '[data-theme="oled"] #wn1621Modal,[data-theme="midnight"] #wn1621Modal{background:#040606}',
      '[data-theme="light"] #wn1621Modal,body.theme-light #wn1621Modal{background:#f7fbfa;color:#102522;border-color:rgba(16,74,65,.24)}',
      '[data-theme="light"] .wn1621-body,body.theme-light .wn1621-body{color:#274440}',
      '[data-theme="light"] .wn1621-det,body.theme-light .wn1621-det{background:#edf5f3;border-color:rgba(16,74,65,.18)}',
      '[data-theme="light"] .wn1621-prev strong,body.theme-light .wn1621-prev strong{color:#102522}',
      '[data-theme="light"] .wn1621-ok,body.theme-light .wn1621-ok{background:#12685a;color:#fff;border-color:#12685a}',
      '[data-theme="light"] .wn1621-x,body.theme-light .wn1621-x{color:#102522;border-color:rgba(16,74,65,.24);background:rgba(16,74,65,.06)}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function buildModal(){
    let bd = document.getElementById('wn1621Backdrop');
    if (bd) return bd;
    const latest = RELEASES[0];
    const prev = RELEASES.slice(1);
    bd = document.createElement('div');
    bd.id = 'wn1621Backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', "What's New in v" + CURRENT_VERSION);
    bd.innerHTML =
      '<div id="wn1621Modal">' +
        '<div class="wn1621-head">' +
          '<div><span class="wn1621-badge">v' + latest.ver + ' · ' + latest.date + '</span>' +
          '<h2 class="wn1621-title">' + latest.title + '</h2></div>' +
          '<button type="button" class="wn1621-x" id="wn1621CloseX" aria-label="Close">×</button>' +
        '</div>' +
        '<div class="wn1621-body">' +
          '<ul>' + latest.items.map(i => '<li>' + i + '</li>').join('') + '</ul>' +
          '<details class="wn1621-det"><summary>Previous releases (' + prev.length + ')</summary>' +
            prev.map(r =>
              '<div class="wn1621-prev"><strong>v' + r.ver + ' — ' + r.title + '</strong><span>' + r.date + '</span>' +
              '<ul>' + r.items.map(i => '<li>' + i + '</li>').join('') + '</ul></div>'
            ).join('') +
          '</details>' +
        '</div>' +
        '<div class="wn1621-foot"><button type="button" class="wn1621-ok" id="wn1621GotIt">Got it</button></div>' +
      '</div>';
    document.body.appendChild(bd);

    function markSeenAndClose(){
      try { localStorage.setItem(SEEN_KEY, CURRENT_VERSION); } catch(_){}
      bd.classList.remove('open');
    }
    bd.querySelector('#wn1621GotIt').addEventListener('click', markSeenAndClose);
    bd.querySelector('#wn1621CloseX').addEventListener('click', markSeenAndClose);
    bd.addEventListener('click', (e) => { if (e.target === bd) markSeenAndClose(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bd.classList.contains('open')) markSeenAndClose(); });
    return bd;
  }

  function open(){
    injectCSS();
    const bd = buildModal();
    bd.classList.add('open');
  }

  function mountTrigger(){
    // Suite Hub status ribbon
    const rib = document.getElementById('statusRibbon1514');
    if (rib && !document.getElementById('wn1621HubBtn')) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'wn1621HubBtn'; b.className = 'wn1621-trig';
      b.textContent = "What's New";
      b.addEventListener('click', open);
      const wb = document.getElementById('wallboardBtn1516');
      if (wb && wb.parentNode) wb.parentNode.insertBefore(b, wb);
      else rib.appendChild(b);
    }
    // OrnOps quick bar (safe with flex: 0 0 auto from v15.1.11)
    const qb = document.getElementById('ooQuickBar1516');
    if (qb && !document.getElementById('wn1621OoBtn')) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'wn1621OoBtn'; b.className = 'oo16-chip';
      b.textContent = "What's New";
      b.addEventListener('click', open);
      qb.appendChild(b);
    }
    // WeatherOps Environmental Intelligence header (zero mobile header crowding)
    const eiHead = document.querySelector('#ei162Card .ei162-head');
    if (eiHead && !document.getElementById('wn1621WoBtn')) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'wn1621WoBtn'; b.className = 'wn1621-trig';
      b.textContent = "What's New";
      b.addEventListener('click', open);
      eiHead.appendChild(b);
    }
  }

  function init(){
    injectCSS();
    mountTrigger();
    setTimeout(mountTrigger, 1200);
    let seen = null;
    try { seen = localStorage.getItem(SEEN_KEY); } catch(_){}
    if (seen !== CURRENT_VERSION) {
      setTimeout(open, 450);
    }
  }

  window.SuiteWhatsNew = { version: CURRENT_VERSION, open, releases: RELEASES };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
