export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Framing {
  /** Distance from the camera to the globe center, in world units. */
  distance: number;
  /** Values for `camera.setViewOffset`, shifting the globe center onto the target point. */
  viewOffsetX: number;
  viewOffsetY: number;
  /** On-screen globe radius, in CSS pixels. */
  radiusPx: number;
}

const SIDE_FILL = 0.78;
const STACKED_WIDTH_FILL = 0.95;
const STACKED_TOP_GAP = 16;
const FLAG_CLEARANCE = 8;

/**
 * The globe sits in the free area left by the panel. Its center is where the focused country
 * shows, so it must stay clear of the panel and of the flag overhanging it. When the free area
 * spans the full viewport width (stacked layout), the globe hangs from the top of the screen
 * and the panel crops its lower half like a horizon; otherwise it is centered and fully visible.
 */
export function computeFraming({ viewport, focus, fovDeg, radius, flagOverhang = 0 }: {
  viewport: { width: number; height: number };
  focus: Rect;
  fovDeg: number;
  radius: number;
  /** Height of the flag rising above the panel, which hides the bottom of the free area. */
  flagOverhang?: number;
}): Framing {
  const isStacked = focus.width >= viewport.width * 0.95;

  const radiusPx = isStacked
    ? (focus.width * STACKED_WIDTH_FILL) / 2
    : (Math.min(focus.width, focus.height) * SIDE_FILL) / 2;

  const centerX = focus.x + focus.width / 2;
  const centerY = isStacked
    ? focus.y + Math.min(STACKED_TOP_GAP + radiusPx, focus.height - flagOverhang - FLAG_CLEARANCE)
    : focus.y + focus.height / 2;

  const tanHalfFov = Math.tan((fovDeg * Math.PI) / 360);
  const angularRadius = Math.atan((radiusPx / (viewport.height / 2)) * tanHalfFov);

  return {
    distance: radius / Math.sin(angularRadius),
    viewOffsetX: viewport.width / 2 - centerX,
    viewOffsetY: viewport.height / 2 - centerY,
    radiusPx,
  };
}

/** Signed difference `to - from`, wrapped into [-π, π] so rotations take the short way round. */
export function shortestAngle(from: number, to: number): number {
  const delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI)
    return delta - Math.PI * 2;
  if (delta < -Math.PI)
    return delta + Math.PI * 2;
  return delta;
}
