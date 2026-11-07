import type { Rect } from './globe-framing';

export const FLAG_ASPECT = 5 / 3;
export const FLAG_TILT_DEG = 8;
/** Mast length relative to the cloth height. */
export const MAST_RATIO = 1.45;
/** How far the mast foot sinks behind the panel's top edge. */
const MAST_SINK = 8;

const MIN_CLOTH_HEIGHT = 72;
const MAX_CLOTH_HEIGHT = 108;

export interface FlagPlacement {
  /** Screen position of the mast foot, in CSS pixels. */
  footX: number;
  footY: number;
  clothHeightPx: number;
  /** Height the rig rises above the panel's top edge. */
  overhangPx: number;
}

export function computeFlagPlacement(panel: Rect): FlagPlacement {
  const clothHeightPx = Math.min(MAX_CLOTH_HEIGHT, Math.max(MIN_CLOTH_HEIGHT, panel.width * 0.22));
  const mastLengthPx = clothHeightPx * MAST_RATIO;
  const overhangPx = mastLengthPx * Math.cos((FLAG_TILT_DEG * Math.PI) / 180) - MAST_SINK;

  return {
    footX: panel.x + Math.max(32, panel.width * 0.12),
    footY: panel.y + MAST_SINK,
    clothHeightPx,
    overhangPx,
  };
}

/** The tallest overhang any panel can produce; layouts reserve this much room above the panel. */
export const MAX_FLAG_OVERHANG = Math.ceil(computeFlagPlacement({ x: 0, y: 0, width: 10_000, height: 0 }).overhangPx);
