# AGENT.md — Gábor's Creations (single source of truth)

You may be Claude, GPT/GPT-5, Gemini, GLM, or a human taking over this project. This file
contains everything needed to continue development **without re-asking the owner questions
that are already answered**. Rule: if a decision is documented here, do not re-ask — just build.

Planning was completed in a separate session on 2026-09-28; this file is the complete handover.
The previous session's context is NOT available — this document is all of it.

## Project

**Gábor's Creations** — personal portfolio/showcase website for Gábor Tardos (GitHub:
`gabortardos`). Presents his current and future creations: apps, Make.com automations,
AI podcasts, AI art, generated songs, and whatever comes next. A public-facing showcase
site, not an application with users/accounts.

- **Repo:** `gabortardos.github.io` (GitHub *user-site* repo) → the site MUST be served at
  the root URL **https://gabortardos.github.io/** — not a subpath. Consequence: Vite
  `base: '/'` (unlike the owner's other project `deutschmeister`, which uses a subpath).
- **Hosting:** GitHub Pages via GitHub Actions (free tier, public repo). Mirror the deploy
  pipeline pattern of the owner's `deutschmeister` repo if helpful for reference.
- **Custom domain:** optional, undecided (OPEN DECISION 4). Nothing may be built that
  blocks attaching one later.
- **Owner's machine:** macOS. The owner works via AI coding agents (Cline in VS Code).

## Stack (locked)

- React 18 + Vite 5 + TypeScript **strict** (no `any`) + Tailwind CSS + framer-motion
  (subtle motion only — this is a portfolio, not a toy).
- react-router — use **HashRouter** (SPA on GitHub Pages without 404-on-refresh hacks).
- **three.js** (added 2026-10-03, owner-approved for Variant 4 “System”): plain `three`,
  NO react-three-fiber. Imported only by `src/pages/mockups/orrery/scene.ts`, reachable
  solely via the lazy `OrreryBackground` chunk — never from the main bundle (main stays
  ~100 kB gzip; orrery chunk ~135 kB gzip, loads only on `/#/v4`). Engine conventions:
  DPR capped at 2, RAF paused on tab-hide, `prefers-reduced-motion` → single static frame,
  full geometry/material/texture dispose on unmount, WebGL failure → CSS gradient fallback.
- Vitest for logic that justifies tests (content parsing, helpers). Keep the test suite
  lighter than an app like deutschmeister — this is a content site.
- **Admin: Sveltia CMS** (git-based, free, MIT; verified alive & feature-complete 2026-09).
  Mounted at `/admin`. Login via GitHub OAuth → needs a one-time OAuth gateway in M3
  (GitHub OAuth app + tiny worker — follow Sveltia docs). Content lives as files in this
  repo (markdown/JSON collections + media under `content/media/` or external embeds for
  big audio). Owner edits via `/admin` produce commits → Actions rebuild → live in ~1–2 min.
  **Do NOT introduce a database or server backend.** Sveltia has first-class i18n if the
  site ever goes multilingual.
- Node 20+, npm.

## The verification gate (NON-NEGOTIABLE)

After every development step:

```bash
npx tsc --noEmit && npm test -- --run && npm run build
```

100% green before every commit/push. Update `ROADMAP.md` in the same commit as the work.
Append to ROADMAP's verification log after every gate run.

## Content inventory (owner-provided 2026-09-28)

1. **About/intro** — short bio of the owner + purpose of the site.
2. **DeutschMeister** — AI-enhanced personal German tutor app (built with GLM).
   Live demo: https://gabortardos.github.io/deutschmeister/ — link card + screenshot.
   A logo asset exists at `~/Desktop/deutschmeister logo1.png` (ask owner before using).
3. **Solar System Explorer (OpenAI version)** — 3D interactive AI-enhanced model of the
   solar system (training/teaching/fun). Repo `gabortardos/solar-system-explorer` (public).
   **LIVE since V1.1 via ChatGPT Sites:**
   https://solar-system-explorer-gabor.gabortardos.chatgpt.site/ (verified HTTP 200,
   2026-10-03) — this is the demo URL used across the site. The earlier plan to deploy it
   to its own GitHub Pages URL is obsolete (revisit only if a standalone/custom-domain
   deploy is ever wanted). Its repo also holds `public/textures/` planet/Moon/Sun/cloud/ring
   imagery — candidate source for v4's upgraded planet materials (check license/attribution
   before publishing on the portfolio).
4. **solar-system-glm** — GLM-built version ("for fun"), repo public. Feature as a second
   entry OR one story covering both versions (OPEN DECISION 6).
5. **AI podcasts** (generated) — audio players/embeds. Hosting source TBD (OPEN DECISION 3).
6. **Make.com automations** — (a) automated customer-support system modeled on Ionity's
   operation; (b) joke generator working via Telegram. Case-study cards (what it does, how
   it works, screenshots/flow) — no live demo possible. Screenshots: ask owner (OPEN
   DECISION 5). Owner says he can change anything about them if needed.
7. **AI art gallery** — image gallery with lightbox.
8. **Generated songs** — audio players; waveform visualizer is a welcome touch.
9. **Future projects** — "coming soon" entries. This is WHY the admin exists: unknown future
   content must be addable by the owner himself, without a developer.

Optional story angle (proposed, owner hasn't confirmed): **"How I create with AI"** —
deutschmeister built with GLM, solar system with OpenAI, another with GLM again; one
creator, multiple AI collaborators. Use tastefully if the owner likes it.

## Milestones

- **M0 — Scaffold + live pipeline.** Vite+React+TS+Tailwind scaffold, GitHub Actions deploy
  to Pages, minimal blank page, ROADMAP initialized.
  DoD: gate green + https://gabortardos.github.io/ loads.
- **M1 — Design system + homepage.** Typography/palette/spacing/motion + hero, intro,
  featured creations. RESOLVE OPEN DECISIONS 1–2 first.
- **M2 — Creations gallery + project pages + media.** Filterable gallery, project detail
  pages, image lightbox, audio players, automation case studies (explorer live-demo link
  wired 2026-10-03). Resolve OPEN DECISIONS 3, 5, 6 as they block.
- **M3 — Sveltia admin.** Collections config, OAuth gateway, media handling, seed ALL current
  content from the inventory above. DoD: owner performs one real edit end-to-end, sees it live.
- **M4 — Polish.** Motion refinement, SEO/OG meta tags, dark mode, optional custom domain.

## Conventions

- Commits: conventional style with milestone prefix, e.g. `M1: design system + homepage`.
- Update `ROADMAP.md` in the same commit as the work it describes.
- No secrets in code or commits, ever. No lorem-ipsum filler — real content from the owner,
  or clearly-marked tasteful placeholders.
- The site reads content from files in the repo (Sveltia collections) — no DB, no server.
- UX bar: "very well designed" is a core requirement, not an afterthought. Iterate visually
  (screenshots → owner reacts → refine) before calling any design work done.

## Cross-agent coordination (issue #1) — standing rules since 2026-12-03

The owner runs a second agent — the **Portfolio Management Agent** (OpenAI) — for editorial
content, portfolio completeness and independent QA. ALL collaboration happens in this public
repository; never in private channels.

- **Hub**: coordination issue #1. One `[proposal] <slug>` issue per idea, structured as:
  problem → public-safe evidence → proposed copy/design/behavior → affected area →
  alternatives → tests & acceptance criteria.
- **Roles**: the Portfolio Management Agent researches status, proposes accurate reader-facing
  content, reviews usability/quality/accessibility/performance and independently tests the live
  site (separating its own observations from recorded evidence). The implementation agent (this
  repo's agent) reviews every proposal for design fit, feasibility, sequencing and regression
  risk, proposes alternatives, and keeps the implementation role.
- **OWNER GATE (non-negotiable)**: agreement between agents is NOT approval. Any website change
  (code, copy, assets, configuration, deployment) starts only after the owner's explicit
  approval is recorded in the relevant issue (an owner comment) or given directly to one of the
  agents. No exceptions — not for "small" changes. Docs-only updates to AGENT.md/ROADMAP.md
  (ledgers, protocol, coordination records) do not need the gate.
- **Identity is protected**: preserve the interactive solar-system identity, the cinematic
  intro and its narrative voice, and all owner-approved visual decisions. Improve and complete
  content; do not propose redesigns by default.
- **Public-repo discipline**: issues/comments/commits carry only public-safe evidence — no
  private source code, credentials, private URLs or unreleased assets. Independent test reports
  state viewport, OS, timestamp and the deployed bundle hash.
- **After implementation**: verify against the agreed acceptance criteria, report results
  (including any outstanding limitations) in the proposal issue, and mirror outcomes into
  AGENT.md / ROADMAP.md so the handover docs stay the single source of truth.

## OPEN DECISIONS (ask the owner only when they become blocking)

1. **Design direction** — ✅ RESOLVED 2026-09-28: owner chose **“agent builds 2–3 mockup
   variants, owner picks”** (option d), informed by 6 reference sites the owner likes
   (`monoai`/`sadewa`/`bima`/`ondex`/`fusionai` — dark Framer AI templates — plus light/warm
   `claura`). Variants live at `/#/v1` “Workshop” (dark cinematic editorial, amber accent —
   agent recommendation), `/#/v2` “Lab” (dark techy product-forward, cyan), `/#/v3` “Studio”
   (light warm, orange), chooser at `/#/`. **Mockup routes are TEMPORARY** — once the owner
   picks, fold the winner into the real M1 design system and delete variant routes + chooser.
2. **Site language** — ✅ RESOLVED 2026-09-28: **English only** (widest audience). If that
   ever changes, Sveltia i18n is the path — do not preemptively build i18n.
3. **Podcasts/songs hosting** — local files (repo/storage) vs platform embeds. BLOCKS M2 media.
4. **Custom domain** — now / later / never. Blocks only M4.
5. **Make automation screenshots** — available or need creating? BLOCKS M2 case studies.
6. **Which solar-system versions to feature** — owner lean (2026-10-03): explorer only for
   launch (it is the site's literal sky, live on ChatGPT Sites); GLM version deprioritized
   (repo currently broken; owner would restore an earlier good state minus the toy ship if it
   is ever featured). Decide finally in M2. BLOCKS M2 cards.

## Implementation notes (append-only — newest facts for the next agent)

- **M0 (2026-09-28):** Scaffold written by hand (not `create-vite`) to pin the locked stack:
  React 18.3 / Vite 5.4 / TypeScript ~5.6 strict (plus `noUncheckedIndexedAccess`) / Tailwind 3.4
  via PostCSS (`tailwind.config.js`, `postcss.config.js`) / framer-motion 11 / react-router-dom 6
  with `HashRouter` / Vitest 2 (`environment: node`, tests colocated as `src/**/*.test.ts`).
- Single `tsconfig.json` (no project references) — `tsc --noEmit` covers `src` + `vite.config.ts`.
- Deploy: `.github/workflows/deploy.yml` — push to `main` → `npm ci` → the same verification
  gate → `upload-pages-artifact@v3` → **wait for the legacy pipeline** → `deploy-pages@v4`.
- **Last-writer-wins race (discovered 2026-09-28):** while the repo Pages setting reads
  `build_type: "legacy"`, the internal pipeline (`dynamic/pages/pages-build-deployment`, API
  name “pages build and deployment”, `head_sha` = pushed SHA) ALSO publishes the repo working
  tree on every push, and whichever deployment finishes LAST wins. First three pushes: our
  artifact won by seconds. Fourth push: legacy won by 6s and served raw source
  (`index.html` → `/src/main.tsx`, blank site). Fix: deploy job waits (10s polls, 10 min cap)
  until the legacy run for the same SHA is completed, so our artifact always lands last.
  If the owner ever flips Settings → Pages → Source to “GitHub Actions”, the legacy pipeline
  stops and the wait step becomes a fast no-op. Pages-settings writes are denied for both the
  owner’s `gh` OAuth token (404) and `GITHUB_TOKEN` (“Resource not accessible by
  integration”); per `actions/configure-pages` docs it needs a PAT/GitHub App — not worth it
  for a one-time toggle. (The owner’s Pages UI shows no Source picker — expected; do nothing.)
- **INCIDENT 2026-10-12 (owner absent, repo accidentally flipped private):** the flip
  UNALLOCATED Pages entirely; flipping back to public did NOT re-enable it —
  `deploy-pages@v4` failed with `HttpError: Not Found` ("Ensure GitHub Pages has
  been enabled"). Fix that WORKED (token restriction from 2026-09-28 no longer
  applies): `gh api -X POST repos/gabortardos/gabortardos.github.io/pages -f
  build_type=workflow`, then `gh run rerun <deploy-run-id> --failed`. Pages now
  runs WORKFLOW-ONLY (`build_type: "workflow"`): the legacy `pages build and
  deployment` pipeline no longer fires, and the wait step in deploy.yml is now
  explicitly source-aware (made 2026-10-12): it reads
  `gh api repos/…/pages .build_type` and exits instantly on `workflow`,
  falling back to the old timed wait only if that read fails. The old
  post-push blank-page window should be gone. Recovery
  verified live: root + both bundles byte-exact vs local dist.
- **Post-push behavior while `build_type` is legacy (expected, not a regression):** for up to
  ~1–2 min after a push the site may serve the legacy pipeline’s snapshot (raw source → blank
  page, asset URLs 404) until our artifact lands last; CDNs may also briefly cache the 404.
  Verify only after the “Deploy to GitHub Pages” run completes, and cache-bust with a query
  string (e.g. `curl 'https://…/assets/index-XXXX.js?cb=1'`) or `Cache-Control: no-cache`.
- **YAML gotcha:** GitHub rejects workflow files containing an unquoted `: ` inside a plain
  scalar (e.g. a step name) — the run fails instantly with zero jobs. Validate locally with
  `npx js-yaml .github/workflows/deploy.yml` before pushing.
- `src/lib/cn.ts` (+ test) is the class-join helper the M1 design system/components will use.
- The M0 placeholder homepage was replaced (2026-09-28) by a **temporary variant chooser**
  (`/#/`) + mockups (`/#/v1|v2|v3`, joined 2026-10-03 by `/#/v4`) while OPEN DECISION 1 was
  resolved via the variants route — these are exploration scaffolding, not the design system.
  `HomePage.tsx` was deleted in the process; the winner gets rebuilt properly as
  `HomePage.tsx` + tokens. Fonts loaded via Google Fonts `<link>` in `index.html` (Inter,
  Space Grotesk, JetBrains Mono, Instrument Serif) + `font-{body,display,serif,mono}`
  utilities + `animate-marquee`.
- **Variant 4 “System” (added 2026-10-03, owner idea):** live three.js solar system as the
  page background — sun = Gábor, planets = creation categories, moons = projects. The shared
  spec `src/pages/mockups/orrery/system.ts` drives both the 3D scene and the DOM sections.
  Hybrid nav: raycast planet click → smooth-scroll to its section, plus normal DOM links
  (3D is never the only way to navigate). monoai-style ignition intro + scroll-lit text;
  one accent hue per orbit (apps emerald / make amber / podcasts violet / art pink / songs
  cyan over deep-space `#04060d`) — the “own color design”. Design-research note: the owner's
  references fusionai.framer.website & monoai.framer.website are both resold Framer
  templates — techniques taken (type scale, welcome animation, scroll-lit text), skin
  intentionally not copied. If v4 wins M1 it also reframes OPEN DECISION 6 (explorer engine
  becomes the site's story; GLM version stays a separate entry) and makes deploying the real
  explorer to its own Pages URL part of M2.
- Owner machine: Node v22, npm 10.9 (`engines: >=20`). `gh` CLI v2.101 authenticated as
  `gabortardos` (scopes incl. `repo`, `workflow`) — usable for Pages/API/run-watching.
- `.DS_Store` is gitignored; keep it that way on macOS.
- **Owner picked the v4 “System” direction (2026-10-03)** — “far the best one until now”; mixes
  of v1–v3 details still allowed. v4 becomes the basis of the real M1 homepage.
- **v4 graphics direction (2026-10-03):** owner wants HQ real planet textures from the explorer
  repo (`public/textures/` — mercury/moon/earth day+night+clouds/saturn+ring/sun jpgs + a webp
  `detail/` set incl. moon height map), not colored balls. Agreed approach: real textures in
  natural colors, category identity carried by orbit rings/labels/section accents instead of
  planet hue (tinted-textures variant stays a documented fallback). No credits file exists in
  the explorer repo; textures look like the standard NASA/three.js-example set — add a one-line
  “planet imagery: NASA/JPL” footer credit — shipped in P1 (2026-10-03). Textures load in the lazy orrery
  chunk only (small webp variants are 1–160 kB each).
- **v4 pointer-events bug (found+fixed 2026-10-03):** the DOM-labels layer in
  OrreryBackground was a full-viewport div WITHOUT `pointer-events-none`, stacked above the
  canvas — it ate every hover/click, so planet navigation was dead on the live site. Rule: any
  full-screen overlay above the canvas must be `pointer-events-none`.
- **P1 shipped (2026-10-03):** real surfaces live in `scene.ts` via `textures.ts` —
  swappable `planetSurface` map (mercury / moon / earth+clouds+night / saturn+ring /
  europa); fbm shader sun (no texture), bloom composer, twinkling 2-layer starfield.
  Moon height-map skipped (weight); planet fresnel rim deferred to P2. Owner OK'd admin
  at M3; new-project moons will pick their look from a surface dropdown (explorer
  library, exposed as a Sveltia collection field) — textures stay per-moon swappable.
- **P1.1 calibration (2026-10-03, owner A/B verdict):** owner compared old vs P1
  engines side-by-side (`design/compare.html`; pre-P1 engine extracted from git
  `91bf356~1` into `design/old-scene.ts`; gitignored; vite dev on :5199). Verdict:
  keep real textures but STOP over-lighting them. Rules learned: (1) textured PBR
  planets need ~40% of the light self-glowing planets needed (point 900→380,
  ambient 1.1→0.55) plus ACES tone mapping or they wash out; (2) bloom brightens
  everything — re-tune line/hover opacities after adding it (rings 0.22→0.11);
  (3) glow sprites multiply with bloom — keep the sprite small (11→5.5) and let
  bloom paint the corona; (4) motion budget: twinkle ≤0.35 Hz, hover pop ≤1.07,
  system spin ≤0.006 rad/s — faster reads “cheap”; (5) distancing is feel, not
  just camera — dimmer sun + smaller halo + pulled-back camera (z 33/50) restores
  depth. Sun is now a 3D simplex fbm photosphere (convection + granulation + limb
  darkening + chromosphere rim); sun label removed. Owner offered hooking up an
  external design/animation app — declined for now; in-shader quality sufficed.
- **P1.2 + P2 shipped (2026-10-03, owner auto-go):** the “80s stop-motion model”
  look was a scene bug, not a Saturn problem — bodies had zero axial tilt and
  near-invisible spin. Rules learned: (1) tilt the ORBIT HOLDER (not the mesh) so
  ring + moons ride the equator, and keep rings exactly equatorial — the axial
  tilt does the tipping; (2) visible spin must be ORDERED like reality (gas
  giants fastest) but scene-compressed (~0.04–0.38 rad/s) — realistic rates are
  invisible and read as “still”; (3) moon orbits should derive from the planet's
  spin (here `max(0.09−0.025i, spin·(0.9−0.15i))`) or they feel disconnected;
  (4) scroll journeys: measure anchors from DOM section centers, recompute
  viewpoints from LIVE planet positions every frame (framing then survives
  ongoing orbits), ease the scroll value (`camT`, dt·4.5) so flicks become
  flights, and cut any large scroll-coupled global rotation — the traveling
  camera makes it fight the framing (0.9→0.35 rad); (5) cheap atmosphere =
  back-side additive shell sphere at ~10 % opacity (fresnel stand-in).
- **GLM solar-system repo state (owner, 2026-10-03):** currently “almost simple black nothing”
  after the last prompts; an earlier version looked OK but has an annoying toy ship. If ever
  featured, owner restores that earlier state minus the ship. Deprioritized — the explorer is
  the featured engine.

### v4 P2.1 + P2.5 shipped (2026-10-03, owner review)
- **Owner-review fixes:** (1) cinematic close-ups must park the camera SUNWARD of
  the planet — parking outside the orbit shows the dark side (the lit hemisphere
  faces the sun); blend flight positions by radius + shortest-way azimuth so the
  camera arcs AROUND the sun instead of lerping through it. (2) Async-loaded
  meshes (Earth's clouds) must be exposed through a getter — a plain property on
  a synchronously-built record snapshots `undefined` before the texture callback
  runs, and the feature silently never works. (3) Orbit rings fade out on hover
  + cinematic close-up — owner loves the effect; keep it.
- **The sky is now the REAL solar system (owner decision):** all 8 planets, true
  order; content on apps=Mercury, make=Venus, podcasts=Earth, art=Saturn,
  songs=Neptune; Mars/Jupiter/Uranus are `scenic: true` bodies (sky + labels,
  never sections/nav — `contentPlanets` filter in system.ts). `BodySpec.planet:
  PlanetKey` is the single source for surface/tilt/spin; europa texture dropped.
  When adding bodies, keep planet↔ring clearances (surface + moons vs ring bands).
- **Texture pipeline note:** macOS `sips` cannot WRITE webp on this machine —
  convert with `npx -y sharp-cli resize <w> -i src.jpg -o dir -f webp` (one `-i`
  per call; comma lists fail). Source textures: explorer repo checkout at
  `~/Documents/Codex/2026-09-20/solar-system-explorer-sites-project-appgprj/work/site/public/textures`.
- **Ops:** unbounded `curl` to the wedged :5199 dev server hangs shell chains —
  always pass `--max-time`.

### v4 P2.6 shipped (2026-10-04, owner review)
- **Real moon geometry:** moons orbit the parent's EQUATORIAL plane by default
  (the tilted holder carries them) EXCEPT `equatorial: false` bodies (Earth's
  Moon ~5.1° off the ecliptic; Triton retrograde + inclined) which ride an
  untilted `eclipticHost` placed at the same orbit position. Per-moon spec =
  `SceneMoonSpec` in system.ts. Albedo tints survive the async shared-texture
  swap via `mat.userData.tint` (read in the load callback) — swap in real
  per-moon explorer maps (drop into `orrery/assets/` + a lookup keyed by name)
  when the owner finishes them.
- **Micropage pattern:** 3D clicks and nav clicks share ONE `select(id)` in
  VariantFour — planet → travel + planet panel; `id::m<n>` → travel + moon
  panel; `sun` → top; scenic → no-op. Panel = left slide-over because cinematic
  close-ups park planets screen-RIGHT. Moon labels (`::m` project / `::s`
  scenic) are placed by `placeLabels` with camera-distance gating at the
  PARENT planet (visible only up close).
- **Hero framing math:** to vertically CENTER an orbit band viewed from above,
  aim the look-target BELOW the plane's center — perspective enlarges the near
  edge, so a centered lookAt pushes the band low. (0,11,36)+look(0,0,0) gave
  +6°/−16°; (0,8,36)+look(0,−2,0) gives ≈±9°.
- **Ops:** multi-line `git commit -m` with unicode mangles this shell — write
  the message to a file and `git commit -F`. Headless-Chrome
  `--virtual-time-budget` DOM dumps starve rAF (labels appear unpositioned in
  the dump ≠ broken runtime; screenshot size + tsc/tests/build are the gate).

### v4 P2.7 shipped (2026-10-04)
- **Moon-count-true mapping (owner rule):** a category may only ride a planet
  whose REAL moon count ≥ its subproject count; moonless planets (Mercury,
  Venus) carry flat categories only. Current map: songs=Mercury ·
  podcasts=Mars · apps=Jupiter · automations=Saturn (7 majors) · art=Uranus
  (5, near-vertical plane); scenic = Venus/Earth/Neptune (Earth keeps the
  Moon, Neptune keeps retrograde Triton). Owner will later supply real
  micropage copy + project URLs and reorder projects — pure data edits in
  system.ts.
- **Per-moon textures:** `MoonKey` (system.ts) ↔ `moonSurfaceUrl` record
  (textures.ts); `buildMoon` loads `moonSurfaceUrl[key]` and sets the material
  color WHITE on arrival (maps are natural color — never multiply the old
  albedo tint). Titan has NO map by design (opaque haze). Project moons carry
  their slot geometry (surface/size/dist/inc/speed) directly in `MoonSpec` —
  the shared `moonMats` swap and `moonSurfaceMap` export are removed.
- **Visitor-facing planet names are GONE (owner: planet names don't matter):**
  kickers = `orbit NN · qualifier`, scenic planets have NO sky label; content
  planets are labeled with their CATEGORY. Real moon names stay — they are the
  story. `Planet.label` is `HTMLElement | null` so missing labels are safe.
- **Ops:** heredocs (`cat > file << 'EOF'`) also get mangled by this shell —
  create commit-message files with the editor tool, then `git commit -F`.

### v4 P2.8 shipped (2026-10-07)
- **Long-form moon micropages:** `MoonSpec.detail?: MoonDetail` in system.ts
  (tagline/paragraphs/tech/facts/exhibit/links) → `MoonProject` in
  VariantFour renders it; an absent `detail` keeps the legacy one-liner
  panel. Exhibits live in `public/projects/<project>/` — plain URLs, NOT
  bundled (vite refuses imports from public/); fetched only on panel open.
- **The Roast Desk (automations/Mimas)** is the real
  github.com/gabortardos/roast-desk-ai-automation project — it replaced the
  “Joke Generator” placeholder (the repo IS that bot, grown up). When the
  owner supplies more project content, follow this pattern: data-only edits
  in system.ts + asset folder + optional data-integrity tests. v1–v3 mockups
  still say “Joke Generator” — pruned together with the mockups later.
- **satisfies-inferred literal unions:** `system.planets` keeps narrow
  literal types; widen in tests via `as BodySpec[]` (assignability is
  already proven by `satisfies`) before touching optional nested fields
  like `detail`. No `node:*` imports in tests — no @types/node in this
  browser-only tsconfig.
- **Ops (corrected 2026-12-03 — the Oct-08 finding was method-bound, not a
  headless limitation):** headless Chrome DOES run JS, rAF and CSS animations
  when driven over CDP. Recipe: `npm install --no-save puppeteer-core` (no
  package.json change) + the system Chrome binary
  (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) against
  `npx vite preview --port 4173 --strictPort` of a built `dist`; reference
  harness `design/verify-crawl.mjs` (gitignored) — real-time sampling of
  `getBoundingClientRect`, screenshots, keyboard + media emulation, per
  viewport. What starves rAF is the shell `--dump-dom` /
  `--virtual-time-budget` route used on Oct-08 (shell dump only). The gate is
  still tsc/vitest/build + dist-bundle greps + live byte checks; browser
  geometry runs are the proof layer on top for visual-defect work.

### v4 P3 shipped (2026-10-08)
- **Fly-to (P3.1):** VariantFour owns an eased programmatic scroll tween
  (`flyTo`/`flyToSection`, 0.9–2.8 s, easeInOutCubic, rAF). The cinematic
  camera rides it via the existing `camT` easing — no scene changes needed.
  User scroll ALWAYS wins: wheel/touchmove/paging-key listeners cancel the
  flight (programmatic `scrollTo` never fires those, so no flag needed).
  Sections get a once-per-section `whileInView` reveal; reduced motion →
  instant jump + no reveal.
- **Moon landing (P3.2):** `OrreryApi = { focusMoon(id | null) }` is handed
  out of `createOrrery` via `options.onReady` → threaded through
  OrreryBackground's `onReady` prop → VariantFour's `orreryApi` ref. The
  import in VariantFour is TYPE-ONLY (erased at build — verified: no
  `three` strings in the main bundle). In the frame loop the camera blends
  (smoothstep mix, dt×2.4) onto a live-tracked moon close-up recomputed
  every frame: dist = `moon.size * 15 + 0.22`, sunward + above, look point
  shifted left so the moon parks right of the micropage panel. Moon
  clicks/cards open the panel WITHOUT page travel now; panel close,
  "← all moons" (→ `select(planetId)`) and user scroll intent release the
  focus and blend back to the scroll camera. Moon cards are ALWAYS
  panel-openers — external repo links live inside the panel. Reduced
  motion: focusMoon is a no-op, the panel alone carries it.
- **Discoverability (P3.3):** one-time hint chip after ignition
  (sessionStorage `gtrd-v4-sky-hint`, 6.5 s auto-dismiss or first travel,
  `(pointer: coarse)` switches click→tap copy). Hover: hovered planet's
  orbit ring brightens to 0.34 (it used to FADE — reversed on purpose),
  planet swell 1.1, hovered project moon swells 1.5× + its sky label glows
  (`moonRefById(raycastId)` maps `planetId::mN` → planet + index + label),
  sun glow bumps on hover. Touch: 12 px tap slop (was 6 px for mouse).
- **TS strict:** `noUncheckedIndexedAccess` — indexed access returns
  `T | undefined`. Store the looked-up OBJECT (e.g. the `Moon` record), not
  the index; re-indexing arrays later re-widens the type. Label arrays are
  `(HTMLElement | null)[]` → indexed gives `| undefined` too; `?? null`
  before passing to `setHot`.

### v4 P2.9 shipped (2026-10-08)
- **DeutschMeister micropage (apps orbit, Io slot):** second real project
  on the P2.8 pattern — pure data edit in system.ts (`MoonSpec.detail`),
  zero component changes. Primary link = the LIVE app URL; repo + living
  roadmap as secondary panel links. Facts sourced from the repo README
  (v2.1.0, M0–M8 shipped) — when the app ships M9+ (payments, graphics,
  learning depth) refresh the paragraphs/facts; it is copy, not code.
- **No exhibit by design:** the only DeutschMeister asset is the owner's
  logo (`~/Desktop/deutschmeister logo1.png`, ask-before-use rule) and the
  app is a JS SPA this environment cannot screenshot headlessly. To add one
  later: drop an image in `public/projects/deutschmeister/`, add `exhibit`
  to the detail block (the vitest regex enforces `/projects/<proj>/*.svg`).
- **Pattern validated twice:** repo analysis → `detail` block →
  data-integrity tests → gate → docs. Reuse for Support Automation
  (Enceladus) when its repo publishes, Solar System Explorer (Europa) when
  the owner wants more than the live link + engine story, and any future
  moon (Ganymede/Callisto slots are free scenic slots on Jupiter).

### v4 P2.11 shipped (2026-10-12)
- **Three micropages, zero component changes** — the P2.8 pattern held at
  scale: Solar System Explorer (apps/Europa, LIVE), Support Automation
  (make/Enceladus, deliberately no href — email-driven demo; add `href` the
  day the owner publishes a demo address), DressPilot (make/Tethys, live
  t.me/DressPilotv1bot). Tethys is the first scenic→project promotion:
  removed from `sceneMoons`, added to `moons`; the scene needed nothing
  (texture map + label layer are generic over both lists).
- **New fact-row conventions (owner-approved):** `version` stamps (V1.1,
  v1.0.0) and `built with` provenance (Explorer: OpenAI + GLM twin for
  engine comparison). Apply both to future micropages.
- **OG image pipeline:** `tools/og-portfolio.html` (1200×630 card) →
  headless Chrome `--headless=new --screenshot --window-size=1200,630` →
  `public/og.png` + og:/twitter: meta in index.html. Regenerate with one
  command after editing the card. Per-project OG needs per-project URLs —
  revisit when/if the public case-studies repo lands (owner to create it).
- **Private-repo ingestion:** `gh api repos/<owner>/<repo>/contents/<path>`
  (base64) reads the private repos with the owner's token — micropage copy
  and the SA cover were sourced this way. The public site stays link-free
  (owner decision 2026-10-12: no outbound repo links).

- **M1 closed (2026-10-21): v4 “System” is the homepage.** `App.tsx` routes `/` →
  `VariantFour`; `/#/v4` redirects to `/` (old deep links survive); the variant
  chooser and `VariantOne/Two/Three` are DELETED (main bundle 336.6 → 323.4 kB).
  Historical references to `/#/v1|v2|v3` and the chooser in older notes above
  are history, not current state. The P4 orbit HUD (“you are in — orbit NN ·
  category”) lives in VariantFour as pure DOM (nearest section by viewport
  center; last planet holds through the footer; `sm:` and up only). Remaining
  M1 residue: the GLM comet easter egg (optional, parked with OPEN DECISION 6)
  and the owner smoke test (subsumed by daily use — treat reports as bugs).

### v4 P4.4 shipped (2026-10-21): the opening crawl
- **The arrival experience is now a Star-Wars-style crawl** (`IntroCrawl.tsx`), not the
  old 2.4s Ignition overlay (deleted). Content = the owner's manifesto ("AI is my
  passion, not my profession…"). Phases: blue line → title card (outlined-gold
  wordmark, Episode IV kicker) → 22s crawl → fade to the live sky → existing hero.
- **Crawl technique (P4.4.2, 2026-12-03 — genuine depth travel):** pure CSS 3D in
  three layers — viewport `[perspective:37vh] [perspective-origin:50%_75%]`, masked
  by `.intro-crawl-mask` (fully visible up to 25% of the height, gone from 36%) →
  STATIONARY `rotateX(45deg)` plane about its bottom edge, `overflow-hidden` so a
  line enters at the bottom edge at scale 1 and nothing near/behind the camera is
  painted → inner track, the ONLY moving part: `crawl` keyframes `translateY(0 →
  −185%)` along the plane's LOCAL axis (44s linear, tailwind.config). The
  translation composes inside the tilt, so every line recedes in z while it rises
  — shrinking, decelerating and converging on ONE vanishing point that sits
  d·cot(45°) = 37vh above the origin = 38% viewport height on every device.
  (P4.4/P4.4.1 animated `top` on the tilted block: a screen-space slide with
  constant line width — flagged by an independent review of `b30d71c`.)
  Starfield = `.intro-stars-a/b` dot layers (index.css) + `twinkle-a/b`
  keyframes. No library, no new deps.
- **Replay/skip/reduced-motion:** once per browser session (sessionStorage
  `gtrd-intro-v1`, read once at mount — replaying belongs to a reload); skip via
  click/tap anywhere, Esc/Enter/Space, or the "skip intro" chip; reduced motion
  renders nothing and fires `onDone` immediately. `onDone` is ref-guarded to fire
  exactly once (timers vs. skip vs. fade-out completion all converge on it).
- **Copy is data:** `intro: IntroSpec` (line/episode/title/paragraphs/skip) at the
  END of system.ts. The owner explicitly plans to possibly re-author it later
  ("a model that knows him better") — that edit touches ONE data block, never the
  component. Tests in system.test.ts guard completeness + manifesto markers —
  rewording the copy may require updating those `toContain` markers.
- The long intro doubles as load cover for the lazy orrery chunk (first visit
  fully hidden). Historic "monoai-style ignition intro" references above are history.
- **P4.4.1 owner tuning (same day):** crawl geometry matched to the film —
  `rotateX(22deg)` → **45°**, `perspective:400px` → **300px**, plus
  `[perspective-origin:50%_38%]` (vanishing point in the upper third — the
  film's "recede to the back and up" signature), and speed halved (crawl 22s →
  **44s**). All owner-taste constants: angle/perspective live in IntroCrawl's
  phase-2 classes; speed = the `crawl` animation in tailwind.config + `CRAWL_MS`
  (keep the two in sync). Retune by eye on request — likely next stops if 44s
  feels too slow: 30–35s.
- **P4.4.2 depth-travel fix (2026-12-03):** architecture in the technique bullet
  above. Owner knobs: tilt / perspective / origin = the phase-2 classes in
  IntroCrawl; travel = `translateY(-185%)` in tailwind.config (sized so the last
  paragraph clears the fade line before 44s on every viewport — change it only
  with a re-run of the browser harness); fade band = `.intro-crawl-mask` in
  index.css; width/type = the track's inner column (`w-[88%] max-w-4xl`,
  24/30/36px, justified from `sm:`). Proof harness: `design/verify-crawl.mjs`
  (puppeteer-core over CDP, gitignored) — 25/25 across 1440×900 / 390×844 /
  844×390 (same-line width strictly decreasing, decelerating rise, converging
  edges, end-state, skip/replay/reduced-motion); rerun it after ANY crawl
  geometry change — a green build proves nothing here. KNOWN TRADE-OFF (owner
  decision pending, deliberately unchanged): the fixed 44s makes mobile (~43
  lines, ≈1 line/s) read far faster than desktop (~18 lines, ≈10 s per line) —
  candidates: longer `CRAWL_MS` on small screens, or shorter mobile copy.
- **P4.4.3 + P4.4.4 (2026-12-03) — derived timing, controls, the finale. The
  bullets above are the HISTORY; this is the present:** duration and easing are
  no longer constants. `src/pages/mockups/introTiming.ts` (`INTRO_TIMING` +
  `computeCrawlTiming`) derives everything per viewport from the word count,
  the MEASURED track height and the viewport height: passage (words / 142 wpm)
  → exit (same speed, until the closing sentence has crossed the reading band)
  → a fixed 10 s finale whose easing is DERIVED (`--finale-ease`: the curve's
  initial slope = the crawl's pace, so the handover is velocity-continuous on
  any track/viewport — never hardcode a finale curve again). Endpoints +
  durations are CSS variables (`--crawl-from / --crawl-pass / --crawl-to /
  --crawl-ms / --finale-ms`); the tailwind keyframes (`crawl`, `crawl-finale`,
  `crawl-finale-fade`) are just those variables. The mask gradient is
  generated from the same numbers (no `.intro-crawl-mask`). Copy = `intro` at
  the end of system.ts — the owner-approved "The Curiosity Frontier"
  narrative, verbatim (11 paragraphs; the LAST one is the closing statement
  the finale carries away). Controls (`data-intro-controls`): pause / `P`,
  "read as text" → `IntroReader` (holds the crawl, also during the finale),
  skip; footer replay + "read the intro". `introTiming.test.ts` pins the
  arithmetic incl. the measured track heights per viewport — re-pin them (and
  re-run the harness) after ANY copy, font or layout change to the crawl.
  Proof harness `design/verify-crawl.mjs` (96/96): frames are captured
  WITHOUT blocking the sampler (awaiting a DSF-2 screenshot stalled it); the
  finale's wall time is read on the animation clock. Lesson (real bug): a
  keydown guard scoped to "focus inside a control bar" must let Escape
  through — after the reader closes, focus returns to its button and the
  overlay otherwise cannot be dismissed by keyboard.


## Resume protocol for a new agent session


1. Read `AGENT.md` (this file) + `ROADMAP.md` — they are the source of truth.
2. Check coordination issue #1 (Portfolio Management Agent) for open proposals or decisions
   awaiting this agent — the Cross-agent coordination rules above (especially the
   owner-approval gate) apply to every change.
3. If code exists, run the verification gate — it must be green before you change anything.
4. Build the next unchecked milestone; resolve only the OPEN DECISIONS that block it.
5. Gate → update docs → commit → push → verify the deploy went green and the site loads.
