import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasLearnedRulerDrag, markRulerDragLearned } from '../learned-gestures';

function createMemoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe('ruler drag gesture', () => {
  let storage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    storage = createMemoryStorage();
    vi.stubGlobal('localStorage', storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is not learned on a fresh device', () => {
    expect(hasLearnedRulerDrag()).toBe(false);
  });

  it('stays learned once marked', () => {
    markRulerDragLearned();
    expect(hasLearnedRulerDrag()).toBe(true);
  });

  it('treats unavailable storage as not learned instead of throwing', () => {
    storage.getItem = () => {
      throw new DOMException('denied', 'SecurityError');
    };
    expect(hasLearnedRulerDrag()).toBe(false);
  });

  it('ignores write failures', () => {
    storage.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
    expect(() => markRulerDragLearned()).not.toThrow();
  });
});
