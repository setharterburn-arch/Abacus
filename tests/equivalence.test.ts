import { describe, expect, it } from 'vitest';
import { answersEquivalent } from '../src/engine/equivalence';

describe('math-aware equivalence', () => {
  it('accepts fractions, decimals, and mixed numbers', () => {
    expect(answersEquivalent('1/2', '0.5')).toBe(true);
    expect(answersEquivalent('2/4', '1/2')).toBe(true);
    expect(answersEquivalent('1 1/2', '3/2')).toBe(true);
    expect(answersEquivalent('50%', '1/2')).toBe(true);
    expect(answersEquivalent('x = 4', '4')).toBe(true);
    expect(answersEquivalent('3', '4')).toBe(false);
  });
});
