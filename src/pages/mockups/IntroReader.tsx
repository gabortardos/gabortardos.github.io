// P4.4.3 — the introduction as plain, scrollable text. Two entry points:
// mid-crawl (the "read as text" control pauses the animation and shows this on
// top; "back to the crawl" resumes exactly where it was) and from the site
// footer ("read the intro" — and the ONLY intro offered under
// prefers-reduced-motion, where the animation never plays). Same starfield,
// same blue line / episode kicker / warm-gold wordmark / episode subtitle and
// paragraphs as the crawl, so the identity is continuous — just readable at
// the visitor's pace. P4.4.4: the closing statement carries the crawl's
// emphasis (a beat of space + the serif-italic accent face).
import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { intro } from './orrery/system';

const CHIP =
  'cursor-pointer rounded-full border border-white/15 bg-[#070b18]/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#9aa3b8] backdrop-blur transition-colors hover:text-white';

export const INTRO_READER_LABEL = `${intro.title} — introduction (text)`;

export default function IntroReader({
  variant,
  onClose,
  onResume,
}: {
  /** `crawl` — shown over a paused crawl; `site` — opened from the footer */
  variant: 'crawl' | 'site';
  /** close the reader: from the crawl this SKIPS the intro; from the site it just returns */
  onClose: () => void;
  /** only for `crawl`: lift the reader and let the animation continue */
  onResume?: () => void;
}) {
  const reduced = useReducedMotion();

  // Escape: back to the crawl when there is one, otherwise just close
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (variant === 'crawl' && onResume) onResume();
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [variant, onClose, onResume]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={INTRO_READER_LABEL}
      data-intro-reader={variant}
      className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[#04060d]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.45, ease: 'easeOut' }}
    >
      <div aria-hidden className={`intro-stars intro-stars-a absolute inset-0 ${reduced ? '' : 'animate-star-a'}`} />
      <div aria-hidden className={`intro-stars intro-stars-b absolute inset-0 ${reduced ? '' : 'animate-star-b'}`} />

      <div
        data-intro-controls
        className="fixed right-5 top-5 z-10 flex items-center gap-2"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {variant === 'crawl' && onResume && (
          <button type="button" onClick={onResume} className={CHIP} title="Back to the animation (Esc)">
            ▸ back to the crawl
          </button>
        )}
        <button type="button" onClick={onClose} className={CHIP}>
          {variant === 'crawl' ? `${intro.skip} →` : '✕ close'}
        </button>
      </div>

      <article className="relative mx-auto flex min-h-full w-[88%] max-w-2xl select-text flex-col justify-center py-20 sm:py-24">
        <header>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#7fb2ff] sm:text-xs">{intro.line}</p>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.4em] text-[#ffd9a0] sm:text-xs">{intro.episode}</p>
          <h2 className="mt-4 font-display text-3xl font-bold uppercase leading-none tracking-tight text-[#ffd9a0] sm:text-5xl">
            {intro.title}
          </h2>
          {/* P4.4.4: the episode subtitle — the title card's secondary line, same hierarchy as the crawl */}
          <p className="mt-3 font-serif text-2xl font-normal italic tracking-wide text-[#ffd9a0] sm:text-3xl">
            {intro.episodeTitle}
          </p>
        </header>
        <div className="mt-10 space-y-6 font-display text-lg font-medium leading-relaxed text-[#ffd9a0] sm:text-xl sm:leading-8">
          {intro.paragraphs.map((p, i) => (
            <p
              key={i}
              data-crawl-text={`p${i + 1}`}
              data-crawl-closing={i === intro.paragraphs.length - 1 || undefined}
              className={
                // the closing statement gets the same beat of space + accent face as in the crawl
                i === intro.paragraphs.length - 1 ? '!mt-14 font-serif text-2xl font-normal italic tracking-normal sm:text-3xl' : undefined
              }
            >
              {p}
            </p>
          ))}
        </div>
        <footer className="mt-12 font-mono text-[10px] uppercase tracking-[0.25em] text-[#6f7a99]">
          {variant === 'crawl' ? 'the crawl, as text — read at your own pace' : 'the opening crawl, as it reads'}
        </footer>
      </article>
    </motion.div>
  );
}
