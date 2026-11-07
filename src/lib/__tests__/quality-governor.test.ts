import { describe, expect, it } from 'vitest';
import { createQualityGovernor, initialPixelRatio } from '../quality-governor';

function runFrames(governor: ReturnType<typeof createQualityGovernor>, frameMs: number, durationMs: number) {
  const changes: number[] = [];
  for (let t = 0; t < durationMs; t += frameMs) {
    const change = governor.recordFrame(frameMs);
    if (change !== null)
      changes.push(change);
  }
  return changes;
}

describe('initialPixelRatio', () => {
  it('caps desktop at 2', () => {
    expect(initialPixelRatio({ devicePixelRatio: 3, isCoarsePointer: false })).toBe(2);
  });

  it('caps touch devices at 1.5', () => {
    expect(initialPixelRatio({ devicePixelRatio: 3, isCoarsePointer: true })).toBe(1.5);
  });

  it('never upscales a low-density screen', () => {
    expect(initialPixelRatio({ devicePixelRatio: 1, isCoarsePointer: false })).toBe(1);
  });
});

describe('createQualityGovernor', () => {
  it('keeps quality when the frame rate is healthy', () => {
    const governor = createQualityGovernor({ initial: 2 });
    expect(runFrames(governor, 1000 / 60, 10_000)).toEqual([]);
    expect(governor.pixelRatio).toBe(2);
  });

  it('steps quality down after a slow window, then down to the minimum', () => {
    const governor = createQualityGovernor({ initial: 2 });
    expect(runFrames(governor, 1000 / 30, 6000)).toEqual([1.5, 1]);
    expect(governor.pixelRatio).toBe(1);
  });

  it('does not react to a single hitch inside an otherwise smooth window', () => {
    const governor = createQualityGovernor({ initial: 2 });
    governor.recordFrame(120);
    expect(runFrames(governor, 1000 / 60, 2000)).toEqual([]);
  });

  it('ignores the gap left by a hidden tab', () => {
    const governor = createQualityGovernor({ initial: 2 });
    governor.recordFrame(5000);
    expect(runFrames(governor, 1000 / 60, 2000)).toEqual([]);
  });
});
