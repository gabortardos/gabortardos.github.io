// P4.4 (owner request): the Star-Wars-style opening crawl — the arrival
// experience on `/`. The film-accurate technique is pure CSS 3D in three
// layers: a STATIONARY perspective viewport, a FIXED rotateX(45deg) plane
// (transform-origin at its bottom edge) and an inner text track whose
// `crawl` keyframes translate it along the plane's LOCAL axis from below the
// near edge towards the vanishing point — so every line genuinely recedes in
// depth (shrinks, slows, converges) instead of the whole block sliding in
// screen space (the P4.4.2 fix: a `top`-slide keeps each line's width).
// Replaces the old 2.4s Ignition overlay under the same onDone
// contract, so the hero reveal below is untouched. Plays once per browser
// session (sessionStorage guard), is skippable at any moment (click/tap,
// Esc/Enter/Space, or the chip), and never plays under prefers-reduced-motion.
// All copy lives in orrery/system.ts (`intro`) — data-only, swappable without
// touching this animation.
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { intro } from './orrery/system';

const SEEN_KEY = 'gtrd-intro-v1'; // session-scoped replay guard
const LINE_MS = 2600; // phase 0 — the blue line
const TITLE_MS = 3600; // phase 1 — the title card
const CRAWL_MS = 44000; // phase 2 — matches the `crawl` keyframe duration (44s = half speed, owner tuning)

function markSeen(): void {
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // private mode — the guard simply never sticks
  }
}

export default function IntroCrawl({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  // the replay decision is read once at mount — replaying belongs to a reload
  const [playing] = useState(() => {
    try {
      return !window.sessionStorage.getItem(SEEN_KEY);
    } catch {
      return true;
    }
  });
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false); // onDone must fire exactly once

  const finish = useCallback((): void => {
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

  // the three phases run on timers; the crawl ends itself
  useEffect(() => {
    if (reduced || !playing || leaving) return;
    if (phase === 0) {
      const t = window.setTimeout(() => setPhase(1), LINE_MS);
      return () => window.clearTimeout(t);
    }
    if (phase === 1) {
      const t = window.setTimeout(() => setPhase(2), TITLE_MS);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(finish, CRAWL_MS);
    return () => window.clearTimeout(t);
  }, [phase, playing, leaving, reduced, finish]);

  // skip: any click/tap or the usual keys, at any moment
  useEffect(() => {
    if (reduced || !playing || leaving) return;
    const skip = (): void => finish();
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip();
    };
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', onKey);
    };
  }, [reduced, playing, leaving, finish]);

  if (reduced || !playing) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${intro.title} — introduction`}
      className="fixed inset-0 z-50 select-none overflow-hidden bg-[#04060d]"
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: leaving ? 0.8 : 0.2 }}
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
          transition={{ duration: LINE_MS / 1000, times: [0, 0.22, 0.8, 1], ease: 'easeInOut' }}
          className="absolute inset-x-0 top-[38%] px-6 text-center font-display text-2xl font-semibold tracking-wide text-[#7fb2ff] sm:text-4xl"
        >
          {intro.line}
        </motion.p>
      )}

      {/* phase 1 — the title card: the wordmark rises out of its tilt, outlined gold */}
      {phase === 1 && (
        <motion.div
          key="title"
          className="absolute inset-0 flex flex-col items-center justify-center px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: TITLE_MS / 1000, times: [0, 0.2, 0.82, 1], ease: 'easeInOut' }}
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#ffd9a0] sm:text-xs"
          >
            {intro.episode}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, rotateX: 45, scale: 0.92 }}
            animate={{ opacity: 1, rotateX: 0, scale: 1 }}
            transition={{ delay: 0.3, duration: 1.4, ease: 'easeOut' }}
            className="mt-5 text-center font-display text-5xl font-bold uppercase leading-none tracking-tight text-transparent sm:text-7xl"
            style={{
              WebkitTextStroke: '1.5px #ffd9a0',
              textShadow: '0 0 28px rgba(255, 217, 160, 0.35)',
            }}
          >
            {intro.title}
          </motion.h1>
        </motion.div>
      )}

      {/* phase 2 — the crawl (P4.4.2 architecture, three layers):
          1. the perspective viewport — STATIONARY, clipped, and masked so the
             distant text fades into space where the lines converge;
          2. the tilted plane — STATIONARY rotateX(45deg) about its bottom edge;
          3. the inner track — the ONLY moving part. It starts below the near
             edge (`top-full`) and the `crawl` keyframes translate it along the
             plane's LOCAL axis, so each line enters at the bottom in the
             foreground and recedes in genuine depth: continuously smaller,
             slower, both edges converging on ONE vanishing point.
          Geometry: the vanishing point of a 45deg plane sits d·cot(45deg) = d
          above the perspective origin. With perspective 37vh and the origin at
          75% height that is 38% of the viewport height on EVERY device — so
          the convergence point does not drift between desktop/mobile/landscape.
          The plane also clips its content (`overflow-hidden`) in LOCAL space:
          nothing below the near edge — where the projection would swell towards
          the camera plane — is ever painted, so a line appears at the bottom edge
          at exactly scale 1 and nothing behind the camera is rasterised. */}
      {phase === 2 && (
        <div className="intro-crawl-mask absolute inset-0 overflow-hidden [perspective:37vh] [perspective-origin:50%_75%]">
          <div className="absolute inset-0 overflow-hidden [transform:rotateX(45deg)] [transform-origin:50%_100%]">
            <div className="animate-crawl absolute inset-x-0 top-full will-change-transform">
              <div className="mx-auto w-[88%] max-w-4xl text-left font-display text-2xl font-semibold leading-relaxed text-[#ffd9a0] sm:text-justify sm:text-3xl lg:text-4xl">
                {intro.paragraphs.map((p, i) => (
                  <p key={i} data-crawl={`p${i + 1}`} className="mb-10">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={finish}
        className="absolute bottom-5 right-5 z-10 cursor-pointer rounded-full border border-white/15 bg-[#070b18]/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#9aa3b8] backdrop-blur transition-colors hover:text-white"
      >
        {intro.skip} →
      </button>
    </motion.div>
  );
}