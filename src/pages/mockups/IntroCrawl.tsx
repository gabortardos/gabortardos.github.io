// P4.4 (owner request): the Star-Wars-style opening crawl — the arrival
// experience on `/`. Pure CSS 3D in three layers: a STATIONARY perspective
// viewport, a FIXED rotateX(45deg) plane (transform-origin at its bottom edge)
// and an inner text track that the `crawl` keyframes translate along the
// plane's LOCAL axis towards the vanishing point, so every line genuinely
// recedes in depth (shrinks, slows, converges). P4.4.2 fixed that geometry
// (review of b30d71c). P4.4.3 (independent review of c48551e) fixed the PACING
// and the DEPTH READ; P4.4.4 replaces the narrative and gives the crawl a
// dedicated cinematic ending:
//   • the duration is no longer a constant. When phase 2 mounts the track is
//     MEASURED and computeCrawlTiming() derives travel + duration from the
//     actual word count, the track height and the viewport. introTiming.ts is
//     the ONE configuration: the keyframes read it through --crawl-from /
//     --crawl-pass / --crawl-to / --crawl-ms / --finale-ms, the React phases
//     through the same object. The narrative passes the foreground entry at
//     ~142 words per minute; timing is LINEAR: constant speed along the plane,
//     perspective alone slows it on screen.
//   • phase 3 = THE FINALE. The linear crawl ends the moment the closing
//     sentence ("Welcome to my universe.") has left the reading band at the
//     normal pace (animationend of `crawl`). The track then switches to the
//     `crawl-finale` animation, whose 0% is exactly where `crawl` stopped:
//     ~10 s of smooth acceleration up the plane while the text fades to 0.
//     Pause (animation-play-state), read-as-text and skip all remain valid.
//     The old time-capped recession (≤60 s, the last line still ~90% opaque
//     when the dissolve began) is gone.
//   • title card: the wordmark is primary; "EPISODE IV" (mono kicker) and
//     "THE CURIOSITY FRONTIER" (serif italic, the hero's accent face) are the
//     secondary hierarchy. It dissolves OVER the crawl's first line
//     (AnimatePresence exit); a 1.5s dissolve into the portfolio.
//   • the fade band is generated from the same config — opaque through the
//     readable foreground, a long eased ramp to the vanishing point (38% of
//     the height on every device), so distant lines stay faintly visible.
//   • controls: skip (click/tap, Esc/Enter/Space, the chip), pause/resume
//     (button or P), read as static text (IntroReader), explicit replay from
//     the site footer (`replay` prop; the once-per-session guard is otherwise
//     read once at mount). Never plays under prefers-reduced-motion.
// Copy lives in orrery/system.ts (`intro`) — data-only, owner-approved.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AnimationEvent as ReactAnimationEvent, CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { intro } from './orrery/system';
import { INTRO_TIMING, computeCrawlTiming, countWords, crawlMaskGradient, type CrawlTiming } from './introTiming';
import IntroReader from './IntroReader';

const SEEN_KEY = 'gtrd-intro-v1'; // session-scoped replay guard
const CHIP =
  'cursor-pointer rounded-full border border-white/15 bg-[#070b18]/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#9aa3b8] backdrop-blur transition-colors hover:text-white';
/** 0 blue line · 1 title card · 2 linear crawl · 3 the finale (recession + fade) */
type IntroPhase = 0 | 1 | 2 | 3;

function hasSeen(): boolean {
  try {
    return !!window.sessionStorage.getItem(SEEN_KEY);
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // private mode — the guard simply never sticks
  }
}

/** one human-readable line with the derived numbers — for the DOM, the harness and the owner */
function describeTiming(t: CrawlTiming): string {
  const passage = (t.passageMs / 1000).toFixed(1);
  const exit = (t.exitMs / 1000).toFixed(1);
  const finale = (t.finaleMs / 1000).toFixed(1);
  return `${t.words} words @ ${t.wordsPerMinute} wpm = ${passage}s passage + ${exit}s exit + ${finale}s finale · track ${Math.round(
    t.trackHeight,
  )}px · viewport ${t.viewportHeight}px`;
}

interface IntroCrawlProps {
  /** explicit replay from the site footer — ignores the once-per-session guard */
  replay?: boolean;
  onDone: () => void;
}

export default function IntroCrawl({ replay = false, onDone }: IntroCrawlProps) {
  const reduced = useReducedMotion();
  // the replay decision is read once at mount — replaying belongs to a reload
  // (or to the explicit footer control, which passes `replay`)
  const [playing] = useState(() => replay || !hasSeen());
  const [phase, setPhase] = useState<IntroPhase>(0);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reading, setReading] = useState(false);
  const [timing, setTiming] = useState<CrawlTiming | null>(null);
  const doneRef = useRef(false); // onDone must fire exactly once
  const trackRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef(countWords(intro.paragraphs));

  const finish = useCallback((): void => {
    setReading(false);
    setPaused(false);
    markSeen();
    setLeaving(true); // the overlay fades itself out, then reports onDone
  }, []);

  // straight into the sky: reduced motion, or already seen this session
  useEffect(() => {
    if ((reduced || !playing) && !doneRef.current) {
      doneRef.current = true;
      markSeen();
      onDone();
    }
  }, [reduced, playing, onDone]);

  // phases 0 → 1 → 2 run on timers fed by the one timing config; the crawl
  // ends itself (animationend on the track — which a pause simply delays) by
  // entering phase 3, and the finale's animationend finishes the overlay.
  useEffect(() => {
    if (reduced || !playing || leaving) return;
    if (phase === 0) {
      const t = window.setTimeout(() => setPhase(1), INTRO_TIMING.lineMs);
      return () => window.clearTimeout(t);
    }
    if (phase === 1) {
      const t = window.setTimeout(() => setPhase(2), INTRO_TIMING.titleMs);
      return () => window.clearTimeout(t);
    }
  }, [phase, playing, leaving, reduced]);

  // P4.4.3: measure the track → derive the crawl timing. Layout effect, so the
  // very first painted frame of phase 2 already runs at the derived speed.
  const measure = useCallback((): void => {
    const track = trackRef.current;
    if (!track) return;
    const lines = track.querySelectorAll<HTMLElement>('[data-crawl]');
    const last = lines[lines.length - 1];
    if (!last) return;
    // offsetTop/offsetHeight are layout values — untouched by the tilt/translate
    setTiming(
      computeCrawlTiming({
        words: wordsRef.current,
        trackHeight: last.offsetTop + last.offsetHeight,
        viewportHeight: window.innerHeight,
      }),
    );
  }, []);
  useLayoutEffect(() => {
    if (phase === 2) measure();
  }, [phase, measure]);
  useEffect(() => {
    if (phase < 2) return;
    let raf = 0;
    let alive = true;
    const onResize = (): void => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener('resize', onResize);
    // a late webfont reflows the track → re-derive (a running CSS animation
    // keeps its elapsed time when its duration changes; it never restarts)
    document.fonts.ready.then(() => {
      if (alive) measure();
    });
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [phase, measure]);

  // skip: any click/tap or the usual keys, at any moment — but never from
  // inside a control bar OF THIS OVERLAY (its buttons own their pointer + the
  // keys that activate them: Space/Enter) and never while the reader is up
  // (it has its own Escape handling). Escape is the exception: no button gives
  // it a meaning, and after the reader closes, focus is back on "read as
  // text" — the next Escape must still dismiss the intro (P4.4.4 harness).
  // Scoped to the overlay on purpose: the site footer wraps its replay/read
  // links in data-intro-controls too, and a focused footer button must not
  // swallow Escape right after "replay the intro".
  useEffect(() => {
    if (reduced || !playing || leaving || reading) return;
    const inControls = (target: EventTarget | null): boolean =>
      target instanceof Element && !!target.closest('[data-intro-phase] [data-intro-controls]');
    const onPointer = (e: PointerEvent): void => {
      if (!inControls(e.target)) finish();
    };
    const onKey = (e: KeyboardEvent): void => {
      // P is never a button key, so it toggles from anywhere — even with a
      // control focused (the guard below is for Space/Enter on the buttons)
      if ((e.key === 'p' || e.key === 'P') && phase >= 2) {
        setPaused((p) => !p);
        return;
      }
      if (inControls(e.target) && e.key !== 'Escape') return;
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [reduced, playing, leaving, reading, phase, finish]);

  if (reduced || !playing) return null;

  const mask = crawlMaskGradient();
  const maskStyle: CSSProperties = { WebkitMaskImage: mask, maskImage: mask };
  // the keyframes' endpoints + durations — the only place the CSS learns them.
  // paused = animation-play-state, so the track resumes from the same instant
  // (in phase 2 AND in the finale). `crawl` runs --crawl-from → --crawl-pass;
  // `crawl-finale` picks up at --crawl-pass, at the crawl's own pace (its
  // easing is derived per viewport: --finale-ease) and ends at --crawl-to.
  const trackStyle = timing
    ? ({
        '--crawl-from': `${-timing.startPx}px`,
        '--crawl-pass': `${-(timing.startPx + timing.linearPx)}px`,
        '--crawl-to': `${-(timing.startPx + timing.travelPx)}px`,
        '--crawl-ms': `${timing.linearMs}ms`,
        '--finale-ms': `${timing.finaleMs}ms`,
        '--finale-ease': timing.finaleEase,
        animationPlayState: paused || reading ? 'paused' : 'running',
      } as CSSProperties)
    : undefined;
  // the linear crawl ending = the closing sentence has left the reading band →
  // the finale; the finale ending → the overlay dissolves into the portfolio
  const onCrawlEnd = (e: ReactAnimationEvent<HTMLDivElement>): void => {
    if (e.target !== e.currentTarget) return;
    if (e.animationName === 'crawl' && phase === 2) setPhase(3);
    else if (e.animationName === 'crawl-finale') finish();
  };

  return (
    <>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${intro.title} — introduction`}
        data-intro-phase={phase}
        data-intro-timing={timing ? describeTiming(timing) : undefined}
        aria-hidden={reading || undefined}
        className="fixed inset-0 z-50 select-none overflow-hidden bg-[#04060d]"
        initial={{ opacity: 1 }}
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: leaving ? INTRO_TIMING.leaveMs / 1000 : 0.2, ease: 'easeOut' }}
        onAnimationComplete={() => {
          if (leaving && !doneRef.current) {
            doneRef.current = true;
            onDone();
          }
        }}
      >
        {/* two depths of starfield (dot layers defined in index.css) */}
        <div aria-hidden className="intro-stars intro-stars-a animate-star-a absolute inset-0" />
        <div aria-hidden className="intro-stars intro-stars-b animate-star-b absolute inset-0" />

        {/* phase 0 — the blue line */}
        {phase === 0 && (
          <motion.p
            key="line"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: INTRO_TIMING.lineMs / 1000, times: [0, 0.22, 0.8, 1], ease: 'easeInOut' }}
            className="absolute inset-x-0 top-[38%] px-6 text-center font-display text-2xl font-semibold tracking-wide text-[#7fb2ff] sm:text-4xl"
          >
            {intro.line}
          </motion.p>
        )}

        {/* phase 1 — the title card. P4.4.3: it no longer fades itself out —
            when phase 2 starts it EXITS over 0.9s while the crawl's first line
            is already rising underneath: no empty screen between the two.
            P4.4.4 hierarchy: EPISODE IV (mono kicker) → the wordmark (primary,
            outlined, no glow) → THE CURIOSITY FRONTIER (serif italic — the
            same accent face the hero uses for "creations"). */}
        <AnimatePresence>
          {phase === 1 && (
            <motion.div
              key="title"
              className="absolute inset-0 flex flex-col items-center justify-center px-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1] }}
              exit={{ opacity: 0, transition: { duration: 0.9, ease: 'easeOut' } }}
              transition={{ duration: INTRO_TIMING.titleMs / 1000, times: [0, 0.2, 1], ease: 'easeInOut' }}
            >
              <motion.p
                data-intro-episode
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.6 }}
                className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#ffd9a0] sm:text-xs"
              >
                {intro.episode}
              </motion.p>
              <motion.h1
                data-intro-title
                initial={{ opacity: 0, rotateX: 45, scale: 0.92 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                transition={{ delay: 0.3, duration: 1.4, ease: 'easeOut' }}
                className="mt-5 text-center font-display text-5xl font-bold uppercase leading-none tracking-tight text-transparent sm:text-6xl lg:text-7xl"
                style={{ WebkitTextStroke: '1.5px #ffd9a0' }}
              >
                {intro.title}
              </motion.h1>
              <motion.p
                data-intro-episode-title
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 1.1, ease: 'easeOut' }}
                className="mt-6 text-center font-serif text-2xl font-normal italic tracking-wide text-[#ffd9a0] sm:text-3xl lg:text-4xl"
              >
                {intro.episodeTitle}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* phases 2 + 3 — the crawl, the P4.4.2 layering (review of b30d71c): a
            STATIONARY perspective viewport that also carries the generated
            screen-space mask; inside it a FIXED rotateX(45deg) plane about its
            bottom edge (the near edge); inside that the only moving part — the
            track, starting at the near edge (top-full) and translated along the
            plane's LOCAL axis by the `crawl` keyframes, then by `crawl-finale`.
            The first line starts startVh above the near edge, so it is already
            fully in view while the title dissolves. The plane deliberately has
            NO overflow clip: its own top edge projects to ~59% of the height,
            which would cut the text off in the middle of the fade band (the
            stage clips the near edge). */}
        {phase >= 2 && (
          <div
            data-crawl-stage
            className="intro-crawl-stage absolute inset-0 overflow-hidden"
            style={{
              perspective: `${INTRO_TIMING.perspectiveVh}vh`,
              perspectiveOrigin: `50% ${INTRO_TIMING.originY * 100}%`,
              ...maskStyle,
            }}
          >
            <div className="intro-crawl-plane absolute inset-0 [transform:rotateX(45deg)] [transform-origin:50%_100%]">
              <div
                ref={trackRef}
                data-crawl-track
                data-intro-finale={phase === 3 ? '' : undefined}
                className={`intro-crawl-track absolute inset-x-0 top-full will-change-transform ${
                  phase === 3 ? 'animate-crawl-finale' : 'animate-crawl'
                }`}
                style={trackStyle}
                onAnimationEnd={onCrawlEnd}
              >
                <div className="intro-crawl-text mx-auto w-[88%] max-w-4xl text-left font-display text-2xl font-semibold leading-relaxed text-[#ffd9a0] sm:text-justify sm:text-3xl md:text-4xl">
                  {intro.paragraphs.map((text: string, i: number) => {
                    const closing = i === intro.paragraphs.length - 1;
                    return (
                      <p
                        key={i}
                        data-crawl={`p${i + 1}`}
                        data-crawl-paragraph={i + 1}
                        data-crawl-closing={closing || undefined}
                        className={
                          closing
                            ? // the closing statement: a beat of space, then the
                              // hero's accent face — subtle, no extra decoration
                              'mt-16 text-left font-serif text-2xl font-normal italic leading-snug tracking-normal sm:mt-24 sm:text-4xl md:text-5xl'
                            : // eleven paragraphs: a tighter rhythm than three
                              // long ones, so no gap reads as an empty wait
                              'mb-8 sm:mb-10'
                        }
                      >
                        {text}
                      </p>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* P4.4.3 visitor controls — unobtrusive, but never captured by the
            global skip listeners (data-intro-controls is excluded there, and
            pointerdown is stopped at the bar itself). Valid through the finale. */}
        <div
          data-intro-controls
          className="absolute right-4 top-4 z-10 flex flex-wrap items-center gap-2"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {phase >= 2 && (
            <>
              <button type="button" data-intro-pause className={CHIP} onClick={() => setPaused((p) => !p)}>
                {paused ? '▸ resume' : '❚❚ pause'}
              </button>
              <button type="button" data-intro-read className={CHIP} onClick={() => setReading(true)}>
                read as text
              </button>
            </>
          )}
          <button type="button" data-intro-skip className={CHIP} onClick={finish}>
            {intro.skip} →
          </button>
        </div>

        {/* reading the crawl as static text: the animation is held while the
            reader is open and continues from the same instant on resume */}
        <AnimatePresence>
          {phase >= 2 && reading && (
            <IntroReader key="intro-reader" variant="crawl" onClose={finish} onResume={() => setReading(false)} />
          )}
        </AnimatePresence>
      </motion.div>

      {/* assistive-tech path: the same introduction, invisible on screen */}
      <div className="sr-only">
        <p>{intro.line}</p>
        <p>{intro.episode}</p>
        <h2>{intro.title}</h2>
        <p>{intro.episodeTitle}</p>
        {intro.paragraphs.map((text: string, i: number) => (
          <p key={i}>{text}</p>
        ))}
      </div>
    </>
  );
}

