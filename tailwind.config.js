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
        // injects them as --crawl-from / --crawl-to / --crawl-ms on the track;
        // the fallbacks below only apply if those variables were ever missing.
        crawl: 'crawl var(--crawl-ms, 150000ms) linear forwards',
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
        // above the near edge and travels until the LAST line has receded into
        // the fade band — so every line shrinks, decelerates and converges on
        // one vanishing point, like the film. (The former `top: 100% → -170%`
        // slide moved the tilted block in screen space only — each line kept
        // its projected width; flagged by an independent review of b30d71c.)
        // P4.4.3: the two endpoints and the duration are CSS variables set
        // per viewport from the ONE timing config (src/pages/mockups/
        // introTiming.ts) — the review of c48551e measured the fixed 44s at
        // ~477 words per minute, far past a readable pace. Fallbacks = the
        // P4.4.2 constants, used only if the variables are missing.
        crawl: {
          '0%': { transform: 'translateY(var(--crawl-from, 0%))' },
          '100%': { transform: 'translateY(var(--crawl-to, -185%))' },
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
