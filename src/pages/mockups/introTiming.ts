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

export interface IntroTimingConfig {
  /** phase 0 — the blue line (fade in, hold, fade out) */
  lineMs: number;
  /** phase 1 — the title card (in by ~1.7s, then held until this moment) */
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
  /** screen y the LAST line has reached when the crawl hands over to the dissolve */
  endY: number;
  /**
   * …but the recession is also bounded by TIME. On a very tall viewport the same
   * screen fraction is a longer plane travel at the same reading speed; the
   * ending must never turn into an empty wait (whichever bound is shorter wins).
   */
  maxRecessionMs: number;
}

export const INTRO_TIMING: IntroTimingConfig = {
  lineMs: 4000,
  titleMs: 6200,
  leaveMs: 1500,
  wordsPerMinute: 142,
  perspectiveVh: 37,
  originY: 0.75,
  tiltDeg: 45,
  startVh: 7,
  fadeFromY: 0.65,
  fadeToY: 0.38,
  endY: 0.57,
  maxRecessionMs: 60000,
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


export interface CrawlTiming {
  words: number;
  /** measured: top of the track to the bottom of the last line (no trailing margin) */
  trackHeight: number;
  viewportHeight: number;
  /** the first line starts this far above the near edge */
  startPx: number;
  /** words / wordsPerMinute — the time the narrative takes to pass the foreground entry */
  passageMs: number;
  /** track speed along the plane's local axis (constant: perspective alone decelerates it on screen) */
  speedPxPerMs: number;
  /** travel beyond the entry that the LAST line covers before the dissolve (solved from endY, capped by maxRecessionMs) */
  recedePx: number;
  /** total translateY distance of the track */
  travelPx: number;
  /** animation duration = passage + recession */
  totalMs: number;
  wordsPerMinute: number;
}

export function computeCrawlTiming(
  input: { words: number; trackHeight: number; viewportHeight: number },
  cfg: IntroTimingConfig = INTRO_TIMING,
): CrawlTiming {
  const passageMs = Math.max(1, (input.words / cfg.wordsPerMinute) * 60000);
  const startPx = (cfg.startVh / 100) * input.viewportHeight;
  const passagePx = Math.max(1, input.trackHeight - startPx);
  const speedPxPerMs = passagePx / passageMs;
  const recedePx = Math.min(
    solvePlaneTravel(cfg.endY, input.viewportHeight, cfg),
    speedPxPerMs * cfg.maxRecessionMs,
  );
  const travelPx = passagePx + recedePx;
  return {
    ...input,
    startPx,
    passageMs,
    speedPxPerMs,
    recedePx,
    travelPx,
    totalMs: travelPx / speedPxPerMs,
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
 * small lines right up to the vanishing point.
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
