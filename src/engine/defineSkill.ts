import { createRng } from './rng.js';
import { makeQuestion } from './question.js';
import type { GradeLevel, Question, SkillDefinition } from './types.js';

export function defineSkill(
  spec: Omit<SkillDefinition, 'generate' | 'cluster'> & { cluster?: string } & {
    build: (rng: ReturnType<typeof createRng>, seed: number) => {
      type?: Question['type'];
      prompt: string;
      answer: string | number;
      accepted?: Array<string | number>;
      options?: string[];
      solutionSteps: string[];
      hint?: string;
      meta?: Question['meta'];
      visual?: Question['visual'];
    };
  },
): SkillDefinition {

function clusterFromStandard(standard: string): string {
  const parts = standard.split('.');
  if (parts[0]?.includes('-')) return parts.slice(0, 2).join('.');
  return parts.slice(0, 3).join('.');
}
  return {
    id: spec.id,
    grade: spec.grade,
    topic: spec.topic,
    title: spec.title,
    standard: spec.standard,
    summary: spec.summary,
    cluster: spec.cluster ?? clusterFromStandard(spec.standard),
    visualRequired: spec.visualRequired,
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
