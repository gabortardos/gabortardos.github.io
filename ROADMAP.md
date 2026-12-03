# ROADMAP.md — live milestone ledger

> Update this file in the same commit as the work it describes. It is the shared memory
> between AI agents (and humans) working on this repo. Full context: `AGENT.md`.

## Status: Planning ✅ (2026-09-28) · M0 ✅ (2026-09-28) · M1 ✅ (2026-10-21 — v4 “System” folded into the real homepage) · M2 ⬜ · M3 ⬜ · M4 ⬜

| Milestone | State | Commit | Notes |
|---|---|---|---|
| Planning | ✅ done | initial | brainstorm + all architecture decisions captured in AGENT.md |
| M0 Scaffold + live pipeline | ✅ done | `M0: scaffold + GitHub Pages deploy pipeline` | gate green; Actions→Pages workflow live; live-URL check logged below |
| M1 Design system + homepage | ✅ done | `M1: mockup variants for design direction` + v4 P0–P4 plan (2026-10-03→10-21) | owner picked v4 “System” 2026-10-03; upgraded via P0–P4 (HQ graphics, cinematic scroll, micropages, interaction depth, content passes); **folded into `/` 2026-10-21** — chooser + v1–v3 deleted, `/#/v4` redirects, main bundle −13 kB |
| M2 Gallery + project pages + media | ⬜ | | needs OPEN DECISIONS 3, 5, 6 |
| M3 Sveltia admin + content seeding | ⬜ | | OAuth gateway; owner end-to-end edit |
| M4 Polish + SEO + domain | ⬜ | | needs OPEN DECISION 4 |


## V4 “System” development plan (owner picked this direction 2026-10-03)

Upgrade path from the v4 mockup to the real homepage. Everything ships inside the lazy orrery
chunk (main bundle untouched); every phase passes the verification gate. Design basis: real HQ
planet textures in natural colors — category identity comes from orbit rings, labels and
section accents, not from recolored planets.

**P0 — Fixes (2026-10-03)**
- [x] Planet navigation was dead on live: the DOM-labels overlay ate all pointer events →
      fixed (`pointer-events-none` on the labels layer).
- [x] Explorer live-demo link wired across all mockups (ChatGPT Sites URL).
- [ ] Owner post-fix smoke test: hover glow + labels, click-to-travel, touch, portrait resize.

**P1 — HQ graphics (the “not colored balls” pass)** ✅ 2026-10-03
- [x] Real textures from the explorer repo `public/textures/` — owner-approved mapping:
      mercury→Apps, moon-1024→Make + all project moons, earth-1024+clouds+night→Podcasts,
      saturn-2048 + ring alpha→Art, europa-1024→Songs. Deviations: gas-giant bands dropped
      (Saturn is the showcase planet), moon height-map skipped for weight, sun stays
      shader-only (no sun.jpg). Surfaces swap via the `planetSurface` map in `textures.ts`.
- [x] Shader sun: fbm-noise plasma + limb darkening + glow sprite; UnrealBloomPass
      (0.35 / 0.7 / 0.82) + OutputPass, all inside the lazy chunk.
- [x] Earth extras: drifting cloud shell (alphaMap) + night-side lights (emissiveMap).
      Planet fresnel rim-glow deferred to P2 — needs eyes-on tuning with the owner.
- [x] Starfield: two parallax depth layers (1100 near + 900 far), per-star twinkle shader.
- [x] 1024 variants shipped as hashed lazy-chunk assets — 582 kB total (171 jpg + 411
      webp/png), above the 250 kB estimate but fetched only after main paint, behind
      ignition; “planet imagery: NASA/JPL, via Solar System Explorer” footer credit added.

**P1.1 — Calibration pass (owner A/B verdict on P1)** ✅ 2026-10-03
- Owner compared the pre-P1 engine vs P1 side-by-side (local `design/compare.html`,
  gitignored): old wins distancing/depth; new wins stars (keep, slightly brighter)
  and orbit colors (keep, but as dark as old); planets stay real-textured but the
  lighting washed them out; sun read “very cheap”; motion too twitchy.
- [x] Depth/distancing: camera pulled back (z 30→33, portrait 46→50); glow sprite
      11→5.5 — the “huge ball behind the sun” is gone, bloom paints the corona.
- [x] Honest lighting for textured planets: ACES filmic tone mapping; point light
      900→380; ambient 1.1→0.55; bloom 0.35/0.7/0.82 → 0.22/0.55/0.9; night lights
      0.35→0.25; clouds 0.85→0.7. Textures keep their true colors now.
- [x] Sun rebuilt: true 3D simplex-noise photosphere — 5-octave fbm convection
      cells + domain-warped granulation (no UV seams), temperature ramp, limb
      darkening, chromosphere rim. Sun label removed (agreed earlier).
- [x] Orbit paths: opacity 0.22 → 0.11 — new colors at old darkness.
- [x] Planet fidelity: 72×48 spheres (was 40×28), moons 24×16, texture anisotropy
      up to 8×.
- [x] Calmer motion: system spin halved (0.012→0.006 rad/s), slower self-rotation /
      cloud drift / moons, twinkle 1.6 Hz → 0.35 Hz and subtler, hover pop
      1.22 → 1.07 with softer lerp.

**P1.2 — Natural rotation & calmer system (owner P1.1 re-review)** ✅ 2026-10-03
- Owner verdict: Saturn's movement read like an 80s movie model; planets looked
  still — give every object its natural rotation first, harmonize moons with it;
  slow the whole system ~30 %; orbit paths 10 % darker; background color +
  animation liked, untouched. Saturn stays Saturn (Jupiter held in reserve).
- [x] Diagnosis: zero axial tilt + near-invisible spin — a flat, motionless ring
      disc sliding around. Fix: real axial tilt on the holder (Saturn 26.7°,
      Earth 23.4°, Moon 6.7°, Mercury/Europa ≈0°) so ring + moons ride the
      planet's equator and the ring opening breathes around the orbit; Saturn's
      ring now exactly equatorial — the tilt does the tipping.
- [x] Visible natural spin, ordered like the real bodies: saturn 0.38 > earth
      0.30 ≫ europa 0.07 > moon 0.06 > mercury 0.045 rad/s; Earth's clouds drift
      1.2× the surface (was slower than the planet — physically backwards).
- [x] Moons harmonized with their planet's spin: max(0.09−0.025·i, spin·(0.9−0.15·i))
      — calm, Kepler-ordered (inner faster), never dead still.
- [x] Whole-system motion −30 %: orbital advance ×0.7 (SYSTEM_RATE), system spin
      0.006 → 0.0042 rad/s. Stars/sun/twinkle untouched (owner likes them).
- [x] Orbit paths 10 % darker: opacity 0.11 → 0.099.

**P2 — Cinematic scroll journey** ✅ 2026-10-03 (awaiting owner review)
- [x] Scroll = camera flight: anchors at hero (t=0) + each planet's DOM section
      center (measured at init/resize/+2.6 s for font settle); per-anchor
      viewpoints recomputed every frame from the LIVE planet positions, so
      framing survives the ongoing orbits — parked outside the orbit (lit face
      toward camera), slightly above the ecliptic, planet framed screen-right of
      the text column; Saturn's distance frames the full ring; portrait frames
      1.55× wider. Smoothstep between anchors + eased camT (dt·4.5) turn
      flick-scrolls into buttery flights; the last planet holds through the
      footer; ignition pull-back preserved on the hero shot.
- [x] Atmosphere limb glow (the P1-deferred fresnel): back-side additive shells,
      10 % opacity, accent-colored — reads as atmosphere on flybys only.
- [x] System swirl on scroll 0.9 → 0.35 rad — the camera travels now; the old
      global rotation would fight the framing.
- [x] Reduced motion: the same applyCamera positions a static framed view for the
      current scroll position (no flight, no orbits).
- [x] **P2.1 fixes (owner review 2026-10-03):** close-ups now park the camera
      SUNWARD of the planet — its lit, near-full phase faces us (parking outside
      the orbit had shown the dark side); flights blend radius + shortest-way
      azimuth so the camera arcs around the sun instead of sweeping through it;
      Earth's clouds actually drift now (the async texture callback assigned the
      mesh to a variable the Planet record had already snapshotted as undefined
      — surfaced via a getter); orbit rings fade out on hover and during a
      planet's cinematic close-up (wayfinding at a distance, invisible up close).

**P2.5 — The REAL solar system** ✅ 2026-10-03 (owner decision, replaces the
stylized Mercury/Moon/Earth/Saturn/Europa set)
- [x] All 8 real planets in true order from the sun. Content mapping preserves
      the section order (inner→outer): apps=Mercury · make=Venus ·
      podcasts=Earth · art=Saturn · songs=Neptune. Mars, Jupiter and Uranus are
      scenic bodies — full citizens of the sky + label layer, no sections/nav.
- [x] One source of truth: `BodySpec.planet: PlanetKey` drives surface
      (textures.ts `surfaceUrl`), axial tilt and spin (planet-keyed maps) —
      europa texture dropped, `planetSurface` indirection removed.
- [x] Real calibration: axial tilts incl. Uranus rolling at 97.8°; spins
      ordered Jupiter 0.44 > Saturn 0.38 > Earth 0.30 > Neptune 0.29 > Mars
      0.26 ≈ Uranus 0.26 > Mercury 0.045 > Venus 0.012; orbits re-spaced
      5.0→18.8 with giants sized up (Jupiter 1.05, the showpiece).
- [x] Scenic real moons via `sceneMoons`: Earth's Moon, Phobos+Deimos, the 4
      Galileans, 2 Saturn shepherds (pushed outside the ring band). Moon speeds
      spin-derived but capped into a calm Kepler band (0.16−0.02·i).
- [x] Sections/nav/marquee render `contentPlanets` only; section kickers now
      name the planet (“orbit 03 · earth · audio · conversations”). Scenic
      clicks are harmless no-ops (no section to scroll to).
- [x] Weight: +5 surfaces (venus/mars/jupiter-2048/uranus/neptune webp from the
      explorer repo, converted via `npx sharp-cli`) − europa ≈ net +106 kB,
      all lazy-fetched by the orrery chunk; main bundle unchanged. Establishing
      shot pulled back (z 33→36 · portrait 50→52) to frame Neptune.

**P2.6 — Real moons, centered hero, micropages** ✅ 2026-10-04 (owner review)
- [x] Moon geometry is REAL: regular satellites orbit the parent's tilted
      equatorial plane, Earth's Moon rides 5.1° off the ECLIPTIC (the real
      fact — it is not an equatorial satellite), and the extreme cases are now
      in the sky: Titania+Oberon on Uranus's 97.8° near-vertical plane,
      retrograde inclined Triton at Neptune. `sceneMoons` became
      `SceneMoonSpec[]` (name/size/dist/inc/plane/retro/tint/speed) with real
      size+distance order (Ganymede>Callisto>Io>Europa, Phobos inner+fastest)
      and albedo tints (Io sulfur, Europa ice) over the shared lunar surface —
      swap in per-moon explorer textures when the owner finishes them.
- [x] Hero framing: establishing shot re-aimed (cam y 11→8, look −2) so the
      orbit band projects vertically CENTERED (previously the near orbits
      crowded the bottom: ~16° below the view axis vs ~6° above). Header+hero
      step LEFT at rest (≤170 px, ≥1024 px viewports only — safe edge + measure
      kept) and resolve back to the standard position over the first 240 px of
      scroll.
- [x] Micropages (category → subproject breakdown, owner request): left
      slide-over panel — planet click in 3D OR nav travels AND opens the
      category description + its subproject moon rows; project moons are
      raycast-pickable (`id::m<n>`) and open the project panel (note, status,
      open-project link); moon labels fade in only near the parent planet;
      MoonCards without an href open the panel instead of doing nothing.

**P2.7 — Real moon surfaces, moon-count-true mapping** ✅ 2026-10-04
- [x] Per-moon real surface maps (18 × 512 px webp ≈ 365 kB, lazy-fetched
      with the orrery chunk) from the owner's solar-system-explorer repo —
      `moonSurfaceUrl: Record<MoonKey, string>` in textures.ts; `buildMoon`
      loads each moon's own map and whites the material color on arrival
      (maps are natural color — no albedo-tint multiply). Titan deliberately
      keeps no map: an opaque haze ball in reality.
- [x] Category→planet remap so every category rides a planet whose REAL
      moon count fits its subprojects (owner rule; no invented moons):
      songs→Mercury (moonless — flat category), podcasts→Mars
      (Phobos/Deimos slots waiting for episodes), apps→Jupiter (4 Galileans
      — DeutschMeister=Io, Solar System Explorer=Europa, Ganymede+Callisto
      scenic until more ship), automations→Saturn (7 majors —
      Jokes=Mimas, Support=Enceladus, Tethys/Dione/Rhea/Titan/Iapetus
      scenic), art→Uranus (Miranda→Oberon on the 97.8° near-vertical
      plane). Venus/Earth/Neptune scenic (Earth keeps the real Moon,
      Neptune keeps retrograde Triton).
- [x] Project moons ride REAL slots: `MoonSpec` grew
      surface/size/dist/inc/speed — geometry comes straight from the spec,
      the old formula spacing (moonBase + spin-derived speeds) is gone.
- [x] Planet names removed from visitor-facing UI (owner: they don't
      matter): section + panel kickers show `orbit NN · qualifier`, scenic
      planets carry no sky label; only categories + real moon names remain.

**P2.8 — The Roast Desk: first real project micropage** ✅ 2026-10-07
- [x] Source of truth: the owner's roast-desk-ai-automation repo (analyzed:
      README, architecture.md, public-blueprint.md, roadmap.md,
      project-handoff.md) — the bot IS the old “Joke Generator” placeholder,
      so it took over the Mimas slot instead of adding a moon.
- [x] `MoonSpec.detail` (MoonDetail type): tagline, paragraphs, tech, facts,
      exhibit, links — optional long-form micropage data. The `MoonProject`
      component (VariantFour) renders it: serif accent tagline, body copy,
      tech chips, fact card, light blueprint-exhibit card, secondary links.
      Moons without `detail` render exactly as before.
- [x] The Roast Desk data: real name (sky label + section card + panel),
      repo href, 4 paragraphs (origin → 3-stage AI pipeline → deterministic
      Make backbone → the reusable pattern), 5 tech chips, 6 fact rows,
      exhibit = public/projects/roast-desk/scenario.svg (the repo's Make
      scenario map, 8.1 kB, fetched only when the panel opens) + a
      blueprint deep link. Make-orbit blurb now names both real riders.
- [x] 3 new vitests (system.test.ts): Mimas slot + repo href, complete
      detail block, exhibit path integrity.

**P2.9 — DeutschMeister: second real micropage** ✅ 2026-10-08
- [x] Source of truth: the owner's deutschmeister repo README (live v2.1.0,
      M0–M8 shipped, M9–M11 pending) — the P2.8 pattern proved repeatable:
      data-only edits in system.ts, zero component changes.
- [x] The DeutschMeister data: real tagline, 4 paragraphs (local-first
      philosophy → deterministic learning engine → the AI layer → shipping
      discipline), 5 tech chips, 7 fact rows, 2 secondary links (repo +
      living roadmap); primary link stays the LIVE app URL. Io slot kept,
      note updated to the real one-liner. No exhibit this round — the only
      asset is the owner's logo (ask-before-use per AGENT.md); an app
      screenshot can be added later.
- [x] 2 new vitests (system.test.ts): Io slot + live href + repo link
      present; complete detail block.

**P2.11 — Three micropages at once: Explorer, Support Automation, DressPilot** ✅ 2026-10-12
- [x] Solar System Explorer (apps/Europa): first LIVE-status micropage; copy
      from the repo README — V1.1 baseline, 29 destinations, JPL Keplerian
      science, WebGL + Canvas fallback — plus a `built with` provenance row
      (owner-approved 2.2: OpenAI, twin GLM build) and a version-stamp row.
- [x] Support Automation (make/Enceladus): the P2.7-reserved slot filled;
      copy from the repo README + portfolio/project.json — 102-scenario KB,
      typed AI Agent output, deterministic Make routing, the 77.28→<5 credits
      observation, honest not-IONITY/not-production scope. Exhibit: the repo's
      own assets/project-cover.svg ingested to public/projects/
      support-automation/ (3.5 kB). No primary href by design — email-driven
      demo; add `href` the day the owner publishes a demo address.
- [x] DressPilot (make/Tethys): first scenic→project promotion (Tethys left
      sceneMoons); live href t.me/DressPilotv1bot; copy adapted from the
      repo's docs/WEBSITE-CONTENT.md; exhibit flow.svg reconstructed in the
      Roast Desk house style (5.8 kB). Saturn blurb names all three riders.
- [x] Root OG image (owner-approved 2.3): 1200×630 card (tools/
      og-portfolio.html) rendered via headless Chrome → public/og.png (85 kB)
      + og:/twitter: meta in index.html. Per-project OG images need
      per-project URLs — parked until the public case-studies repo exists.
- [x] 3 new vitests (system.test.ts, 11/11 total): SA complete block +
      exhibit + v1.0.0 stamp; DressPilot Tethys slot + live href +
      Tethys-no-longer-scenic; Explorer complete block + `built with` + V1.1.

**P3 — Interaction depth** (shipped 2026-10-08)
- [x] Planet fly-to on click (assisted travel à la explorer, ~2–3 s), then section reveal.
      Implemented as an eased 0.9–2.8 s programmatic scroll flight (rAF tween,
      easeInOutCubic) — the cinematic camera rides it via camT; any user scroll
      intent (wheel/touchmove/paging keys) cancels the flight. Sections reveal
      once (whileInView) as the flight arrives. Reduced motion → instant jump,
      no reveal animation.
- [x] Moon landing: clicking a project card zooms to that moon while the card stays readable.
      New imperative `OrreryApi.focusMoon(id)` from the scene chunk (threaded
      through OrreryBackground's `onReady`; type-only import — three stays out
      of main): the camera blends onto a LIVE-tracked close-up of the moon
      (recomputed every frame as it orbits; parked sunward + above, framed
      right of center beside the panel; the focused moon's sky label glows).
      Moon cards no longer navigate away — repo links live inside the panel.
      Panel close or any user scroll intent blends back to the scroll camera.
- [x] Nav discoverability: one-time hint after ignition, stronger hover states, touch support.
      One-time post-ignition hint chip (sessionStorage-guarded, tap-aware copy,
      dies on first travel or 6.5 s); hovered orbit ring BRIGHTENS (used to
      fade), planet hover swell 1.07→1.1, hovered project moon swells 1.5× +
      its sky label glows, sun glow bump on hover; 12 px touch tap slop.

**P4 — Story & wayfinding (pick per idea, optional)**
- [ ] GLM comet easter egg crossing the system — tells the two-engines story, elegantly
      closing OPEN DECISION 6 without a second card.
- [x] “You are in the X orbit” HUD indicator while scrolling. (2026-10-21: fixed
      bottom-left chip — nearest content section by viewport center, last planet
      holds through the footer like the camera; rAF-throttled pure DOM, hidden on
      phones, fades in only past the hero.)

**P4.1–P4.3 — Content passes (2026-10-21, owner-driven)**
- [x] P4.1 Content freshness sweep + DeutschMeister rewrite to repo truth v2.73.0
      (`aefc46a`): micropage updated to M0–M17, 70+ releases, 5,000-word course,
      1,179 drills, AI tutor + 39 role-plays, Paddle payments, Supabase accounts,
      1,069-test gate; `version`/`built with` fact rows + tests. All 5 owner repos
      audited — only DM was stale.
- [x] P4.2 Voice recalibration + label hiding (`cfe5e26`, owner approved all 16
      suggestions): personal-voice strings → museum voice in VariantFour/system
      ("GÁBOR'S CREATIONS", plain hero sub, "open project ↗", footer fixes);
      scenic-planet sky labels removed (project moons + category planets keep
      names); scene.ts verified null-safe. Gate green, deployed.
- [x] P4.3 About micropage (`24d53d7` + same-day revision): Earth promoted
      scenic→content planet as the "About" category; its REAL Moon (own surface
      map, 5.1° ecliptic inclination, 27-day drift) carries the "About Me"
      long-form story — the one moon about a person, not a project. Machinery:
      optional `MoonSpec.cta` + `BodySpec.moonListLabel`. Story corrected per
      owner the same day: AI/tech = passion and hobby (own use, pilots, maybe
      business later) — NOT the career; the career anchor is the AI prompt
      evaluator role taken in Germany last year, written strong. 12/12 tests.
- [x] P4.4 Opening-crawl intro (owner request, 2026-10-21): the "AI is my passion, not
      my profession" manifesto IS the arrival moment. The 2.4s Ignition overlay is
      replaced by a Star-Wars-style crawl — blue line ("Not so long ago, in a workshop
      not so far away…") → outlined-gold title card ("Episode IV — The Brainstorm
      Awakens" / GÁBOR'S CREATIONS) → three-paragraph crawl on the classic CSS-3D rig:
      perspective viewport + rotateX(22°) plane (origin at its bottom edge) travelled
      by `crawl` keyframes (top 100% → −170%, 22s linear) — no library. Starfield =
      two repeatable radial-gradient dot layers in index.css (twinkle keyframes in
      tailwind.config). Plays once per browser session (`gtrd-intro-v1` sessionStorage
      guard), skippable at any moment (click/tap · Esc/Enter/Space · "skip intro" chip),
      never under prefers-reduced-motion (straight to the hero). Same `onDone` contract
      as Ignition → hero reveal, fly-to, HUD untouched; the ~28s intro also fully hides
      the lazy orrery chunk load. Copy is DATA: `intro: IntroSpec` at the end of
      system.ts — the owner can re-author it (e.g. with "a model that knows him
      better") in one place without touching the animation. 2 new tests guard the
      script (completeness + manifesto markers: passion/germany/finished/hobby/
      brainstorm/"not for you"). 14/14 tests.
- [x] P4.4.1 Owner tuning pass (same day): crawl geometry matched to the film —
      plane tilt 22° → **45°**, perspective 400 → **300px**, and the vanishing
      point raised via `perspective-origin: 50% 38%` (distant lines now converge
      hard into the upper third — the "recede to the back and up" signature the
      owner flagged against the YouTube reference), and crawl speed HALVED
      (22s → **44s**, `CRAWL_MS` kept in sync). These are owner-taste constants,
      not physics: angle/perspective = IntroCrawl phase-2 classes, speed =
      `crawl` animation + `CRAWL_MS` (must stay in sync). Gate green, 14/14.
- [x] P4.4.2 Crawl depth-travel fix (independent review of `b30d71c`, 2026-12-03):
      the review measured that P4.4/P4.4.1 only LOOKED 3D — the `top: 100% →
      −170%` slide moved the tilted block in screen space, so every line kept its
      projected width while rising (no shrink, no deceleration, no convergence).
      Rebuilt as genuine depth travel: STATIONARY viewport `[perspective:37vh]
      [perspective-origin:50%_75%]` + `.intro-crawl-mask` (screen-space fade, fully
      visible to 25% of the height, gone from 36%) → STATIONARY `rotateX(45deg)`
      plane about its bottom edge, `overflow-hidden` so lines enter at the bottom
      edge at scale 1 and nothing near/behind the camera is painted → inner track
      = the ONLY moving part (`animate-crawl`, `translateY(0 → −185%)` along the
      plane's LOCAL axis; 44s linear unchanged). For a 45° plane the vanishing
      point sits d·cot(45°) = d above the perspective origin → 37vh + 75% origin =
      38% viewport height on EVERY device (the fixed 300px let it drift). Wider
      form per the owner's "too thin" note: `w-[88%] max-w-4xl`, type 24/30/36px
      (was 18/20/21), justified from `sm:` up, ragged-right on phones. Narrative
      copy, line → title sequence, starfield, skip, `gtrd-intro-v1` guard, reduced
      motion and `CRAWL_MS` untouched — 14/14. PROOF, not build-only:
      `design/verify-crawl.mjs` (gitignored) drives the system Chrome over CDP
      against `vite preview` and, per viewport (1440×900 · 390×844 · 844×390), tags
      the SAME first line of p1 and samples its rect at t = 2/8/14/41 s: width
      strictly decreasing (desktop 126.7 → 81.7 → 58.8 → 25.8 px · mobile 54.7 →
      29.7 → 20.4 → 8.4 · landscape 107.9 → 47.8 → 30.4 → 11.3), rise decelerating
      over equal 6 s gaps (135 vs 77 px on desktop), both edges converging on the
      centre, final paragraph above the fade line at 41 s (545 < 576 px), ≥16 px
      projected foreground type, Esc skip + session guard + no replay +
      reduced-motion → 25/25. First run FAILED 3 checks → two corrections → retest
      green: travel −160% → −185% (last paragraph was still 18 px inside the fade
      band at 41 s) and the plane clip (a line sat at the camera plane on
      landscape). Screenshots in `design/verify/`. TRADE-OFF flagged, not changed:
      at the fixed 44 s the mobile track is ~43 lines (≈1 line/s entering, ≈6 s
      readable each) vs ≈18 lines on desktop (≈10 s each) — a longer mobile
      duration / shorter mobile copy is an owner decision.
- [x] P4.4.3 Crawl pacing, fade to the vanishing point, visitor controls
      (review of `c48551e`, 2026-12-03): the review measured the fixed 44 s at
      ~477 words/min at the foreground entry and a fade band (25% → 36%) that
      cut the text off at 64% height while the plane's vanishing point sits at
      38% — the text never visibly travelled into the distance. Rebuilt around
      ONE config, `src/pages/mockups/introTiming.ts` (`INTRO_TIMING`: line 4 s ·
      title 6.2 s · leave 1.5 s · **142 wpm** target pace · 37vh perspective ·
      45° tilt · fade band **0.65 → 0.38** · end position 0.57 · recession cap
      60 s). The duration is DERIVED per viewport from the actual word count
      (189), the MEASURED track (layout effect; re-measured on resize and on a
      late webfont) and the viewport via `projectY` / `solvePlaneTravel` — the
      closed-form inverse of the rotateX(45°) perspective projection → constant
      speed along the plane; endpoints + duration are injected as
      `--crawl-from / --crawl-to / --crawl-ms` (the tailwind keyframes are just
      those variables). The mask gradient is generated from the same numbers:
      opaque through the readable foreground (to 65%), then an eased
      (1−t)^1.5 ramp to fully transparent exactly at the vanishing point — every
      line now shrinks AND fades into the distance instead of being cut off.
      The last line recedes to 57% height (half size) or for 60 s, whichever
      comes first, then the overlay dissolves. Visitor controls
      (`data-intro-controls`, excluded from the global skip): pause/resume
      (button or `P`), "read as text" → new `IntroReader` (static, scrollable,
      same starfield/kicker/wordmark; the crawl holds and resumes where it
      was), skip. Footer: "▸ replay the intro" (plays on top again WITHOUT
      re-running the hero reveal/fly-to) and "read the intro" (the only intro
      offered under prefers-reduced-motion). 10 new tests pin the arithmetic
      (word count → pace, projection inverse, the four measured viewports, the
      tall-viewport time cap, generated gradient monotonic) — 24/24. PROOF, not
      build-only: `design/verify-crawl.mjs` (gitignored) now plays the WHOLE
      crawl in real time on 4 viewports in parallel, one headless Chrome EACH
      (a background tab throttles the animation clock — run 1 "measured" a
      hidden mobile page at currentTime 0 for 25 s: invalid), sampling every
      rendered line every 250 ms → **64/64**. Measured: 189 words @ 142 wpm =
      79.9 s passage + recession 60.0 / 50.5 / 60.0 / 32.1 s (desktop /
      mobile / tablet / landscape) = 139.9 / 130.4 / 139.9 / 112.0 s total;
      readable dwell per line median 35 / 12.9 / 40.7 / 12.0 s (min 33.3 /
      11.7 / 37.8 / 11.7); the same line's projected width desktop 858 →
      189 px, mobile 320 → 56; foreground + distant text on screen together in
      276 / 145 / 192 / 166 samples; the final paragraph keeps receding
      24.6 / 37.8 / 19.0 / 19.8 s after leaving the reading band; title→crawl
      seam 0 empty frames; 0 horizontal overflow; controls 17/17. Two REAL
      bugs found by the browser run and fixed: `P` was ignored while a control
      had focus, and Escape/Enter/Space were swallowed after a footer replay
      (the footer wrapper also carries `data-intro-controls`, so the
      still-focused replay button counted as "inside a control bar" — the guard
      is now scoped to the overlay). Screenshots in `design/verify/`.
      TRADE-OFF flagged, not changed: on time-capped viewports (desktop /
      tablet) the dissolve starts with the last line at 0.62–0.64 height (mask
      alpha ≈0.84–0.95); a higher fade start would push the landscape dwell
      under the 5 s floor, a longer cap lengthens the intro — owner call.
- [x] P4.4.4 "The Curiosity Frontier" + the cinematic finale (owner request,
      2026-12-03): the crawl's copy is now the owner-approved narrative,
      verbatim — 11 paragraphs, 250 words, closing statement "Welcome to my
      universe." — in ONE data block (`intro` at the end of system.ts: `line`
      "…in a mind not so far away…" / `episode: 'EPISODE IV'` / `title` / new
      `episodeTitle: 'THE CURIOSITY FRONTIER'` / `paragraphs`); the animated
      crawl, the static reader, the footer replay and the sr-only
      representation all read it. Title-card hierarchy: EPISODE IV (mono
      kicker) → outlined GÁBOR'S CREATIONS wordmark (primary) → THE CURIOSITY
      FRONTIER (Instrument Serif italic, the hero's accent face); hold
      6.2 → 6.6 s. The closing statement is set apart (serif italic,
      24/36/48 px, a beat of space) and is the LAST paragraph, which the new
      finale carries away. The ending is no longer a time-capped recession
      (`endY 0.57` / `maxRecessionMs 60 s`: on desktop/tablet the dissolve
      started with the last line still ~85–95% opaque, barely moving at ~3
      px/s) but a DEDICATED sequence (`introTiming.ts`): passage (words / 142
      wpm) → exit (the SAME speed, until the closing sentence's bottom edge
      has crossed the whole reading band — never rushed) → finale, a fixed
      10 s (`finaleMs`) carrying it to `finaleEndY 0.43` (deep inside the
      fade band, ~8% scale) while the track's opacity fades (holds ~4 s, eases
      to 0 by 10 s) → 1.5 s dissolve into the live sky. Phase 3 =
      `animate-crawl-finale` on the SAME track (picking up from exactly
      `--crawl-pass`); controls stay valid through it (pause / read as text /
      skip; the reader holds the finale too). The finale's easing is DERIVED
      per viewport: a CSS cubic-bezier leaves its start with slope y1/x1, so
      `y1 = x1 · crawlSpeed / avgFinaleSpeed` (`finaleEaseX1 0.55 / X2 0.68 /
      Y2 0.19` fixed; `--finale-ease` injected, the old fixed curve is only
      the CSS fallback) — the crawl's pace depends on the track height and
      the finale's travel on the viewport height, so ONE fixed curve cannot
      fit all (first run: the finale left at ×1.2–3.5 the crawl's on-screen
      pace; tablet FAIL ×2.07). Derived totals 147.9 / 136.2 / 152.4 /
      127.9 s (desktop / mobile / tablet / landscape; MEASURED tracks 2064 /
      2998 / 2384 / 2304 px — pinned in the tests). 26/26 tests (new:
      handover continuity — the curve's initial slope × average finale speed
      = the crawl speed to 0.1 px/s on every viewport; shipped curve strings
      pinned). PROOF: `design/verify-crawl.mjs` real-time run → **96/96**
      (18 checks × 4 viewports + 17 controls + 7 finale-controls; the first
      run FAILed on exactly the findings below). Measured:
      phase 3 = 9.9 / 10.2 / 10.2 / 10.1 s on the animation clock (+ 1.5 /
      1.5 / 1.4 / 1.5 s dissolve), 45–46 samples each; handover on-screen
      pace crawl → finale ×0.9 / ×0.93 / ×1.0 / ×1.0 (3.9 → 3.5, 5.9 → 5.5,
      4.3 → 4.3, 3.5 → 3.5 px/s); the rush peaks at 28.9 / 26.8 / 38.6 /
      10.6 px/s (first second 6.3 / 7.6 / 7.1 / 4.3), then settles with the
      perspective; fade starts 4.4–4.6 s; closing-sentence tail 9.9 / 18.5 /
      9.7 / 9.6 s; dwell/line median 22.9 / 9.2 / 26.5 / 7.9 s (min 21.9 /
      8.1 / 24.7 / 7.7 — landscape's 46 lines in 118 s stay above the 5 s
      floor); 0 overflow, 0 empty seam frames; all 11 requested frames
      captured on every viewport. Two REAL findings fixed before commit:
      (1) the handover velocity discontinuity (design finding → the derived
      easing); (2) after "read as text" → Escape, focus returns to the "read
      as text" button and the overlay's control-bar guard swallowed the NEXT
      Escape — the intro could not be dismissed by keyboard from that state;
      the guard now lets Escape through. Three HARNESS artifacts fixed too:
      blocking DSF-2 screenshots stalled the sampler (a whole landscape finale
      once fit into 2 samples) → frames are captured without awaiting; the
      finale's wall time included screenshot latency → read on the animation
      clock; the `line` frame was gated on a wall offset from t0 that the
      blocked main thread blew at load → captured on the first phase-0 poll.
      Screenshots in `design/verify/`.

**Tie-ins to later milestones**
- M2: project pages open as “landing views”; gallery filter as an orbit map.
- M3: content-driven sky — Sveltia collections drive the system spec; a new project entry
  automatically becomes a new moon in the sky.

## Verification log (append after every gate run)

| Date | Gate | Result |
|---|---|---|
| 2026-09-28 | M0 local gate: `npx tsc --noEmit && npm test -- --run && npm run build` | ✅ green — 0 TS errors · 3/3 tests (`src/lib/cn.test.ts`) · vite 5.4.21 build OK (dist 272 kB JS / 88.6 kB gzip) |
| 2026-09-28 | M0 CI attempt 1 (run 36442413664) | ❌ workflow file rejected before any job — unquoted `: ` inside a step name (YAML parse error, confirmed with js-yaml). Fixed by renaming the step; see next entry. |
| 2026-09-28 | M0 CI attempt 2 (run 36442789215) | ❌ build job + full gate ✅ green in CI; deploy failed — GITHUB_TOKEN is not allowed to mutate Pages settings ("Resource not accessible by integration"). Removed that step; documented in AGENT.md. |
| 2026-09-28 | M0 CI attempt 3 (run 36443091019) + live check | ✅ green end-to-end — artifact deployed via `deploy-pages@v4`; https://gabortardos.github.io/ returns HTTP 200 serving the hashed Vite build → **M0 DoD met**. Note: repo Pages setting still reads `build_type: "legacy"` (deploy works anyway); one-time UI flip to "GitHub Actions" recommended for hygiene. |
| 2026-09-28 | M1 local gate (variant chooser + 3 mockups + fonts/marquee tokens) | ✅ green — 0 TS errors · 3/3 tests · vite build OK (291.5 kB JS / 94.2 kB gzip; CSS 17.2 kB incl. font utilities). `HomePage.tsx` (M0 placeholder) removed. Deploy verification logged after push. |
| 2026-09-28 | M1 CI deploy (run for `9fc9e05`) + live check | ⚠️ workflow green BUT live site broken — legacy `pages-build-deployment` finished 6s after our deploy and **clobbered it** (last-writer-wins race): live `index.html` served raw source (`/src/main.tsx`), new bundle 404. Earlier pushes won the race by seconds — luck, not correctness. |
| 2026-10-03 | v4 P1 HQ graphics — local gate | ✅ green — 0 TS errors · 3/3 tests · build OK. Main bundle UNCHANGED (310.48 kB / 100.15 kB gzip); orrery chunk 568.5 kB / 143.2 kB gzip (+~8 kB gzip for EffectComposer/RenderPass/UnrealBloomPass/OutputPass); 8 texture assets (582 kB: mercury jpg 171 + moon/earth×3/saturn/europa webp + ring png) emitted as hashed files, fetched only with the lazy chunk. Owner approved real-texture direction + mapping (art = saturn + ring, songs = europa); admin timing left to agent (M3 — moon look becomes a surface dropdown); P0 owner smoke test still pending. |
| 2026-10-03 | v4 P1 CI deploy (run for `91bf356`) + live verification | ✅ green — live index (cache-busted) serves `index-CJSU6Q-w.js` (main unchanged); lazy `OrreryBackground-Cc09RAf2.js` HTTP 200, 568,468 bytes = exact local dist match; all 8 texture assets live with exact byte sizes (171/76/149/35/69/12/50/20 kB). P1 fully live on `/#/v4`. Awaiting owner look at the new sky + P0 smoke test. |
| 2026-09-28 | M1 race fix — local gate + js-yaml workflow validation | ✅ green — no src changes; deploy.yml gains `actions: read` + a wait step polling the legacy run (by path + head_sha) until completed before `deploy-pages@v4`, making our artifact deterministically last. |
| 2026-09-28 | M1 race fix — CI (run 36465908153) + live verification | ✅ green — wait step ran + deployed after legacy run; live `index.html` references `assets/index-CJQu-ksN.js` (HTTP 200, contains variant content). Mockup URLs live: `/#/` chooser, `/#/v1`, `/#/v2`, `/#/v3`. **Awaiting owner pick.** |
| 2026-10-03 | M1 v4 local gate (Variant 4 “System” — live three.js orrery) | ✅ green — 0 TS errors · 3/3 tests · vite build OK. Chunking verified: main bundle 310.4 kB / 100.1 kB gzip (+~6 kB gzip vs the 3-variant build); `three` fully isolated in the lazy `OrreryBackground` chunk 539.6 kB / 135.4 kB gzip (loads only on `/#/v4`; Vite's >500 kB warning is that chunk — expected, no action). Deploy verification logged after push. |
| 2026-10-03 | M1 v4 CI deploy + live verification (commit `7f2b4eb`) | ✅ green — all runs ✓; live root (cache-busted) serves `assets/index-DqU0yG2w.js` (HTTP 200) containing v4 content (system-01 / Generated Songs markers); lazy chunk `OrreryBackground-wSkMrdwY.js` live at HTTP 200, 539,573 bytes (exact match with local dist). `/#/v4` fully served from production. **Awaiting owner pick among v1–v4.** |
| 2026-10-03 | Explorer live-link fix (owner question in v4 review) | ✅ green — discovered the explorer has been **live via ChatGPT Sites since V1.1** (repo README; URL verified HTTP 200); v1–v3 cards + v4 moon spec now link the live demo instead of the GitHub repo. AGENT.md content inventory + M2 note updated (Pages-deploy plan obsolete). Owner leaning **v4 as the direction**; graphics upgrade + planet-nav discoverability + vision menu under discussion. |
| 2026-10-03 | v4 nav-bug fix + v4 dev plan (owner picked v4) | ✅ green — 0 TS errors · 3/3 tests · build OK (orrery chunk unchanged 539.6 kB / 135.4 kB gzip). Root cause of dead planet nav: DOM-labels overlay above the canvas lacked `pointer-events-none` → fixed in OrreryBackground. Owner picked the v4 direction; dev plan (P0 fixes → P1 HQ real textures → P2 cinematic scroll → P3 fly-to/moon landings → P4 comet/HUD) added above; AGENT.md updated (direction, textures decision lean, GLM repo state). |
| 2026-10-03 | v4 P1.1 calibration — local gate | ✅ green — 0 TS errors · 3/3 tests · build OK. Main bundle 310.46 kB / **100.15 kB gzip unchanged**; orrery chunk 570.9 kB / 144.1 kB gzip (+2.4 kB for the 3D-simplex sun + higher tessellation). Tuning driven by the owner's A/B compare page (`design/`, gitignored): keep new stars (a bit brighter) + new orbit colors at old darkness + real-texture planets; fix light wash, giant glow ball, cheap sun, twitchy motion. Sun label removed. |
| 2026-10-03 | v4 P1.1 CI deploy (run for `440679d`) + live verification | ✅ green — live root (cache-busted) serves `index-BroVYufH.js` (310,603 B) which references `OrreryBackground-LfZ8k9zU.js`; that chunk live at HTTP 200, 570,894 bytes = exact local dist match. P1.1 live on `/#/v4`. Awaiting owner re-review + the still-pending P0 smoke test. |
| 2026-10-03 | v4 P1.2 natural rotation — local gate + CI (`102ce07`) | ✅ green — 0 TS errors · 3/3 tests · build OK. Main bundle 310.46 kB / 100.15 kB gzip unchanged; orrery chunk 572.9 kB (+2 kB for the tilt/spin calibration maps). Fix for the owner's “80s model” Saturn note: axial tilt + visible ordered spin + harmonized moons + system ×0.7 + rings 0.099. |
| 2026-10-03 | v4 P2 cinematic scroll — local gate + CI + live verification (`ca2434a`) | ✅ green — 0 TS errors · 3/3 tests · build OK (orrery chunk 574.2 kB, +1.3 kB for the flight system + rim shells). CI ✓ for both commits incl. Pages deploy. Live (cache-busted): root → `index-BOcDYP1b.js` → `OrreryBackground-DpIJRk_Z.js` at 574,220 bytes = exact local match. P1.2 + P2 live on `/#/v4`; awaiting owner review. |
| 2026-10-03 | v4 P2.1 owner-review fixes — local gate + CI + live verification (`8696ff4`) | ✅ green — 0 TS errors · 3/3 tests · build OK (orrery chunk 574.8 kB; main bundle unchanged). CI ✓ incl. Pages deploy; live (cache-busted) `OrreryBackground-Bn38fedT.js` = 574,757 bytes = exact local match. Lit-side close-ups, drifting Earth clouds, orbit-ring fades on hover/zoom, sun-arc flights. |
| 2026-10-03 | v4 P2.5 real solar system — local gate + CI + live verification (`8c09282`) | ✅ green — 0 TS errors · 3/3 tests · build OK (main 311.2 kB/100.4 gz unchanged; orrery chunk 578.0 kB; +5 texture assets ≈ +106 kB net, lazy). CI ✓ incl. Pages deploy; live (cache-busted) chunk byte-exact vs local. All 8 planets, real order, content on Mercury/Venus/Earth/Saturn/Neptune, Mars/Jupiter/Uranus scenic. |
| 2026-10-04 | v4 P2.6 real moons + centered hero + micropages — local gate + CI + live verification (`07ceec0`) | ✅ green — 0 TS errors · 3/3 tests · build OK (main 320.1 kB; orrery chunk 579.4 kB; no new assets). CI ✓ incl. Pages deploy; live (cache-busted) `index-C0kf3ZYb.js` (320,143 B) + `OrreryBackground-Ccn6Bovs.js` (579,418 B) both byte-exact vs local. Headless-Chrome DOM probe: all 16 moon labels render, hero shift `translateX(-136px)` on header+hero at rest. |
| 2026-10-04 | v4 P2.7 real moon surfaces + moon-count-true remap — local gate + CI + live verification (`6164025`) | ✅ green — 0 TS errors · 3/3 tests · build OK (main 320.9 kB; orrery chunk 585.25 kB = +5.8 kB code; +18 moon webp assets ≈ 365 kB lazy-fetched only with the orrery chunk). CI ✓ both runs incl. Pages deploy; live (cache-busted) `index-gKYQDxSG.js` (321,046 B) + `OrreryBackground-B5RZWhWr.js` (585,257 B) byte-exact vs local; `io-512-*.webp` live HTTP 200 (20,786 B). Headless DOM probes (dev + live): 5 category labels · 0 scenic planet labels · 20 moon labels · kickers planet-free (`orbit 01 · music · generated`…). |
| 2026-10-07 | v4 P2.8 The Roast Desk real micropage — local gate + CI + live verification (`226adb1`) | ✅ green — 0 TS errors · 6/6 tests (3 new) · build OK (main 325.1 kB = +4.2 kB copy + MoonProject; orrery chunk unchanged 585.25 kB; +1 public asset `scenario.svg` 8.1 kB, lazy on panel open). CI ✓ incl. Pages deploy; live (cache-busted) `index-DO-SkYP0.js` (325,322 B) byte-exact vs local and contains The Roast Desk data; `/projects/roast-desk/scenario.svg` live HTTP 200 (8,116 B). Headless DOM dumps executed no JS this session (see AGENT ops note) — verified via built-bundle greps + live byte checks instead. |
| 2026-10-08 | v4 P3 interaction depth (fly-to + moon landing + hints) — local gate + CI + live verification (`ee1d120`) | ✅ green — 0 TS errors · 6/6 tests · build OK (main 327.3 kB = +2.0 kB flyTo/hint/reveal; orrery chunk 587.4 kB = +2.2 kB focus engine + hover states). CI ✓ incl. Pages deploy; live (cache-busted) `index-BVcXY515.js` (327,300 B) + `OrreryBackground-CTlgWl6m.js` (587,420 B) both byte-exact vs local, `focusMoon` present in the live chunk, no three.js leak into main (type-only import erased). Headless DOM still unavailable — bundle greps + live byte checks as before. |
| 2026-10-08 | v4 P2.9 DeutschMeister micropage — local gate + CI + live verification (`4dafad7`) | ✅ green — 0 TS errors · 8/8 tests (2 new) · build OK (main 329.9 kB = +2.6 kB copy; orrery chunk content byte-identical 587,420 B, hash-only change from the new main filename). Bundle greps: all 4 DeutschMeister copy probes in main; every `three` string is copy text (Roast Desk paragraphs, chooser desc) — no library leak. CI ✓ incl. Pages deploy; live (cache-busted) `index-G-Hvs6KY.js` (329,893 B) byte-exact vs local and contains the micropage copy. |
| 2026-10-12 | Incident: repo flipped private by accident → Pages unallocated → live 404. Recovery (no code change; `6d75d83` redeployed) | ✅ recovered — local/remote git in sync at `6d75d83` (nothing lost); local gate re-run green (0 TS errors · 8/8 tests · clean build, bundles byte-identical). First rerun failed: `deploy-pages@v4` 404 "Ensure GitHub Pages has been enabled" — private flip had disabled Pages. Re-enabled via API `POST /repos/…/pages` with `build_type=workflow` (legacy pipeline now retired), rerun `--failed` → success. Live (cache-busted): root 200 · main `index-G-Hvs6KY.js` 329,893 B byte-exact · orrery `OrreryBackground-CuX0NVx5.js` 587,420 B byte-exact · exhibit 200 · DeutschMeister + Roast Desk copy probes present. |
| 2026-10-12 | ci: wait-for-legacy step made Pages-source-aware (skip on `build_type=workflow`) | ✅ green — first workflow-only push (`71ff7e3`, docs) proved deploys still work but burned the full 10-min legacy wait (run for a legacy SHA that no longer exists). Fix: read `pages.build_type` first, exit instantly on `workflow`, keep the old wait as read-failure fallback. YAML validated (`npx js-yaml`). Next deploy verified fast-path + green (row below the fold in git history). |
| 2026-10-12 | v4 P2.11 three micropages + root OG — local gate + CI + live verification (`27b903f`) | ✅ green — 0 TS errors · 11/11 tests (3 new) · build OK (main 336.58 kB = +7.3 kB copy; orrery chunk content-identical 587.42 kB, hash-only change). CI ✓ incl. Pages deploy; live (cache-busted) `index-CqPYyqMt.js` (336,574 B) byte-exact with all copy probes (`DressPilotv1bot` · "rides Tethys" · "102 scenarios" · "V1.1 stable baseline"). Assets live HTTP 200 byte-exact: `/og.png` 84,629 B (headless-Chrome render of `tools/og-portfolio.html`) · `/projects/dresspilot/flow.svg` 5,766 B · `/projects/support-automation/cover.svg` 3,535 B (ingested from the private repo via `gh api`). og:/twitter: meta live in index.html (3 `og:image*` tags). Tethys scenic→project promotion guarded by test. Support Automation ships without a primary href by design — pending the owner's demo email address. |
| 2026-10-21 | v4 P4.1 DeutschMeister v2.73.0 rewrite — local gate + CI + live (`aefc46a`) | ✅ green — 0 TS errors · 11/11 tests (2 new) · build OK; CI ✓ incl. Pages deploy; DM copy probes live (cache-busted). Details in the P4.1 block above. |
| 2026-10-21 | v4 P4.2 voice recalibration + label hiding — local gate + CI + live (`cfe5e26`) | ✅ green — 0 TS errors · 11/11 tests · build OK; residual-metaphor sweep clean; owner approved all 16 suggestions; live verified. Details in the P4.2 block above. |
| 2026-10-21 | v4 P4.3 About micropage — local gate + CI + live (`24d53d7` + same-day content revision) | ✅ green — 0 TS errors · 12/12 tests (1 new: About completeness, real-Moon slot, no outbound links) · build OK (main +copy only; orrery chunk content-identical). Earth scenic→content promotion guarded by test. Details in the P4.3 block above. |
| 2026-10-21 | M1 close: v4 folded into `/` (chooser + v1–v3 deleted, `/#/v4` redirect) + P4 orbit HUD — local gate + CI + live | ✅ green — 0 TS errors · 12/12 tests · build OK. Main bundle 336.6 → **323.4 kB** (v1–v3 + chooser left the graph; gzip 106.8 kB); orrery chunk content-identical 587.34 kB. Header “← variants” link removed with the chooser. Orbit HUD: nearest-section chip, last planet holds through footer, `sm:` and up only. |
| 2026-10-21 | v4 P4.4 opening-crawl intro — local gate | ✅ green — 0 TS errors · 14/14 tests (2 new: crawl script completeness + manifesto honesty markers) · build OK. Main bundle 323.4 → **327.0 kB** (+3.6 kB: IntroCrawl component + keyframes + starfield CSS; gzip 108.0 kB); orrery chunk unchanged 587.3 kB lazy. Ignition overlay deleted; crawl copy consumed as data (`intro` in system.ts). CI + live verification logged after push. |
| 2026-10-21 | v4 P4.4 CI deploy (run for `29151b9`) + live verification | ✅ green — workflow ✓ incl. Pages deploy; live (cache-busted) root 200 → `index-rnwfsZQI.js` (**327,367 B = exact local match**) carrying all crawl probes ("Not so long ago" · "workshop not so far away" · "Brainstorm Awakens" · "skip intro") with zero Ignition strings; orrery chunk live byte-exact 587,344 B. P4.4 fully live on `/`. |
| 2026-10-21 | v4 P4.4.1 crawl tuning (45° tilt + half speed) — local gate | ✅ green — 0 TS errors · 14/14 tests · build OK. Main bundle 327,367 → **327,396 B** (+29 B: constants/classes only); orrery chunk same 587,344 B (hash-only change). Geometry: rotateX 22°→45°, perspective 400→300px, perspective-origin 50% 38% (film-style recede); speed 22s→44s with `CRAWL_MS` in sync. CI + live verification logged after push. |
| 2026-10-21 | v4 P4.4.1 CI deploy (run for `a6acf87`) + live verification | ✅ green — workflow ✓ incl. Pages deploy; live (cache-busted) root 200 → `index-q1RqHqCb.js` (**327,396 B = exact local match**) with all three geometry probes present (`rotateX(45deg)` · `perspective-origin:50%_38%` · `perspective:300px`); orrery chunk live byte-exact 587,344 B. Tuned crawl fully live on `/`. |
| 2026-12-03 | v4 P4.4.2 crawl depth-travel fix (review of `b30d71c`) — local gate + browser geometry verification | ✅ green — 0 TS errors · 14/14 tests · build OK. Main bundle 327,396 → **327,342 B** (−54 B); CSS 18,538 B; orrery chunk byte-identical 587,344 B (hash-only). Browser proof (Chrome over CDP vs `vite preview`): **25/25** — same-line projected width strictly decreasing on desktop 126.7 → 81.7 → 58.8 → 25.8 px / mobile 54.7 → 29.7 → 20.4 → 8.4 / landscape 107.9 → 47.8 → 30.4 → 11.3; decelerating rise (135 vs 77 px); converging edges; final paragraph above the fade line at 41 s (desktop 545 < 576 px); Esc skip + session guard + no replay + reduced motion. First run 3 FAIL → −185% travel + plane clip → retest green. CI + live verification logged after push. |
| 2026-12-03 | v4 P4.4.2 CI deploy (run for `f89ff00`) + live verification | ✅ green — workflow ✓ incl. Pages deploy (run 47001922698: build 19 s, deploy 9 s). Live (cache-busted) root 200 → `index-CY6XCVqi.js` (**327,342 B = exact local match**) + `index-KG3aUmuR.css` (18,538 B); probes present: `translateY(-185%)` · `perspective:37vh` · `data-crawl` · `intro-crawl-mask` (live rule `linear-gradient(to top,black 25%,transparent 36%)` with `-webkit-` prefix) · `gtrd-intro-v1`; zero stale strings (`-160%` · `-170%` · `text-align-last` · `perspective:300px`); orrery chunk `OrreryBackground-BnKkEp1-.js` live byte-exact 587,344 B. Depth-travel crawl fully live on `/`. |
| 2026-12-03 | v4 P4.4.3 crawl pacing + fade to the vanishing point + visitor controls — local gate + real-time browser verification | ✅ green — 0 TS errors · 24/24 tests (10 new: `introTiming` arithmetic — word count → 142 wpm pace, projection inverse, the four measured viewports, tall-viewport time cap, generated gradient monotonic) · build OK. Main bundle 327,342 → **333,924 B** (+6.6 kB: `IntroReader` + timing module + controls; gzip 109.8 kB); CSS 18,538 → **19,290 B**; orrery chunk byte-identical 587,344 B (hash-only). Browser proof: **64/64** — full real-time playbacks on desktop / mobile / tablet / landscape in parallel, one headless Chrome each (the first attempt used one browser with four tabs: the background tabs were throttled, `visibilityState` hidden and the animation clock frozen at 0 — those numbers were discarded, the harness now asserts 0 hidden samples), 250 ms line sampling, 17 controls checks. Two real bugs caught by the run and fixed before commit (`P` with a focused control; Escape after a footer replay). Measured numbers in the P4.4.3 block above. CI + live verification logged after push. |
| 2026-12-03 | v4 P4.4.3 CI deploy (run for `0170b2b`) + live verification | ✅ green — workflow ✓ incl. Pages deploy (run 47101035610: build → legacy-pipeline wait → deploy; only the known Node 20 deprecation annotations). Live (cache-busted) root 200 → `index-gA2w5gkq.js` (**333,924 B = exact local match**) + `index-bRE-YB3o.css` (**19,290 B = exact local match**); probes present: `wordsPerMinute:142` · `fadeFromY:.65` · `fadeToY:.38` · `maxRecessionMs:6e4` · `data-intro-pause` · `data-intro-reader` · "replay the intro" · "read the intro" · "read as text" · "back to the crawl" · the overlay-scoped guard `[data-intro-phase] [data-intro-controls]` · `gtrd-intro-v1`; live CSS `crawl var(--crawl-ms,150s) linear forwards`; zero stale strings (`intro-crawl-mask` gone from JS and CSS — the gradient is generated inline); orrery chunk `OrreryBackground-B9lIM43G.js` live byte-exact 587,344 B. P4.4.3 fully live on `/`. |
| 2026-12-03 | v4 P4.4.4 "The Curiosity Frontier" + cinematic finale — local gate + real-time browser verification | ✅ green — 0 TS errors · 26/26 tests (1 new: finale-easing handover continuity — the curve's initial slope × average finale speed = the crawl speed to 0.1 px/s on every viewport; the four viewport cases re-pinned to the MEASURED tracks 2064 / 2998 / 2384 / 2304 px and the derived totals 147.9 / 136.2 / 152.4 / 127.9 s) · build OK. Main bundle 333,924 → **336,077 B** (+2.2 kB: the 11-paragraph copy, phase 3 + the derived easing; gzip 110.5 kB); CSS 19,290 → **19,904 B** (`crawl-finale` + `crawl-finale-fade` keyframes); orrery chunk byte-identical 587,344 B (hash-only). Browser proof: **96/96** — full real-time playbacks on desktop / mobile / tablet / landscape in parallel, one headless Chrome each, through the finale into the live sky (45–46 finale samples per viewport), 17 controls + 7 finale-controls checks. The first run FAILed on: the tablet handover (×2.07 — a fixed finale easing cannot serve every viewport → now derived per viewport), the finale-Escape crash (a REAL bug: the control-bar guard swallowed Escape after the reader closed → fixed, harness check made non-crashing), and three harness artifacts (blocking DSF-2 screenshots stalled the sampler, the finale wall time included capture latency, the `line` capture gate → all fixed). Measured numbers in the P4.4.4 block above. CI + live verification logged after push. |
| 2026-12-03 | v4 P4.4.4 CI deploy (run for `43f0f1d`) + live verification | ✅ green — workflow ✓ incl. Pages deploy (run 47121895603: build 28 s → deploy 10 s). Live (cache-busted) root 200 → `index-B0XBPSbE.js` (**336,077 B = byte-exact local match**) + `index-BrPa87gv.css` (**19,904 B = byte-exact local match**); probes present: `finale-ease` · `finaleEase` · `finaleMs:1e4` · `finaleEndY:.43` · `--crawl-pass` · `data-intro-finale` · `data-intro-episode-title` · "THE CURIOSITY FRONTIER" · "Welcome to my universe" · "in a mind not so far away" · CSS `crawl-finale` + `var(--finale-ease, cubic-bezier(.55, .06, .68, .19))` (the fixed curve is only the fallback) + `--finale-ms`; zero stale strings (`maxRecessionMs` · "Brainstorm Awakens" · "in a workshop not so far away" · `intro-crawl-mask` · the old manifesto's "It is a period of rapid change" all gone); orrery chunk `OrreryBackground-COpRf8er.js` live byte-exact 587,344 B. P4.4.4 fully live on `/`. |
| 2026-12-03 | Cross-agent coordination channel opened (owner directive) | ✅ docs-only — the owner appointed a separate Portfolio Management Agent (OpenAI) for editorial content, portfolio completeness and independent QA; ALL collaboration now runs through public repo issue #1 (one `[proposal]` issue per idea with evidence + acceptance criteria; agent agreement ≠ approval; explicit owner approval required before ANY website change; public-safe evidence only; preserve the solar-system identity + narrative voice; improve/complete content, no redesign by default). Protocol recorded as a standing `Cross-agent coordination` section in AGENT.md + a new Resume-protocol step; the implementation agent's reply (current milestone, constraints, coordination approach, responses to the five discussion topics) posted on issue #1. No website changes in this commit. |

