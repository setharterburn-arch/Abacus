import { describe, expect, it } from 'vitest';
import { plural } from '../src/engine/helpers';
import { visualCaption, type VisualSpec } from '../src/engine/visualSpec';

describe('preview fixes', () => {
  it('pluralizes solution wording', () => {
    expect(plural(1, 'group')).toBe('1 group');
    expect(plural(6, 'group')).toBe('6 groups');
  });

  it('keeps visual captions from stating the answer', () => {
    const specs: VisualSpec[] = [
      { kind: 'count', n: 8, shape: 'star' },
      { kind: 'tenframe', n: 7 },
      { kind: 'baseten', tens: 3, ones: 4 },
      { kind: 'clock', hour: 4, minute: 30 },
      { kind: 'fraction', n: 2, d: 5 },
      { kind: 'array', rows: 3, cols: 4 },
      { kind: 'coordinate', x: 2, y: 5 },
      { kind: 'angle', deg: 90 },
      { kind: 'compare', left: 3, right: 6 },
      { kind: 'numberline', min: 0, max: 10, mark: 7 },
      { kind: 'pictograph', label: 'apples', count: 4 },
    ];
    for (const spec of specs) {
      expect(visualCaption(spec)).not.toMatch(/\d/);
    }
  });
});
