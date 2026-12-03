/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        body: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
        // P4.4: opening-crawl intro (see src/pages/mockups/IntroCrawl.tsx).
        // P4.4.3: duration and travel are NOT set here any more. IntroCrawl
        // derives them from the measured track + viewport (introTiming.ts) and
        // injects them as --crawl-from / --crawl-pass / --crawl-to / --crawl-ms
        // on the track; the fallbacks below only apply if those variables were
        // ever missing.
        crawl: 'crawl var(--crawl-ms, 150000ms) linear forwards',
        // P4.4.4 — the finale. Phase 2's linear `crawl` ends at --crawl-pass and
        // `crawl-finale` starts from the SAME value (no reset frame), easing in
        // over --finale-ms with --finale-ease — a cubic-bezier IntroCrawl
        // DERIVES per viewport (introTiming.ts: its initial slope is the
        // crawl's pace, so the handover is velocity-continuous; then the ease-in
        // along the plane projects as a continuous on-screen acceleration,
        // ≈4 → 31 → 10 px/s on desktop, and the natural perspective settle).
        // The fixed curve below is only the fallback for a missing variable: a
        // browser run measured it leaving at ×1.2–3.5 the crawl's pace. A
        // second, opacity-only animation holds the text fully opaque for the
        // first 40% (the closing sentence stays readable while it gathers
        // speed) and fades it to 0 by the end, on top of the stationary
        // distance mask.
        'crawl-finale':
          'crawl-finale var(--finale-ms, 10000ms) var(--finale-ease, cubic-bezier(0.55, 0.06, 0.68, 0.19)) forwards, crawl-finale-fade var(--finale-ms, 10000ms) ease-in-out forwards',
        'star-a': 'twinkle-a 3.4s ease-in-out infinite',
        'star-b': 'twinkle-b 5.6s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        // P4.4.2 — genuine depth travel. The perspective viewport and the
        // rotateX(45deg) plane are STATIONARY; only the INNER track animates,
        // translateY along the plane's LOCAL axis: it starts a line's height
        // above the near edge and travels until the LAST line has left the
        // reading band — so every line shrinks, decelerates and converges on
        // one vanishing point, like the film. (The former `top: 100% → -170%`
        // slide moved the tilted block in screen space only — each line kept
        // its projected width; flagged by an independent review of b30d71c.)
        // P4.4.3: the endpoints and the durations are CSS variables set per
        // viewport from the ONE timing config (src/pages/mockups/
        // introTiming.ts) — the review of c48551e measured the fixed 44s at
        // ~477 words per minute, far past a readable pace. Fallbacks = the
        // P4.4.2 constants, used only if the variables are missing.
        // P4.4.4: the linear crawl stops at --crawl-pass (closing sentence just
        // out of the reading band); the finale keyframes take it from there to
        // --crawl-to, deep inside the fade band.
        crawl: {
          '0%': { transform: 'translateY(var(--crawl-from, 0%))' },
          '100%': { transform: 'translateY(var(--crawl-pass, -185%))' },
        },
        'crawl-finale': {
          '0%': { transform: 'translateY(var(--crawl-pass, -185%))' },
          '100%': { transform: 'translateY(var(--crawl-to, -260%))' },
        },
        'crawl-finale-fade': {
          '0%, 40%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'twinkle-a': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
        'twinkle-b': {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.6' },
        },
      },
    },
  },
  plugins: [],
};
