export interface QualityGovernor {
  readonly pixelRatio: number;
  /** Records one frame; returns the new pixel ratio when quality was lowered, otherwise null. */
  recordFrame: (frameMs: number) => number | null;
}

export function initialPixelRatio({ devicePixelRatio, isCoarsePointer }: { devicePixelRatio: number; isCoarsePointer: boolean }): number {
  return Math.min(devicePixelRatio, isCoarsePointer ? 1.5 : 2);
}

export function createQualityGovernor({
  initial,
  minimum = 1,
  step = 0.5,
  minFps = 45,
  windowMs = 2000,
}: {
  initial: number;
  minimum?: number;
  step?: number;
  minFps?: number;
  windowMs?: number;
}): QualityGovernor {
  let pixelRatio = initial;
  let elapsed = 0;
  let frames = 0;

  return {
    get pixelRatio() {
      return pixelRatio;
    },
    recordFrame(frameMs) {
      // A long gap means the tab was hidden or the page stalled, not that rendering is slow.
      if (frameMs > 250)
        return null;

      elapsed += frameMs;
      frames++;
      if (elapsed < windowMs)
        return null;

      const fps = (frames * 1000) / elapsed;
      elapsed = 0;
      frames = 0;

      if (fps >= minFps || pixelRatio <= minimum)
        return null;

      pixelRatio = Math.max(minimum, pixelRatio - step);
      return pixelRatio;
    },
  };
}
