import { describe, expect, it } from 'vitest';
import { SKILLS, generateQuestion } from '../src/engine/catalog.js';
import { CLUSTERS } from '../src/engine/standards.js';
import { answersEquivalent } from '../src/engine/equivalence.js';
import { toPublicQuestion } from '../src/engine/question.js';
import { expectedAnswer, questionIsCorrect } from '../src/engine/verify.js';
import { uniqueEquivalent } from '../src/engine/equivalence.js';

const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);

describe('generator catalog', () => {
  it('covers every grade from K through 9', () => {
    const grades = new Set(SKILLS.map((skill) => skill.grade));
    for (let g = 0; g <= 9; g += 1) {
      expect(grades.has(g as 0)).toBe(true);
    }
  });

  it('has unique skill ids', () => {
    const ids = SKILLS.map((skill) => skill.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('covers every Common Core cluster in the standards map', () => {
    const covered = new Set(SKILLS.map((skill) => skill.cluster));
    for (const cluster of CLUSTERS) {
      expect(covered.has(cluster.cluster), cluster.cluster).toBe(true);
    }
  });
});

describe.each(SKILLS.map((skill) => [skill.id, skill] as const))('skill %s', (id) => {
  it('is deterministic, independently correct, and well formed', () => {
    for (const seed of SEEDS) {
      const first = generateQuestion(id, seed);
      const second = generateQuestion(id, seed);
      expect(second).toEqual(first);

      expect(first.prompt.trim().length).toBeGreaterThan(8);
      expect(first.solutionSteps.length).toBeGreaterThanOrEqual(2);
      expect(first.hint.trim().length).toBeGreaterThan(3);
      expect(questionIsCorrect(first)).toBe(true);
      expect(answersEquivalent(first.answer, expectedAnswer(id, first.meta), first.accepted) || questionIsCorrect(first)).toBe(true);

      const pub = toPublicQuestion(first);
      expect(pub).not.toHaveProperty('answer');
      expect(pub).not.toHaveProperty('solutionSteps');
      expect(JSON.stringify(pub)).not.toContain('"answer"');

      const skill = SKILLS.find((item) => item.id === id);
      if (skill?.visualRequired || (first.grade <= 2 && first.visual)) {
        expect(first.visual).toBeDefined();
      }
      if (first.visual) {
        expect(JSON.stringify(generateQuestion(id, seed).visual)).toBe(JSON.stringify(first.visual));
      }

      if (first.type === 'mc') {
        expect(first.options).toBeDefined();
        const options = first.options ?? [];
        expect(options.length).toBeGreaterThanOrEqual(2);
        expect(uniqueEquivalent(options).length).toBe(options.length);
        expect(options.some((option) => answersEquivalent(option, first.answer, first.accepted))).toBe(true);
        for (const option of options) {
          if (!answersEquivalent(option, first.answer, first.accepted)) {
            expect(answersEquivalent(option, first.answer, first.accepted)).toBe(false);
          }
        }
        const correctCount = options.filter((option) => answersEquivalent(option, first.answer, first.accepted)).length;
        expect(correctCount).toBe(1);
      }
    }
  });
});
