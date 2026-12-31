import type { VisualSpec } from './visualSpec.js';

export type GradeLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type QuestionType = 'mc' | 'input';

export type QuestionMeta = Record<string, string | number | boolean | null>;

export interface Question {
  skillId: string;
  grade: GradeLevel;
  seed: number;
  type: QuestionType;
  prompt: string;
  answer: string;
  accepted: string[];
  options?: string[];
  solutionSteps: string[];
  hint: string;
  meta: QuestionMeta;
  visual?: VisualSpec;
}

export interface PublicQuestion {
  skillId: string;
  grade: GradeLevel;
  seed: number;
  type: QuestionType;
  prompt: string;
  hint: string;
  options?: string[];
  visual?: VisualSpec;
  itemIndex?: number;
  source?: 'generator' | 'authored';
  authoredId?: string;
}

export interface ReviewQuestion extends PublicQuestion {
  answer: string;
  accepted: string[];
  solutionSteps: string[];
}

export interface SkillDefinition {
  id: string;
  grade: GradeLevel;
  topic: string;
  title: string;
  standard: string;
  summary: string;
  cluster: string;
  visualRequired?: boolean;
  generate: (seed: number) => Question;
}

export interface Rng {
  next: () => number;
  int: (min: number, max: number) => number;
  pick: <T>(list: readonly T[]) => T;
  shuffle: <T>(list: readonly T[]) => T[];
  bool: (p?: number) => boolean;
  nonzeroInt: (min: number, max: number) => number;
}
