// Variant 4 “System” — the single spec both the DOM sections (main bundle) and the
// three.js orrery (lazy chunk) are generated from. Deliberately free of three.js
// imports so it can stay in the main bundle.
//
// Mapping (owner decision, 2026-10-04, P2.7): the sky MIRRORS the real solar
// system — categories land only on planets whose real moons can host their
// subprojects. Moonless Mercury carries the one flat category (songs); the
// growing categories (apps, automations) get the many-moon giants Jupiter and
// Saturn; the sun is the maker, planets are creation categories, and every
// moon — project or scenic — is a REAL moon with its own real surface map.
// Each category keeps one accent hue — the “own color design”: colorful
// because it means something, not decoration.

/** the real planet a body is — drives surface texture, axial tilt and spin */
export type PlanetKey =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

/** real moons that have their own surface map (see textures.ts moonSurfaceUrl) */
export type MoonKey =
  | 'moon'
  | 'phobos'
  | 'deimos'
  | 'io'
  | 'europa'
  | 'ganymede'
  | 'callisto'
  | 'mimas'
  | 'enceladus'
  | 'tethys'
  | 'dione'
  | 'rhea'
  | 'iapetus'
  | 'miranda'
  | 'ariel'
  | 'umbriel'
  | 'titania'
  | 'oberon'
  | 'triton';

/** P2.8 long-form micropage content — when a MoonSpec carries `detail`, the
 *  moon panel grows from a stub into a real project page. First carried by
 *  The Roast Desk (make orbit, Mimas). */
export type MoonDetail = {
  /** serif accent line under the status chip — replaces the short note */
  tagline: string;
  /** body copy, top to bottom */
  paragraphs: string[];
  /** tech chips under the body copy */
  tech?: string[];
  /** label → value rows in the fact card */
  facts?: ReadonlyArray<readonly [string, string]>;
  /** blueprint exhibit — a public/ URL, fetched only when the panel opens */
  exhibit?: { src: string; alt: string; caption: string };
  /** secondary links under the primary project link */
  links?: ReadonlyArray<{ label: string; href: string }>;
};

export type MoonSpec = {
  name: string;
  note: string;
  status: 'LIVE' | 'CASE STUDY' | 'FORMING' | 'ABOUT';
  href?: string;
  /** long-form micropage content — see MoonDetail */
  detail?: MoonDetail;
  /** the real moon this project rides — its surface map and its slot in the
   *  planet's real moon order (P2.7: no invented moons, no invented orbits) */
  surface?: MoonKey;
  /** moon radius in scene units — the real moon's relative size */
  size: number;
  /** orbit radius as a multiple of the planet's radius — the real moon's slot */
  dist: number;
  /** extra inclination of the orbit plane (rad) */
  inc?: number;
  /** orbital angular speed (rad/s) — ordered like the real system */
  speed: number;
  /** card CTA override — e.g. the About story "reads", not "opens" */
  cta?: string;
};

/**
 * A REAL scenic moon (2026-10-03 owner review: “real moons, not standardized —
 * and their orbital paths are not always horizontal”). Regular satellites ride
 * the planet's tilted equatorial plane; captured/odd ones (Earth's Moon, Triton)
 * ride a plane referenced to the ecliptic instead — that is the real geometry.
 */
export type SceneMoonSpec = {
  name: string;
  /** the real moon's own surface map — omit for mapless bodies like Titan,
   *  which is honestly featureless haze in reality */
  surface?: MoonKey;
  /** moon radius in scene units — real relative order, compressed to stay visible */
  size: number;
  /** orbit radius as a multiple of the planet's radius — real order preserved */
  dist: number;
  /** extra inclination of the orbit plane (rad) — e.g. the Moon's 5.1° */
  inc?: number;
  /** true (default): orbit in the planet's equatorial plane, like real regular
   *  satellites; false: orbit near the ecliptic (Earth's Moon, captured Triton) */
  equatorial?: false;
  /** retrograde orbit — Triton orbits backwards relative to everything else */
  retro?: boolean;
  /** real-ish albedo tint over the shared moon surface until explorer maps land */
  tint?: string;
  /** orbital angular speed (rad/s) — ordered like the real system */
  speed: number;
};

export type BodySpec = {
  /** DOM anchor id AND scene body id (raycast hit → travel to section) */
  id: string;
  name: string;
  /** short qualifier shown in the section kicker, e.g. “shipped software” */
  qualifier: string;
  /** semantic accent — one hue per creation category */
  color: string;
  blurb: string;
  moons: MoonSpec[];
  /** which real planet this body is — surface, axial tilt, spin all follow it */
  planet: PlanetKey;
  /** scenic body: lives in the sky + label layer, but gets no section/nav card */
  scenic?: boolean;
  /** real scenic moons (Earth's Moon, Phobos/Deimos, the Galileans, Triton…) */
  sceneMoons?: SceneMoonSpec[];
  /** panel list-header override — e.g. the About planet lists a story, not projects */
  moonListLabel?: string;
  // ---- scene-only numbers (ignored by the DOM layer) ----
  /** orbit radius */
  orbit: number;
  /** planet radius */
  size: number;
  /** orbital angular speed (rad/s) */
  speed: number;
  /** orbital plane tilt (rad) */
  tilt: number;
};

export const system = {
  sun: {
    name: 'Gábor Tardos',
    kicker: 'one maker · apps, automations, audio, art',
    color: '#ffd9a0',
  },
  planets: [
    {
      id: 'songs',
      name: 'Generated Songs',
      qualifier: 'music · generated',
      color: '#22d3ee',
      blurb:
        'Fully generated tracks — lyrics, vocals, arrangement — written with AI about the things this system orbits. Mercury flies alone: no moons, just the music. A dedicated microsite is coming. Headphones recommended.',
      moons: [],
      planet: 'mercury',
      orbit: 5.0,
      size: 0.42,
      speed: 0.19,
      tilt: 0.1,
    },
    {
      id: 'venus',
      name: 'Venus',
      qualifier: 'scenic body',
      color: '#e8c9a0',
      blurb: 'Scenic planet — Venus has no moons in reality.',
      moons: [],
      planet: 'venus',
      scenic: true,
      orbit: 6.3,
      size: 0.68,
      speed: 0.14,
      tilt: -0.07,
    },
    {
      // P4.3 (owner request 2026-10-21): Earth hosts the About category — the
      // traveled-then-home planet. The story lives on its real Moon: the one
      // moon in this sky that is about a person, not a project. The sun stays
      // what it always was — the maker himself, the hero and the kicker.
      id: 'earth',
      name: 'About',
      qualifier: 'about · the maker',
      color: '#60a5fa',
      blurb:
        'The maker behind this sky — a working life that started on sales floors and customer-service desks, climbed through marketing, consulting, real estate and management, and crossed the EU, the USA and Asia along the way. Now in Germany, evaluating AI prompts for a living — while everything orbiting here remains what it always was: a passion, built for the fun of it. One moon carries the full story.',
      moonListLabel: 'the story — open it',
      moons: [
        {
          name: 'About Me',
          note: 'Sales floors to management across three continents, now an AI prompt evaluator in Germany — everything orbiting here is passion, not assignment.',
          status: 'ABOUT',
          // the real Moon's own surface, slot and stately 27-day drift — the
          // 5.1° inclination off the ecliptic is preserved in `inc`
          surface: 'moon',
          size: 0.13,
          dist: 3.4,
          inc: 0.089,
          speed: 0.05,
          cta: 'read the story ↗',
          detail: {
            tagline:
              'Sales floors to management across three continents, now an AI prompt evaluator in Germany — and everything in this sky is the passion that runs alongside.',
            paragraphs: [
              'I never had one career — I had a ladder, and I started at the bottom of it. Sales floors and customer-service desks first, then marketing and business consulting, then real estate investment, short-term leasing and home improvement, and finally operations and management. Along the way I lived in several countries across the EU and the USA and traveled wide stretches of Asia. The constant in all of it was the same lesson from a different angle: understand what people actually need, then build the system that reliably delivers it.',
              'Tech was never the career plan — it was the love. For years I have been building apps and automations for the fun of it and for my own use: tools I actually needed, pilots to prove ideas, and a standing maybe that one of them grows into a business. Then last year the love went professional: I took an AI prompt evaluator role and moved to Germany for it. The work means hands on frontier language models every day — writing prompts, grading their output, probing exactly where they break — helping decide what good looks like for the next generation of AI systems. It is the rare job that sharpens the hobby, and the hobby that sharpens the job.',
              'The old career is not backstory — it is the spec sheet. Customer-service years set the honest boundaries of my support-automation prototypes: AI recommends, the workflow acts, a human stays in the loop. Sales and marketing taught me why The Roast Desk has to be funny and why it measures everything. Real estate and operations drilled estimation, maintenance windows and contractor reliability — the same discipline that now runs agents, credits and release gates. And DeutschMeister started on my own desk, learning German the hard way.',
              'These days the two run in parallel from Germany: the day job evaluating AI prompts, and the free time split between nature and the keyboard — building for myself, shipping pilots, and enjoying every minute of it. Off the clock entirely: hiking, travel, and languages studied purely for the pleasure of it — DeutschMeister being the proof, since I built it to learn German the hard way. Nothing in this sky was assigned. That is the point: this is the part I would build anyway, and you are floating in it.',
            ],
            tech: ['LLM apps & agents', 'Make.com orchestration', 'TypeScript · React · Three.js', 'Prompt & context design'],
            facts: [
              ['day job', 'AI prompt evaluator — hands-on with frontier LLMs, Germany'],
              ['base', 'Germany — after years across the EU, the USA and Asia'],
              ['path', 'sales · marketing · consulting · real estate · operations · management'],
              ['this sky', 'passion projects — own use first, pilots, maybe business'],
              ['learning', 'German, daily — DeutschMeister is the tool and the proof'],
              ['off the clock', 'nature · travel · languages'],
            ],
          },
        },
      ],
      planet: 'earth',
      orbit: 7.7,
      size: 0.62,
      speed: 0.11,
      tilt: 0.14,
    },
    {
      id: 'podcasts',
      name: 'AI Podcasts',
      qualifier: 'audio · conversations',
      color: '#a78bfa',
      blurb:
        'Conversations between me and AI voices — researched, scripted and produced with the same tools they talk about. First episodes are in production — two real moon slots, Phobos and Deimos, are waiting for them.',
      moons: [],
      planet: 'mars',
      // Phobos + Deimos — tiny, dark, near-equatorial; Phobos is the fastest
      // moon in the real solar system and orbits closer than any other
      sceneMoons: [
        { name: 'Phobos', surface: 'phobos', size: 0.045, dist: 1.9, inc: 0.017, tint: '#6f665c', speed: 0.38 },
        { name: 'Deimos', surface: 'deimos', size: 0.035, dist: 2.7, inc: 0.033, tint: '#7a7065', speed: 0.27 },
      ],
      orbit: 9.2,
      size: 0.5,
      speed: 0.088,
      tilt: 0.11,
    },
    {
      id: 'apps',
      name: 'Apps',
      qualifier: 'shipped software',
      color: '#34d399',
      blurb:
        'Working software, built end to end with AI as the co-pilot — on the biggest planet, with the most room to grow. Every moon in this orbit is live: click one to open it. The engine painting the sky behind these words came from here.',
      moons: [
        {
          // the real project: github.com/gabortardos/deutschmeister (repo
          // private, owner decision 2026-10-12) — live on its own domain;
          // v2.73.0, roadmap complete through M17 (70+ releases)
          name: 'DeutschMeister',
          note: 'Local-first German trainer for A1 → C2 — 5,000 words, 1,179 grammar drills, an always-on AI tutor and speaking practice.',
          status: 'LIVE',
          href: 'https://deutschmeister.gaborscreation.space/',
          surface: 'io',
          size: 0.115,
          dist: 1.85,
          speed: 0.22,
          detail: {
            tagline:
              'A local-first German trainer spanning A1 → C2 — spaced repetition over 5,000 words, 1,179 authored grammar drills and an AI tutor that explains every mistake, privately in your browser.',
            paragraphs: [
              'DeutschMeister began as a personal need — a German tutor that is always one tab away and never loses the thread. It is deliberately local-first: install it as a PWA and the whole learning history lives in IndexedDB in your browser, fully functional as a guest forever. Optional Supabase accounts (Google or email) add last-write-wins sync across devices, with profile-scoped storage that keeps every account’s data strictly separate.',
              'The learning engine is deterministic where determinism matters. An SM-2 spaced-repetition scheduler serves daily vocabulary from a 5,000-word corpus — A1 to C2, frequency-ordered, every word arriving with its full forms: noun plurals, Präsens conjugations for all six persons, Präteritum and Perfekt. Grammar rides 1,179 authored drills across all six CEFR levels, with a placement quiz, per-topic mastery bars, a review hub that replays your weakest topics and a mistake bank that keeps every error explainable.',
              'AI lands where it is genuinely better: an always-on tutor anchored to the topic you are drilling, role-play across 39 scenarios plus your own, writing practice with AI grading from B1 to C2, and hands-free voice conversations with optional Google Cloud HD voices. The provider-agnostic adapter speaks GLM via z.ai (the recommended path), OpenAI, DeepSeek and BigModel — bring your own key, or spend the free starter credit and top up through Paddle subscriptions and credit packs.',
              'The real takeaway is the shipping discipline. Every roadmap milestone through M17 is live — through offline PWA install, accounts and sync, Paddle payments and the speaking suite — across 70+ releases, each one passing the same verification gate: strict TypeScript, 1,069 tests, build, secrets scan, then CI/CD to this domain. Built solo with AI agents, every decision documented in ROADMAP.md for the next human or machine that picks it up.',
            ],
            tech: ['Vite · TypeScript strict', 'IndexedDB', 'GLM · OpenAI · DeepSeek adapter', 'Supabase auth + sync', 'Paddle billing', 'PWA offline'],
            facts: [
              ['type', 'local-first German learning platform — A1 → C2'],
              ['version', 'v2.73.0 — roadmap complete through M17 · 70+ releases'],
              ['built with', 'solo-built with AI agents — every milestone in ROADMAP.md'],
              ['vocabulary', '5,000 words · A1–C2 · SM-2 spaced repetition, full word forms'],
              ['grammar', '1,179 authored drills · placement quiz · per-topic mastery'],
              ['ai tutor', 'topic-anchored explanations · 39 role-plays + custom · writing B1–C2'],
              ['voice', 'hands-free conversations · optional Google Cloud HD voices'],
              ['accounts & sync', 'optional Supabase accounts · guest mode fully functional'],
              ['payments', 'Paddle subscriptions + credit top-ups · free starter AI credit'],
            ],
          },
        },
        {
          // the real project repo: gabortardos/solar-system-explorer —
          // LIVE since V1.1 via ChatGPT Sites; micropage copy sourced from
          // the repo README (V1.1 baseline, JPL data, tech stack)
          name: 'Solar System Explorer',
          note: 'Interactive 3D solar system for training, teaching and fun. Its engine is the sky behind this page.',
          status: 'LIVE',
          href: 'https://solar-system-explorer-gabor.gabortardos.chatgpt.site',
          surface: 'europa',
          size: 0.105,
          dist: 2.25,
          speed: 0.17,
          detail: {
            tagline:
              'An interactive 3D solar system built for teaching and play — 29 destinations, sourced astronomy, and the engine that paints this portfolio’s sky.',
            paragraphs: [
              'Solar System Explorer is a browser-native tour of the Sun, the Moon and the eight planets — a playable 3D scene with assisted travel, full manual flight and a curated offline astronomy guide. Pick any of the 29 modeled destinations in the scene or from search, glide in on a curved approach, then take the controls: keyboard, mouse and touch all fly.',
              'The science is sourced, not invented. Planet positions come from JPL’s approximate Keplerian elements for 1800–2050, evaluated at the displayed time; twenty major moons ride published J2000 mean orbits; facts and center-to-center distances are computed from the model before visual compression. Switch between a comfortable exploration scale and relatively accurate orbital distances whenever you like.',
              'It is engineered like software, not a demo: React 19 and TypeScript, Three.js WebGL with a Canvas 2D fallback for devices without WebGL, schematic Asteroid Belt, Kuiper Belt and Trojan regions, exploration progress saved in the browser, a reduced-motion mode and a compact mobile HUD. The current stable baseline is V1.1.',
              'This portfolio owes the explorer its sky — the three.js engine orbiting behind these words is a stripped-down adaptation of the explorer’s scene code, and the same idea powers the camera flights between the sections you are reading. Click below and go fly the real thing.',
            ],
            tech: ['React 19 · TypeScript', 'Three.js · WebGL', 'Vite · Vinext', 'Canvas 2D fallback', 'ChatGPT Sites hosting'],
            facts: [
              ['type', 'interactive 3D solar system — teaching & play'],
              ['version', 'V1.1 stable baseline — live via ChatGPT Sites'],
              ['destinations', '29 modeled · 32-body sourced science catalogue'],
              ['science', 'JPL Keplerian positions 1800–2050 · sourced moon orbits'],
              ['flight', 'assisted travel + manual controls — keyboard, mouse, touch'],
              ['built with', 'OpenAI — twin GLM build for engine comparison'],
              ['privacy', 'no accounts, no analytics — progress stays in the browser'],
            ],
          },
        },
      ],
      planet: 'jupiter',
      // the four Galileans in real order (Io inner → Callisto outer); the first
      // two slots carry live apps, the outer pair stay scenic until more ship
      sceneMoons: [
        { name: 'Ganymede', surface: 'ganymede', size: 0.14, dist: 2.85, tint: '#a09280', speed: 0.13 },
        { name: 'Callisto', surface: 'callisto', size: 0.13, dist: 3.6, tint: '#786c5e', speed: 0.1 },
      ],
      orbit: 11.3,
      size: 1.05,
      speed: 0.052,
      tilt: -0.05,
    },
    {
      id: 'make',
      name: 'Automations',
      qualifier: 'make.com systems',
      color: '#fbbf24',
      blurb:
        'Make.com systems that quietly move data, interpret intent and remember context so people don’t have to. Seven real Saturnian moons, room for every pipeline — The Roast Desk rides Mimas, the support-desk study rides Enceladus, and DressPilot rides Tethys.',
      moons: [
        {
          // the real project: github.com/gabortardos/roast-desk-ai-automation
          // (repo private, owner decision 2026-10-12) — live as the
          // GRoastingbot2 Telegram bot
          name: 'The Roast Desk',
          note: 'Telegram roast bot with a surprisingly thick automation engine — three AI stages, memory, telemetry.',
          status: 'CASE STUDY',
          href: 'https://t.me/GRoasting2bot',
          surface: 'mimas',
          size: 0.05,
          dist: 2.6,
          speed: 0.19,
          detail: {
            tagline:
              'A lighthearted Telegram roast bot with a surprisingly thick automation engine behind it.',
            paragraphs: [
              'The Roast Desk began as a deliberately tiny experiment: user → AI → joke. Real usage refused to keep it small. People asked for another one — a different target, a different language, a darker angle — and the bot had to remember, interpret and stop repeating itself.',
              'Every message now runs a three-stage pipeline. An intent interpreter (o4-mini) decides whether this is comedy at all and extracts target, language, style and angle. A writer (GPT-4.1) drafts several candidates instead of one. A final editor reviews the set, sharpens the winner and checks it against the previous joke — so follow-ups like “again, but darker” just work.',
              'Around the AI sits deterministic Make.com logic: routing, counters, three data stores, a JokeLog with full metadata, a UsageLog that records models and tokens per stage, and an admin branch answering /stats and /credits straight in Telegram. AI interprets and generates; the workflow does everything it can do reliably.',
              'That separation is the real takeaway — the Input → Interpret → Context → Generate → Quality-Control → Respond → Remember → Measure loop generalizes far beyond jokes. The repo carries the sanitized Make blueprint, module-by-module architecture docs and a living roadmap up to an autonomous satire desk.',
            ],
            tech: ['Telegram Bot', 'Make.com', 'OpenAI o4-mini', 'GPT-4.1', 'Data Stores ×3'],
            facts: [
              ['interface', 'Telegram bot — conversational follow-ups'],
              ['orchestration', 'one Make.com scenario, user + admin branches'],
              ['ai pipeline', 'Intent Interpreter → Writer → Final Editor'],
              ['memory', 'per-chat context — target, language, angle, joke count'],
              ['logging', 'JokeLog + UsageLog — models & tokens per stage'],
              ['admin', '/stats · /credits — AI-summarized in Telegram'],
            ],
            exhibit: {
              src: '/projects/roast-desk/scenario.svg',
              alt: 'The Roast Desk Make.com scenario map — Telegram trigger, routing, three AI stages, logging and admin statistics branches',
              caption: 'the working scenario, reconstructed — module numbers as confirmed in Make',
            },
          },
        },
        {
          // the real project: github.com/gabortardos/
          // Customer-Service-Automation-system-evcharging (repo private,
          // owner decision 2026-10-12) — v1.0.0 working prototype;
          // copy sourced from the repo README + portfolio/project.json
          name: 'Support Automation',
          note: 'Customer-support system modeled on a real EV-charging operation.',
          status: 'CASE STUDY',
          surface: 'enceladus',
          size: 0.055,
          dist: 2.75,
          speed: 0.17,
          detail: {
            tagline:
              'From frontline EV-charging support experience to a knowledge-grounded automation that answers what it knows — and escalates what it doesn’t.',
            paragraphs: [
              'This system grew out of real frontline work in EV-charging customer experience. The same questions kept arriving: how to start a session, why a payment failed, where the invoice is, when a human is actually needed. The hypothesis: a meaningful share of that load is automatable — as long as the automation knows exactly what it knows.',
              'The pipeline is knowledge-grounded by design. An inbound email enters a Make.com workflow; a Make AI Agent matches it against a knowledge base of 102 scenarios — each carrying phrasing variants, a direct or step-by-step answer, internal resolution logic and explicit escalation triggers. The agent never mails freely: it returns typed, structured output, and deterministic Make routing decides what is sent, what is logged to the ticket sheet, and what goes to a human.',
              'Every ticket leaves a trace: matched scenario, confidence, escalation flag and handoff details. The documented lessons are the honest kind — separating customer-facing answers from internal investigation logic, and fixing the classic failures: unmapped Gmail fields, router filters on literal text, mismatched output keys. One striking observation from testing: a single AI Agent run dropped from 77.28 Make credits to under 5 after reconfiguring the model and agent.',
              'Scope, stated plainly: an independent learning project — not an IONITY or EVA Global system, and not production. Email replies and Sheets ticket logging are demonstrated end-to-end; broader escalation and messy-language testing come next. The interesting part is the boundary: AI recommends, the workflow acts, humans stay in the loop.',
            ],
            tech: ['Make.com', 'Make AI Agent', 'Gmail', 'Google Sheets', 'JSON Knowledge Base'],
            facts: [
              ['type', 'independent working prototype — not production'],
              ['knowledge', '102 scenarios · phrasing variants · escalation triggers'],
              ['pipeline', 'email → AI Agent → structured reply · ticket log · escalation'],
              ['routing', 'deterministic Make filters — the model never sends mail'],
              ['records', 'scenario match · confidence · handoff details per ticket'],
              ['version', 'v1.0.0 — email channel demonstrated, hardening next'],
              ['origin', 'modeled on frontline CX at a real EV-charging operator'],
            ],
            exhibit: {
              src: '/projects/support-automation/cover.svg',
              alt: 'Support automation concept — a customer message flows through AI knowledge retrieval, then branches to a customer reply or human escalation',
              caption: 'the concept — customer email in, knowledge-grounded reply or human escalation out',
            },
          },
        },
        {
          // the real project: github.com/gabortardos/
          // DressPilot-AI-Wardrobe-Orchestration (repo private, owner
          // decision 2026-10-12) — live as the DressPilot v1 Telegram
          // bot; copy adapted from the repo's docs/WEBSITE-CONTENT.md
          name: 'DressPilot',
          note: 'AI wardrobe assistant on Telegram — weather, calendar and profile, orchestrated by Make.com.',
          status: 'CASE STUDY',
          href: 'https://t.me/DressPilotv1bot',
          surface: 'tethys',
          size: 0.06,
          dist: 3.0,
          speed: 0.15,
          detail: {
            tagline:
              'Learning AI orchestration by building a context-aware wardrobe assistant — weather, calendar and memory in, outfit advice out on Telegram.',
            paragraphs: [
              'DressPilot is a playful experiment in serious automation. The premise is simple — combine the weather, your calendar and your preferences into clothing advice — but the engineering underneath is the point: API responses, multi-step AI reasoning, persistent records, dynamic users, refresh timing and integrations that do not always behave.',
              'The flow runs on Make.com. Every user has a persistent profile and datastore records; live weather arrives by dynamic location; an AI layer interprets what the day’s calendar events actually mean — an interview is not a gym session — and an AI clothing strategist composes the advice from all of it. Telegram delivers it straight to your phone.',
              'The wardrobe was chosen as a creative lab, not because the world needs another outfit app. Each feature teaches system design: coordinating freshly fetched context with what previous runs saved, designing for many users with dynamic identifiers and datastore keys, and discovering why cache freshness and scheduler timing matter as much as the prompt.',
              'It is honestly an evolving prototype: onboarding, weather, calendar interpretation, strategy generation, persistence and Telegram delivery are working foundations; reliability and observability are the active frontier. Open the bot below and say hello — the bot is the demo, and every strange bug in it teaches another architectural lesson.',
            ],
            tech: ['Telegram Bot', 'Make.com', 'AI Reasoning ×2', 'Datastores', 'Weather · Calendar APIs'],
            facts: [
              ['interface', 'Telegram bot — DressPilot v1, open and ask'],
              ['inputs', 'live weather · calendar events · persistent profile'],
              ['orchestration', 'Make.com — routers, schedules, datastores, state'],
              ['ai', 'calendar interpretation → clothing strategist, two stages'],
              ['multi-user', 'dynamic user IDs + datastore key patterns'],
              ['status', 'evolving prototype — foundations live, hardening next'],
            ],
            exhibit: {
              src: '/projects/dresspilot/flow.svg',
              alt: 'DressPilot orchestration map — Telegram trigger, profile, weather and calendar context feeding AI interpretation and a clothing strategist that delivers advice on Telegram',
              caption: 'the working flow, reconstructed — context layers in, outfit advice out',
            },
          },
        },
      ],
      planet: 'saturn',
      // the real major moons (inner → outer), just outside the ring band;
      // Titan wears no map — in reality it is an opaque, hazy orange ball
      // Tethys left this scenic list in P2.11 — DressPilot claimed the slot
      sceneMoons: [
        { name: 'Dione', surface: 'dione', size: 0.06, dist: 3.25, tint: '#b5aea6', speed: 0.13 },
        { name: 'Rhea', surface: 'rhea', size: 0.07, dist: 3.55, tint: '#b8b4ae', speed: 0.11 },
        { name: 'Titan', size: 0.16, dist: 4.0, tint: '#c8956c', speed: 0.085 },
        { name: 'Iapetus', surface: 'iapetus', size: 0.065, dist: 4.5, tint: '#8d8579', speed: 0.06 },
      ],
      orbit: 14.5,
      size: 0.92,
      speed: 0.041,
      tilt: -0.12,
    },
    {
      id: 'art',
      name: 'AI Art',
      qualifier: 'visual experiments',
      color: '#f472b6',
      blurb:
        'Images generated, curated and iterated with AI — prompts as brushes, models as paint. The gallery wing opens on the sideways planet: five real moons riding Uranus’s near-vertical plane.',
      moons: [],
      planet: 'uranus',
      // Miranda → Oberon (real order); they ride Uranus's 97.8°-tilted
      // equator, so their orbits stand near-VERTICAL to the ecliptic — the
      // “not always horizontal” case, exactly as in reality
      sceneMoons: [
        { name: 'Miranda', surface: 'miranda', size: 0.045, dist: 1.9, tint: '#9a9490', speed: 0.185 },
        { name: 'Ariel', surface: 'ariel', size: 0.07, dist: 2.2, tint: '#a8a29c', speed: 0.165 },
        { name: 'Umbriel', surface: 'umbriel', size: 0.065, dist: 2.5, tint: '#7d7772', speed: 0.145 },
        { name: 'Titania', surface: 'titania', size: 0.085, dist: 2.95, tint: '#8a837e', speed: 0.125 },
        { name: 'Oberon', surface: 'oberon', size: 0.08, dist: 3.4, tint: '#7d746f', speed: 0.105 },
      ],
      orbit: 16.8,
      size: 0.72,
      speed: 0.032,
      tilt: 0.09,
    },
    {
      id: 'neptune',
      name: 'Neptune',
      qualifier: 'scenic body',
      color: '#8b9dff',
      blurb: 'Scenic planet — the system’s far shore.',
      moons: [],
      planet: 'neptune',
      scenic: true,
      // Triton — the famous rebel: a captured Kuiper-belt object orbiting
      // RETROGRADE on a plane tipped well off both Neptune's equator and the
      // ecliptic. It orbits backwards; watch it cross against the flow.
      sceneMoons: [
        {
          name: 'Triton',
          surface: 'triton',
          size: 0.12,
          dist: 2.8,
          inc: 0.4, // ≈23° off the ecliptic (real ≈130° retrograde — compressed to read)
          equatorial: false,
          retro: true,
          tint: '#d9c7bd', // pinkish N₂ frost
          speed: 0.12,
        },
      ],
      orbit: 18.8,
      size: 0.7,
      speed: 0.026,
      tilt: 0.06,
    },
  ] satisfies BodySpec[],
};

/** the five content planets — sections, nav and marquee render only these */
export const contentPlanets = system.planets.filter((p) => !p.scenic);

// ---------------------------------------------------------------------------
// P4.4 (owner request): the Star-Wars-style opening crawl — the arrival
// experience on `/`. Copy lives here, data-only, so it can be re-authored
// in one place without touching the animation in ./IntroCrawl.
// P4.4.4: "The Curiosity Frontier" — the owner-approved narrative, verbatim.
// The animated crawl, the static reader, the footer replay and the assistive
// (sr-only) representation all read this one object.
// ---------------------------------------------------------------------------
export interface IntroSpec {
  /** the small blue line that fades in before the title */
  line: string;
  /** the episode kicker, small caps above the wordmark */
  episode: string;
  /** the title-card wordmark (rendered outlined + uppercase) — the primary identity */
  title: string;
  /** the episode subtitle under the wordmark — the secondary line of the title card */
  episodeTitle: string;
  /** the crawl paragraphs, in scroll order; the LAST one is the closing statement */
  paragraphs: string[];
  /** the skip control label */
  skip: string;
}

export const intro: IntroSpec = {
  line: 'Not so long ago, in a mind not so far away…',
  episode: 'EPISODE IV',
  title: 'GÁBOR’S CREATIONS',
  episodeTitle: 'THE CURIOSITY FRONTIER',
  paragraphs: [
    'Somewhere between human imagination and artificial intelligence, my ideas are taking shape.',
    'I am driven not by a grand business plan, but by an incurable curiosity and a rather dangerous question: what if?',
    'As artificial intelligence evolves, so do I. Every discovery opens another door, every project inspires another experiment, and every new idea threatens the survival of my already questionable sleep schedule.',
    'I’ve built AI-powered automation systems, intelligent assistants, interactive solar system experiences, digital games and experimented with AI-generated art, music and storytelling. Ideas that once seemed beyond my technical abilities are becoming tangible creations.',
    'But technology evolves at a ridiculous speed. By the time I solve one challenge, new possibilities emerge, my ambitions grow, and yesterday’s development plan occasionally becomes today’s archaeological discovery.',
    'That is why some of my projects remain unfinished. My primary mission is to explore, experiment and learn. Sometimes the knowledge gained from a project is more valuable than completing the project itself.',
    'When the mission is to deliver a finished, reliable and maintained product, however, that is exactly what I do. Different missions, different objectives.',
    'This is my personal playground, my laboratory and an ongoing brainstorm between me and my machines.',
    'There is no final destination, no shortage of ideas, and apparently no emergency brake on my curiosity.',
    'So, curious traveller, look around, explore my creations, ask questions and share your thoughts. I am always happy to talk about what I build, what I learn and what might come next.',
    'Welcome to my universe.',
  ],
  skip: 'skip intro',
};
