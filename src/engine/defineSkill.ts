import { createRng } from './rng';
import { makeQuestion } from './question';
import type { GradeLevel, Question, SkillDefinition } from './types';

export function defineSkill(
  spec: Omit<SkillDefinition, 'generate'> & {
    build: (rng: ReturnType<typeof createRng>, seed: number) => {
      type?: Question['type'];
      prompt: string;
      answer: string | number;
      accepted?: Array<string | number>;
      options?: string[];
      solutionSteps: string[];
      hint?: string;
      meta?: Question['meta'];
    };
  },
): SkillDefinition {
  return {
    id: spec.id,
    grade: spec.grade,
    topic: spec.topic,
    title: spec.title,
    standard: spec.standard,
    summary: spec.summary,
    generate(seed: number) {
      const rng = createRng(`${spec.id}:${seed}`);
      const built = spec.build(rng, seed);
      return makeQuestion({
        skillId: spec.id,
        grade: spec.grade as GradeLevel,
        seed,
        ...built,
      });
    },
  };
}
