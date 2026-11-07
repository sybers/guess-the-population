const RULER_DRAG_KEY = 'gtp:ruler-drag-learned';

function read(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  }
  catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    globalThis.localStorage?.setItem(key, value);
  }
  catch {}
}

export function hasLearnedRulerDrag(): boolean {
  return read(RULER_DRAG_KEY) === '1';
}

export function markRulerDragLearned() {
  write(RULER_DRAG_KEY, '1');
}
