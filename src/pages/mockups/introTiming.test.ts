import { describe, expect, it } from 'vitest';
import { intro } from './orrery/system';
import {
  INTRO_TIMING,
  computeCrawlTiming,
  countWords,
  crawlFadeAlpha,
  crawlMaskGradient,
  projectY,
  solvePlaneTravel,
  vanishingPointY,
} from './introTiming';

// P4.4.3 + P4.4.4 — the crawl speed is derived, not hardcoded. These tests pin
// the arithmetic: word count → passage time at the target pace; exit solved
// from the geometry (the closing sentence crosses the reading band at the SAME
// pace, never rushed); a fixed finale that ends exactly at `finaleEndY` and
// STARTS at exactly the crawl's pace (its easing is derived per viewport);
// fade band generated from the same numbers. Track heights below are the
// values the browser MEASURED (last line's offsetTop + offsetHeight, fonts
// loaded) during the P4.4.4 real-time verification (design/verify-crawl.mjs →
// report.json): desktop 1440×900 → 2064px, mobile 390×844 → 2998px, tablet
// 820×1180 → 2384px, landscape 844×390 → 2304px.
const WORDS = countWords(intro.paragraphs);

describe('intro crawl timing (P4.4.3 + P4.4.4)', () => {
  it('counts the actual narrative words — 250 for "The Curiosity Frontier"', () => {
    expect(WORDS).toBe(250);
    expect(intro.paragraphs).toHaveLength(11);
    const closing = intro.paragraphs[intro.paragraphs.length - 1] ?? '';
    expect(countWords([closing])).toBe(4); // "Welcome to my universe."
    expect(countWords(['a — b', '“quoted” half-built', ''])).toBe(4);
    expect(countWords([])).toBe(0);
  });

  it('keeps the target reading pace inside the reviewed 135–150 wpm band', () => {
    expect(INTRO_TIMING.wordsPerMinute).toBeGreaterThanOrEqual(135);
    expect(INTRO_TIMING.wordsPerMinute).toBeLessThanOrEqual(150);
  });

  it('places the vanishing point of the plane on every viewport at 38% height', () => {
    expect(vanishingPointY()).toBeCloseTo(0.38, 6);
    expect(solvePlaneTravel(vanishingPointY(), 900)).toBe(Infinity);
    expect(solvePlaneTravel(0.3, 900)).toBe(Infinity); // above the vanishing point: unreachable
  });

  it('projectY and solvePlaneTravel are inverses across the readable band', () => {
    for (const y of [0.98, 0.9, 0.8, 0.65, 0.59, 0.5, 0.43, 0.42]) {
      const u = solvePlaneTravel(y, 900);
      expect(projectY(u, 900)).toBeCloseTo(y, 6);
    }
    expect(projectY(0, 900)).toBeCloseTo(1, 6); // the near edge projects onto itself
  });

  const cases = [
    { name: 'desktop 1440x900', viewportHeight: 900, trackHeight: 2064, totalS: 147.9 },
    { name: 'mobile 390x844', viewportHeight: 844, trackHeight: 2998, totalS: 136.2 },
    { name: 'tablet 820x1180', viewportHeight: 1180, trackHeight: 2384, totalS: 152.4 },
    { name: 'landscape 844x390', viewportHeight: 390, trackHeight: 2304, totalS: 127.9 },
  ];
  for (const c of cases) {
    it(`derives passage + exit + finale on ${c.name}`, () => {
      const t = computeCrawlTiming({ words: WORDS, trackHeight: c.trackHeight, viewportHeight: c.viewportHeight });
      // passage = words / wpm: identical on every viewport, ≈1m45s for 250 words
      expect(t.passageMs / 1000).toBeCloseTo((WORDS / INTRO_TIMING.wordsPerMinute) * 60, 3);
      expect(t.passageMs / 1000).toBeGreaterThan(100);
      expect(t.passageMs / 1000).toBeLessThan(115);
      // constant speed along the plane through passage AND exit
      expect(t.speedPxPerMs).toBeCloseTo(t.passagePx / t.passageMs, 12);
      expect(t.exitMs).toBeCloseTo(t.exitPx / t.speedPxPerMs, 3);
      expect(t.linearPx).toBeCloseTo(t.passagePx + t.exitPx, 6);
      expect(t.linearMs).toBeCloseTo(t.passageMs + t.exitMs, 3);
      // exit: when the linear crawl ends, the closing sentence's bottom edge has
      // just crossed the whole reading band (solved from fadeFromY)
      expect(projectY(t.exitPx, c.viewportHeight)).toBeCloseTo(INTRO_TIMING.fadeFromY, 6);
      expect(t.exitPx).toBeGreaterThan(0);
      // finale: a fixed duration, carrying the closing sentence to exactly finaleEndY
      expect(t.finaleMs).toBe(INTRO_TIMING.finaleMs);
      expect(t.finaleMs / 1000).toBeGreaterThanOrEqual(8);
      expect(t.finaleMs / 1000).toBeLessThanOrEqual(12);
      expect(projectY(t.exitPx + t.finalePx, c.viewportHeight)).toBeCloseTo(INTRO_TIMING.finaleEndY, 6);
      expect(INTRO_TIMING.finaleEndY).toBeLessThan(INTRO_TIMING.fadeFromY);
      expect(INTRO_TIMING.finaleEndY).toBeGreaterThan(vanishingPointY());
      expect(t.finalePx).toBeGreaterThan(0);
      expect(t.travelPx).toBeCloseTo(t.linearPx + t.finalePx, 6);
      expect(t.totalMs).toBeCloseTo(t.linearMs + t.finaleMs, 6);
      // the whole crawl stays under the owner's ceiling on the shipped viewports
      expect(t.totalMs / 1000).toBeLessThan(170);
      // the numbers the browser reported for this viewport (data-intro-timing)
      expect(t.totalMs / 1000).toBeCloseTo(c.totalS, 0);
      // the first line is already peeking in when the title fades
      expect(t.startPx / c.viewportHeight).toBeCloseTo(INTRO_TIMING.startVh / 100, 6);
    });
  }

  it('derives the finale easing so it starts at EXACTLY the crawl\'s pace — a velocity-continuous handover on every viewport', () => {
    const easeOf = (viewportHeight: number, trackHeight: number) => computeCrawlTiming({ words: WORDS, trackHeight, viewportHeight });
    // a cubic-bezier(x1, y1, x2, y2) leaves its start with slope y1/x1 — a
    // fraction of its average speed; the first browser run of a fixed curve
    // (0.55, 0.06, …) measured the finale leaving at ×1.2–3.5 the crawl's pace
    const handlesOf = (ease: string): [number, number, number, number] => {
      // a valid, well-formed curve — four numbers, the configured fixed handles
      const h = (/^cubic-bezier\(([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)\)$/.exec(ease)?.slice(1) ?? []).map(Number) as [number, number, number, number];
      expect(Number.isFinite(h[0] + h[1] + h[2] + h[3])).toBe(true);
      expect(h[0]).toBe(INTRO_TIMING.finaleEaseX1);
      expect(h[0]).toBeGreaterThan(0);
      expect(h[0]).toBeLessThan(1);
      expect(h[2]).toBe(INTRO_TIMING.finaleEaseX2);
      expect(h[3]).toBe(INTRO_TIMING.finaleEaseY2);
      return h;
    };
    for (const c of cases) {
      const t = easeOf(c.viewportHeight, c.trackHeight);
      const [x1, y1, , y2] = handlesOf(t.finaleEase);
      expect(y1).toBeGreaterThanOrEqual(0);
      expect(y1).toBeLessThanOrEqual(1);
      expect(y1).toBeLessThan(y2); // a pure ease-in: the first handle sits below the second
      // initial plane speed of the finale = the crawl's speed (to 0.1 px/s)
      const initialPxPerS = (y1 / x1) * (t.finalePx / t.finaleMs) * 1000;
      expect(initialPxPerS).toBeCloseTo(t.speedPxPerMs * 1000, 1);
      // the curve's average is many times its start — it really accelerates
      // (×25 on desktop, ×10 on landscape, on the plane, before projection)
      expect(t.finalePx / t.finaleMs / t.speedPxPerMs).toBeGreaterThan(5);
    }
    // one fixed curve cannot serve every viewport: the crawl's pace depends on
    // the track, the finale's travel on the viewport height
    const curves = new Set(cases.map((c) => easeOf(c.viewportHeight, c.trackHeight).finaleEase));
    expect(curves.size).toBe(cases.length);
    // the shipped numbers (design/timing-scratch.mts): desktop and landscape
    expect(easeOf(900, 2064).finaleEase).toBe('cubic-bezier(0.55, 0.0219, 0.68, 0.19)');
    expect(easeOf(390, 2304).finaleEase).toBe('cubic-bezier(0.55, 0.05749, 0.68, 0.19)');
    // a degenerate travel (no room to recede) must still yield a valid, linear curve
    const flat = computeCrawlTiming({ words: WORDS, trackHeight: 2064, viewportHeight: 900 }, { ...INTRO_TIMING, finaleEndY: INTRO_TIMING.fadeFromY });
    expect(flat.finalePx).toBe(0);
    const [fx, fy] = handlesOf(flat.finaleEase);
    expect(fy / fx).toBe(1);
  });

  it('gives every viewport the same ending — the exit is geometric (no time cap), the finale is fixed', () => {
    const tall = computeCrawlTiming({ words: WORDS, trackHeight: 2064, viewportHeight: 2200 });
    expect(projectY(tall.exitPx, 2200)).toBeCloseTo(INTRO_TIMING.fadeFromY, 6);
    expect(projectY(tall.exitPx + tall.finalePx, 2200)).toBeCloseTo(INTRO_TIMING.finaleEndY, 6);
    expect(tall.finaleMs).toBe(INTRO_TIMING.finaleMs);
    expect(Number.isFinite(tall.exitPx)).toBe(true);
    expect(Number.isFinite(tall.finalePx)).toBe(true);
    // the exit grows with the height (the same screen fraction is more plane to
    // cover) but stays a tail, never an endurance test
    expect(tall.exitMs / 1000).toBeGreaterThan(60);
    expect(tall.exitMs / 1000).toBeLessThan(120);
  });

  it('generates the fade band from the config — opaque through the foreground, gone at the vanishing point', () => {
    const g = crawlMaskGradient();
    expect(g).toContain('to top');
    expect(g).toContain(`black ${+(1 - INTRO_TIMING.fadeFromY) * 100}%`);
    expect(g).toContain(`transparent ${+(1 - INTRO_TIMING.fadeToY) * 100}%`);
    const alphas = [...g.matchAll(/rgba\(0,0,0,([\d.]+)\)/g)].map((m) => +(m[1] ?? '0'));
    expect(alphas.length).toBeGreaterThan(2);
    expect(alphas.every((a, i) => i === 0 || a < (alphas[i - 1] ?? 1))).toBe(true); // monotonic, no bump
    // the ramp: fully legible in the reading band, then thinning fast — the
    // finale ends where the mask has faded the closing sentence to under 10%,
    // a faint trace remains near the vanishing point, gone exactly there
    expect(crawlFadeAlpha(0.9)).toBe(1);
    expect(crawlFadeAlpha(INTRO_TIMING.fadeFromY)).toBe(1);
    expect(crawlFadeAlpha(0.6)).toBeGreaterThan(0.5);
    // half-way through the band the text is ≈half faded — a continuous ramp
    expect(crawlFadeAlpha(0.55)).toBeGreaterThan(0.4);
    expect(crawlFadeAlpha(0.55)).toBeLessThan(0.6);
    expect(crawlFadeAlpha(INTRO_TIMING.finaleEndY)).toBeLessThan(0.1);
    expect(crawlFadeAlpha(INTRO_TIMING.finaleEndY)).toBeGreaterThan(0.05);
    expect(crawlFadeAlpha(0.45)).toBeGreaterThan(0.03);
    expect(crawlFadeAlpha(INTRO_TIMING.fadeToY)).toBe(0);
    expect(crawlFadeAlpha(0.3)).toBe(0);
  });
});
