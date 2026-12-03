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

// P4.4.3 — the crawl speed is derived, not hardcoded. These tests pin the
// arithmetic the independent review asked for: word count → passage time at
// the target pace, recession solved from the geometry and bounded by time,
// fade band from the same numbers. Track heights below are the values the
// browser MEASURED (p3.offsetTop + offsetHeight, Space Grotesk loaded) during
// the P4.4.3 real-time verification (design/verify-crawl.mjs → report.json):
// desktop 1440×900 → 1056px, mobile 390×844 → 1640px, tablet 820×1180 → 1216px,
// landscape 844×390 → 1176px.
describe('intro crawl timing (P4.4.3)', () => {
  it('counts the actual narrative words — 189 for the shipped manifesto', () => {
    expect(countWords(intro.paragraphs)).toBe(189);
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
    for (const y of [0.98, 0.9, 0.8, 0.65, 0.59, 0.5, 0.42]) {
      const u = solvePlaneTravel(y, 900);
      expect(projectY(u, 900)).toBeCloseTo(y, 6);
    }
    expect(projectY(0, 900)).toBeCloseTo(1, 6); // the near edge projects onto itself
  });

  const cases = [
    { name: 'desktop 1440x900', viewportHeight: 900, trackHeight: 1056, recedeS: 60.0 },
    { name: 'mobile 390x844', viewportHeight: 844, trackHeight: 1640, recedeS: 50.5 },
    { name: 'tablet 820x1180', viewportHeight: 1180, trackHeight: 1216, recedeS: 60.0 },
    { name: 'landscape 844x390', viewportHeight: 390, trackHeight: 1176, recedeS: 32.1 },
  ];
  for (const c of cases) {
    it(`derives a cinematic passage + bounded recession on ${c.name}`, () => {
      const t = computeCrawlTiming({ words: 189, trackHeight: c.trackHeight, viewportHeight: c.viewportHeight });
      const passageS = t.passageMs / 1000;
      const recedeS = (t.totalMs - t.passageMs) / 1000;
      // the review's brief: readable passage ≈ 75–85 s, then time to recede
      expect(passageS).toBeGreaterThanOrEqual(75);
      expect(passageS).toBeLessThanOrEqual(85);
      expect(189 / (passageS / 60)).toBeCloseTo(INTRO_TIMING.wordsPerMinute, 0);
      expect(recedeS).toBeGreaterThan(15); // a real recession tail, never a cut-off
      expect(recedeS).toBeLessThanOrEqual(INTRO_TIMING.maxRecessionMs / 1000 + 1e-6); // …never an endurance test
      expect(t.totalMs / 1000).toBeLessThan(165);
      // the numbers the browser reported for this viewport (data-intro-timing)
      expect(recedeS).toBeCloseTo(c.recedeS, 0);
      // the last line ends inside the fade band: never short of the configured
      // end position, and never past the reading band's top edge
      const endScreenY = projectY(t.recedePx, c.viewportHeight);
      expect(endScreenY).toBeGreaterThanOrEqual(INTRO_TIMING.endY - 1e-6);
      expect(endScreenY).toBeLessThan(INTRO_TIMING.fadeFromY);
      expect(INTRO_TIMING.endY).toBeLessThan(INTRO_TIMING.fadeFromY);
      expect(INTRO_TIMING.endY).toBeGreaterThan(vanishingPointY());
      // the first line is already peeking in when the title fades
      expect(t.startPx / c.viewportHeight).toBeCloseTo(INTRO_TIMING.startVh / 100, 6);
      // constant speed: the recession takes exactly travel/speed
      expect(t.travelPx / t.speedPxPerMs).toBeCloseTo(t.totalMs, 3);
    });
  }

  it('bounds the recession by time on very tall viewports (the position bound alone would take minutes)', () => {
    const t = computeCrawlTiming({ words: 189, trackHeight: 1216, viewportHeight: 2200 });
    expect((t.totalMs - t.passageMs) / 1000).toBeCloseTo(INTRO_TIMING.maxRecessionMs / 1000, 3);
    const tallEndY = projectY(t.recedePx, 2200);
    expect(tallEndY).toBeGreaterThan(INTRO_TIMING.endY); // the time cap stops it short of the configured end…
    expect(tallEndY).toBeLessThan(0.9); // …but it has still left the foreground; the dissolve finishes the exit
    const wide = computeCrawlTiming({ words: 189, trackHeight: 1176, viewportHeight: 390 });
    expect((wide.totalMs - wide.passageMs) / 1000).toBeLessThan(INTRO_TIMING.maxRecessionMs / 1000); // position bound wins
    expect(projectY(wide.recedePx, 390)).toBeCloseTo(INTRO_TIMING.endY, 6);
  });

  it('generates the fade band from the config — opaque through the foreground, gone at the vanishing point', () => {
    const g = crawlMaskGradient();
    expect(g).toContain('to top');
    expect(g).toContain(`black ${+(1 - INTRO_TIMING.fadeFromY) * 100}%`);
    expect(g).toContain(`transparent ${+(1 - INTRO_TIMING.fadeToY) * 100}%`);
    const alphas = [...g.matchAll(/rgba\(0,0,0,([\d.]+)\)/g)].map((m) => +(m[1] ?? '0'));
    expect(alphas.length).toBeGreaterThan(2);
    expect(alphas.every((a, i) => i === 0 || a < (alphas[i - 1] ?? 1))).toBe(true); // monotonic, no bump
    // the ramp: fully legible in the reading band, visibly faded by the configured
    // end position, a faint trace left near the vanishing point, gone exactly there
    expect(crawlFadeAlpha(0.9)).toBe(1);
    expect(crawlFadeAlpha(INTRO_TIMING.fadeFromY)).toBe(1);
    expect(crawlFadeAlpha(INTRO_TIMING.endY)).toBeLessThan(0.65);
    expect(crawlFadeAlpha(INTRO_TIMING.endY)).toBeGreaterThan(0.4);
    expect(crawlFadeAlpha(0.45)).toBeGreaterThan(0.03);
    expect(crawlFadeAlpha(INTRO_TIMING.fadeToY)).toBe(0);
    expect(crawlFadeAlpha(0.3)).toBe(0);
  });
});
