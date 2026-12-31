import { ensureSteps } from './helpers.js';
import type { GradeLevel, PublicQuestion, Question, ReviewQuestion } from './types.js';

export function makeQuestion(input: {
  skillId: string;
  grade: GradeLevel;
  seed: number;
  type?: Question['type'];
  prompt: string;
  answer: string | number;
  accepted?: Array<string | number>;
  options?: string[];
  solutionSteps: string[];
  hint?: string;
  meta?: Question['meta'];
  visual?: Question['visual'];
}): Question {
  const type = input.type ?? 'input';
  const item: Question = {
    skillId: input.skillId,
    grade: input.grade,
    seed: input.seed,
    type,
    prompt: input.prompt,
    answer: String(input.answer),
    accepted: (input.accepted ?? []).map(String),
    solutionSteps: ensureSteps(input.solutionSteps),
    hint: input.hint || 'Work one step at a time.',
    meta: input.meta ?? {},
    visual: input.visual,
  };
  if (type === 'mc') {
    item.options = input.options ?? [item.answer];
  }
  return item;
}

export function toPublicQuestion(question: Question, extras: Partial<PublicQuestion> = {}): PublicQuestion {
  const pub: PublicQuestion = {
    skillId: question.skillId,
    grade: question.grade,
    seed: question.seed,
    type: question.type,
    prompt: question.prompt,
    hint: question.hint,
    visual: question.visual,
    ...extras,
  };
  if (question.type === 'mc') pub.options = question.options;
  return pub;
}

export function toReviewQuestion(question: Question, extras: Partial<PublicQuestion> = {}): ReviewQuestion {
  return {
    ...toPublicQuestion(question, extras),
    answer: question.answer,
    accepted: question.accepted,
    solutionSteps: question.solutionSteps,
  };
}
