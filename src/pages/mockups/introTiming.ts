// P4.4.3 — the ONE authoritative timing configuration for the opening crawl.
// The independent review of c48551e measured that the fixed 44s made the
// narrative pass the foreground entry at ~477 words per minute, and that the
// fade band cut the text off at 64% of the viewport height while the vanishing
// point of the plane sits at 38% — the text never visibly travelled into the
// distance. Nothing in the crawl is timed by hand any more: the duration is
// DERIVED from the actual word count, the measured track height and the
// viewport, and the fade band is generated from the same numbers. The CSS
// keyframes (tailwind.config), the React phases and the verification harness
// all read from here — change a knob, re-run the harness, nothing else.
//
// P4.4.4 — the ending is a DEDICATED SEQUENCE instead of a time-capped tail.
// The old recession let the linear crawl run on until the last line reached
// 57% height or 60 s had passed — on desktop/tablet the dissolve then started
// with the last line still ~85–95% opaque (it had barely moved: the same
// plane speed projects to ~3 px/s up there). Now the crawl has three parts:
//   1. passage  — words / wpm: the narrative passes the foreground entry;
//   2. exit     — the SAME speed, until the closing sentence's bottom edge has
//                 crossed the whole reading band (fadeFromY): never rushed;
//   3. finale   — a fixed ~10 s: the track accelerates smoothly up the plane,
//                 starting at EXACTLY the crawl's pace (the easing is derived
//                 per viewport, see computeCrawlTiming — a fixed curve was
//                 measured leaving at ×1.2–3.5 the crawl's pace), which
//                 projects as a continuous on-screen acceleration, while its
//                 opacity fades to 0, so the invitation visibly disappears
//                 among the stars — then the overlay dissolves into the live
//                 sky.

export interface IntroTimingConfig {
  /** phase 0 — the blue line (fade in, hold, fade out) */
  lineMs: number;
  /** phase 1 — the title card (in by ~2s, then held until this moment) */
  titleMs: number;
  /** phase 3 — the overlay dissolving into the live portfolio */
  leaveMs: number;
  /** target reading pace: words passing the foreground entry per minute (review: 135–150) */
  wordsPerMinute: number;
  // --- geometry; must mirror the phase-2 classes in IntroCrawl.tsx ---
  /** perspective distance of the viewport, in vh */
  perspectiveVh: number;
  /** perspective origin, as a fraction of the viewport height (from the top) */
  originY: number;
  /** tilt of the plane about its bottom edge, in degrees */
  tiltDeg: number;
  /** the first line starts this far above the near edge, in vh — already peeking in as the title fades */
  startVh: number;
  /** screen y (fraction of the height) where the distance fade BEGINS — fully legible below it */
  fadeFromY: number;
  /** screen y where the fade completes — the vanishing point of the plane */
  fadeToY: number;
  /**
   * screen y the closing sentence has receded to when the finale ends — deep
   * inside the fade band (mask alpha ≈ 0.1, projected scale ≈ 8%), just short
   * of the vanishing point: it disappears among the stars, never snaps.
   */
  finaleEndY: number;
  /** the dedicated cinematic recession AFTER the closing sentence has left the reading band (brief: 8–12 s) */
  finaleMs: number;
  /**
   * the finale's easing along the plane as a CSS cubic-bezier(x1, y1, x2, y2)
   * on travel vs time. x2/y2 shape the late rush into the distance; y1 is NOT
   * a constant — computeCrawlTiming derives it per viewport so that the
   * curve's initial slope y1/x1 equals crawlSpeed / averageFinaleSpeed (the
   * crawl's pace depends on the track height, the finale's travel on the
   * viewport height: the ratio spans ~3.5–10% on the shipped viewports). The
   * first browser run of a fixed curve (0.55, 0.06, …) measured the finale
   * leaving at ×1.2–3.5 the crawl's on-screen pace — a visible kick.
   */
  finaleEaseX1: number;
  finaleEaseX2: number;
  finaleEaseY2: number;
}

export const INTRO_TIMING: IntroTimingConfig = {
  lineMs: 4000,
  titleMs: 6600,
  leaveMs: 1500,
  wordsPerMinute: 142,
  perspectiveVh: 37,
  originY: 0.75,
  tiltDeg: 45,
  startVh: 7,
  fadeFromY: 0.65,
  fadeToY: 0.38,
  finaleEndY: 0.43,
  finaleMs: 10000,
  finaleEaseX1: 0.55,
  finaleEaseX2: 0.68,
  finaleEaseY2: 0.19,
};

type Geometry = Pick<IntroTimingConfig, 'perspectiveVh' | 'originY' | 'tiltDeg'>;

/** Words that carry letters or digits — standalone dashes and quotes are not words. */
export function countWords(texts: readonly string[]): number {
  const matches = texts.join(' ').match(/[\p{L}\p{N}]+(?:[’'\-][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

/**
 * Screen y (fraction of the viewport height) at which a line sits after it has
 * travelled `u` px up the tilted plane from the near (bottom) edge. The plane
 * is rotateX(tilt) about its bottom edge, which sits `originY` above the bottom
 * of the viewport; the perspective origin is at `originY`. Perspective scales
 * a point at depth u·sin(tilt) by d / (d + u·sin(tilt)).
 */
export function projectY(u: number, viewportHeight: number, cfg: Geometry = INTRO_TIMING): number {
  const d = (cfg.perspectiveVh / 100) * viewportHeight;
  const theta = (cfg.tiltDeg * Math.PI) / 180;
  const b = (1 - cfg.originY) * viewportHeight; // the near edge, below the perspective origin
  const s = d / (d + u * Math.sin(theta));
  return cfg.originY + ((b - u * Math.cos(theta)) * s) / viewportHeight;
}

/**
 * Inverse of projectY: how far up the plane a line must travel to project to
 * screen y. Returns Infinity at or above the vanishing point (originY − d·cot(tilt)).
 */
export function solvePlaneTravel(y: number, viewportHeight: number, cfg: Geometry = INTRO_TIMING): number {
  const d = (cfg.perspectiveVh / 100) * viewportHeight;
  const theta = (cfg.tiltDeg * Math.PI) / 180;
  const b = (1 - cfg.originY) * viewportHeight;
  const yRel = (y - cfg.originY) * viewportHeight;
  const denom = yRel * Math.sin(theta) + d * Math.cos(theta);
  if (denom <= 1e-6) return Infinity;
  return (d * (b - yRel)) / denom;
}


/**
 * The crawl in numbers, derived from the measured track + viewport. The React
 * component injects the endpoints/durations as CSS variables (see the
 * `crawl` / `crawl-finale` keyframes in tailwind.config.js):
 *   --crawl-from = −startPx        --crawl-pass = −(startPx + linearPx)
 *   --crawl-to   = −(startPx + travelPx)      --crawl-ms = linearMs      --finale-ms
 *   --finale-ease = the finale's CSS timing function (derived, see finaleEase)
 * The linear `crawl` animation runs passage + exit; `crawl-finale` then picks
 * up from EXACTLY where it stopped (its 0% is --crawl-pass) — no reset — and
 * at EXACTLY the crawl's speed (its easing starts with the crawl's slope).
 */
export interface CrawlTiming {
  words: number;
  /** measured: top of the track to the bottom of the last line (no trailing margin) */
  trackHeight: number;
  viewportHeight: number;
  /** the first line starts this far above the near edge */
  startPx: number;
  /** words / wordsPerMinute — the time the narrative takes to pass the foreground entry */
  passageMs: number;
  /** track speed along the plane's local axis during passage + exit (constant: perspective alone decelerates it on screen) */
  speedPxPerMs: number;
  /** trackHeight − startPx: the last line's bottom edge travels from the track's start down to the near edge */
  passagePx: number;
  /** travel beyond the near edge until the closing sentence's bottom edge has crossed the reading band (solved from fadeFromY) */
  exitPx: number;
  /** exitPx at the crawl pace — the closing sentence crosses the reading band like every other line, never rushed */
  exitMs: number;
  /** passagePx + exitPx — the travel of the linear `crawl` animation */
  linearPx: number;
  /** passageMs + exitMs — the duration of the linear `crawl` animation (--crawl-ms) */
  linearMs: number;
  /** travel covered by the finale: from the top of the reading band down to finaleEndY (solved from the geometry) */
  finalePx: number;
  /** the fixed duration of the finale (--finale-ms) */
  finaleMs: number;
  /**
   * CSS timing function of the finale (--finale-ease): a cubic-bezier whose
   * INITIAL slope is the crawl's pace (fraction of the finale's average
   * speed), so the handover is velocity-continuous — neither a kick nor a
   * stall — before the curve accelerates the text into the distance.
   */
  finaleEase: string;
  /** total translateY distance of the track: linearPx + finalePx */
  travelPx: number;
  /** animation duration = linearMs + finaleMs */
  totalMs: number;
  wordsPerMinute: number;
}

/** solvePlaneTravel, but never Infinity (a misconfigured y at the vanishing point must not poison a CSS variable) */
function finiteTravel(y: number, viewportHeight: number, cfg: Geometry): number {
  const u = solvePlaneTravel(y, viewportHeight, cfg);
  return Number.isFinite(u) ? u : 0;
}

export function computeCrawlTiming(
  input: { words: number; trackHeight: number; viewportHeight: number },
  cfg: IntroTimingConfig = INTRO_TIMING,
): CrawlTiming {
  const passageMs = Math.max(1, (input.words / cfg.wordsPerMinute) * 60000);
  const startPx = (cfg.startVh / 100) * input.viewportHeight;
  const passagePx = Math.max(1, input.trackHeight - startPx);
  const speedPxPerMs = passagePx / passageMs;
  // At the end of the passage the last line's bottom edge sits on the near
  // edge (u = 0). It leaves the reading band once it has travelled the plane
  // distance that projects to fadeFromY — at the SAME speed as everything else.
  const exitPx = finiteTravel(cfg.fadeFromY, input.viewportHeight, cfg);
  const exitMs = exitPx / speedPxPerMs;
  const linearPx = passagePx + exitPx;
  const linearMs = linearPx / speedPxPerMs;
  // The finale then carries the closing sentence from the top of the reading
  // band deep into the fade band, where the mask + its own opacity fade end it.
  const finalePx = Math.max(0, finiteTravel(cfg.finaleEndY, input.viewportHeight, cfg) - exitPx);
  // Velocity continuity at the handover. A CSS cubic-bezier(x1, y1, x2, y2)
  // leaves its start with slope y1/x1 — a fraction of its average speed — so
  // y1 = x1 · crawlSpeed / finaleAverageSpeed makes the finale start at the
  // crawl's exact pace, whatever the track and the viewport. Simulated
  // on-screen profiles (design/timing-scratch.mts): desktop ≈4 → 31 → 10
  // px/s, i.e. the closing sentence keeps its pace, gathers speed for ~5.5 s
  // while it fades, and settles with the perspective — no jump at t = 0.
  const finaleAvgPxPerMs = finalePx / cfg.finaleMs;
  const finaleEaseY1 = finaleAvgPxPerMs > 0 ? Math.min(1, (cfg.finaleEaseX1 * speedPxPerMs) / finaleAvgPxPerMs) : cfg.finaleEaseX1;
  const travelPx = linearPx + finalePx;
  return {
    ...input,
    startPx,
    passageMs,
    speedPxPerMs,
    passagePx,
    exitPx,
    exitMs,
    linearPx,
    linearMs,
    finalePx,
    finaleMs: cfg.finaleMs,
    finaleEase: `cubic-bezier(${cfg.finaleEaseX1}, ${+finaleEaseY1.toFixed(5)}, ${cfg.finaleEaseX2}, ${cfg.finaleEaseY2})`,
    travelPx,
    totalMs: linearMs + cfg.finaleMs,
    wordsPerMinute: cfg.wordsPerMinute,
  };
}

/** alpha of the distance fade at screen fraction y (1 in the reading band, 0 at the vanishing point) */
export function crawlFadeAlpha(y: number, cfg: IntroTimingConfig = INTRO_TIMING): number {
  const span = Math.max(0, cfg.fadeFromY - cfg.fadeToY);
  if (span === 0) return y >= cfg.fadeFromY ? 1 : 0;
  const t = Math.min(1, Math.max(0, (cfg.fadeFromY - y) / span));
  return Math.pow(1 - t, 1.5);
}

/**
 * Screen-space mask for the perspective viewport: opaque through the whole
 * readable foreground, then a long ramp (crawlFadeAlpha) so the distant lines
 * thin out gradually as they converge on the vanishing point — no visible
 * boundary. The ramp is (1 − t)^1.5: it sheds opacity quickly enough that the
 * last line is already ~60% faded at `endY`, yet keeps a faint trace of the
 * small lines right up to the vanishing point. (P4.4.4: the finale ends at
 * `finaleEndY`, deep inside the band, where this mask has thinned the text to
 * ~8% before its own opacity fade completes the exit.)
 * `to top`: 0% is the bottom edge, so a screen fraction y maps to (1 − y)·100%.
 */
export function crawlMaskGradient(cfg: IntroTimingConfig = INTRO_TIMING): string {
  const from = (1 - cfg.fadeFromY) * 100;
  const to = (1 - cfg.fadeToY) * 100;
  const span = Math.max(0, to - from);
  const stops: string[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const a = Math.pow(1 - t, 1.5);
    const pct = +(from + t * span).toFixed(3);
    stops.push(a >= 1 ? `black ${pct}%` : a <= 0 ? `transparent ${pct}%` : `rgba(0,0,0,${a.toFixed(3)}) ${pct}%`);
  }
  return `linear-gradient(to top, ${stops.join(', ')})`;
}

/** the vanishing point of the plane, as a screen-y fraction */
export function vanishingPointY(cfg: Geometry = INTRO_TIMING): number {
  const theta = (cfg.tiltDeg * Math.PI) / 180;
  return cfg.originY - (cfg.perspectiveVh / 100) / Math.tan(theta);
}
