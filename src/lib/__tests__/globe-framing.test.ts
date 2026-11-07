import { describe, expect, it } from 'vitest';
import { computeFraming, shortestAngle } from '../globe-framing';

const FLAG_OVERHANG = 106;

const FOV = 35;
const RADIUS = 100;

function projectedRadiusPx(distance: number, viewportHeight: number) {
  const angularRadius = Math.asin(RADIUS / distance);
  return (Math.tan(angularRadius) / Math.tan((FOV * Math.PI) / 360)) * (viewportHeight / 2);
}

describe('computeFraming', () => {
  describe('side layout (desktop, panel on the right)', () => {
    const viewport = { width: 1440, height: 900 };
    const focus = { x: 0, y: 0, width: 940, height: 900 };
    const framing = computeFraming({ viewport, focus, fovDeg: FOV, radius: RADIUS });

    it('centers the globe in the free area', () => {
      expect(viewport.width / 2 - framing.viewOffsetX).toBeCloseTo(470);
      expect(viewport.height / 2 - framing.viewOffsetY).toBeCloseTo(450);
    });

    it('fits the globe inside the free area', () => {
      expect(framing.radiusPx * 2).toBeLessThan(Math.min(focus.width, focus.height));
    });

    it('places the camera so the globe projects at the requested size', () => {
      expect(projectedRadiusPx(framing.distance, viewport.height)).toBeCloseTo(framing.radiusPx, 3);
    });
  });

  describe('stacked layout (mobile, panel below)', () => {
    const viewport = { width: 390, height: 844 };
    const focus = { x: 0, y: 0, width: 390, height: 320 };
    const framing = computeFraming({ viewport, focus, fovDeg: FOV, radius: RADIUS, flagOverhang: FLAG_OVERHANG });

    it('spans nearly the full screen width', () => {
      expect(framing.radiusPx * 2).toBeGreaterThan(viewport.width * 0.9);
    });

    it('hangs the globe just below the top of the screen', () => {
      const centerY = viewport.height / 2 - framing.viewOffsetY;
      expect(centerY - framing.radiusPx).toBeCloseTo(16);
    });

    it('keeps the globe center, where the focused country shows, above the flag', () => {
      const centerY = viewport.height / 2 - framing.viewOffsetY;
      expect(centerY).toBeLessThan(focus.height - FLAG_OVERHANG);
    });

    it('keeps the globe center above the flag on short screens too', () => {
      const short = computeFraming({ viewport: { width: 390, height: 600 }, focus: { x: 0, y: 0, width: 390, height: 216 }, fovDeg: FOV, radius: RADIUS, flagOverhang: FLAG_OVERHANG });
      expect(600 / 2 - short.viewOffsetY).toBeLessThan(216 - FLAG_OVERHANG);
    });

    it('centers the globe horizontally', () => {
      expect(framing.viewOffsetX).toBeCloseTo(0);
    });
  });
});

describe('shortestAngle', () => {
  it('returns the plain difference for small angles', () => {
    expect(shortestAngle(0, 1)).toBeCloseTo(1);
  });

  it('wraps across the antimeridian', () => {
    expect(shortestAngle(Math.PI * 0.9, -Math.PI * 0.9)).toBeCloseTo(Math.PI * 0.2);
  });

  it('ignores whole turns accumulated by idle rotation', () => {
    expect(shortestAngle(Math.PI * 6 + 0.1, 0.3)).toBeCloseTo(0.2);
  });
});
