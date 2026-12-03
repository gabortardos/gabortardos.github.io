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
        // P4.4: opening-crawl intro (see src/pages/mockups/IntroCrawl.tsx)
        crawl: 'crawl 44s linear forwards',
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
        // translateY in the plane's LOCAL axis: it starts below the near edge
        // and travels 185% of its own height up the plane (enough for the last
        // line to pass the fade line well before 44s on every viewport; the
        // per-viewport measurements live in design/verify-crawl.mjs). Because the
        // translation composes inside the tilt, every line recedes in z while
        // it rises — continuously shrinking, decelerating and converging on one
        // vanishing point, like the film. (The former `top: 100% → -170%` slide
        // moved the tilted block in screen space only — each line kept its
        // projected width; flagged by an independent review of b30d71c.)
        crawl: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-185%)' },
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
