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
        // the classic technique: `top` travels 100% → -170% on an absolutely
        // positioned plane that is rotateX(45°)-tilted inside a perspective
        // viewport (vanishing point at 38% height), so distant lines shrink
        // hard into the upper third — the film's "recede to the back and up"
        crawl: {
          '0%': { top: '100%' },
          '100%': { top: '-170%' },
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
