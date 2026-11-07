import { describe, expect, it } from 'vitest';
import { computeFlagPlacement, MAX_FLAG_OVERHANG } from '../flag-placement';

const phonePanel = { x: 16, y: 320, width: 358, height: 480 };
const desktopPanel = { x: 952, y: 300, width: 440, height: 420 };

describe('computeFlagPlacement', () => {
  it('plants the mast foot just inside the panel top edge', () => {
    const placement = computeFlagPlacement(phonePanel);
    expect(placement.footY).toBeGreaterThan(phonePanel.y);
    expect(placement.footY).toBeLessThan(phonePanel.y + 16);
  });

  it('puts the mast left of center so the cloth flies over the panel', () => {
    const placement = computeFlagPlacement(desktopPanel);
    expect(placement.footX).toBeGreaterThan(desktopPanel.x);
    expect(placement.footX).toBeLessThan(desktopPanel.x + desktopPanel.width / 3);
  });

  it('keeps the flag readable on narrow panels', () => {
    expect(computeFlagPlacement({ ...phonePanel, width: 200 }).clothHeightPx).toBe(72);
  });

  it('caps the flag size on wide panels', () => {
    expect(computeFlagPlacement({ ...desktopPanel, width: 2000 }).clothHeightPx).toBe(108);
  });

  it('rises clearly above the panel', () => {
    expect(computeFlagPlacement(phonePanel).overhangPx).toBeGreaterThan(computeFlagPlacement(phonePanel).clothHeightPx);
  });

  it('never rises higher than the room layouts reserve', () => {
    for (const width of [200, 358, 440, 560, 2000])
      expect(computeFlagPlacement({ ...phonePanel, width }).overhangPx).toBeLessThanOrEqual(MAX_FLAG_OVERHANG);
  });
});
