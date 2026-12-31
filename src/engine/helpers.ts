import { answersEquivalent, uniqueEquivalent } from './equivalence.js';
import { Rational } from './rational.js';
import type { Rng } from './types.js';

export function latex(expr: string): string {
  return `$${expr}$`;
}

export function fracLatex(n: number | string, d: number | string): string {
  return `\\frac{${n}}{${d}}`;
}

export function buildChoices(rng: Rng, answer: string, wrongs: string[]): string[] {
  const cleaned = uniqueEquivalent(
    [String(answer), ...wrongs.map(String)].filter((v) => v !== '' && v != null),
  );
  const distractors = cleaned.filter((v) => !answersEquivalent(v, answer));
  const filled = [...distractors];
  let bump = 1;
  while (filled.length < 3) {
    const candidate = String(Number(answer) + bump);
    if (!Number.isNaN(Number(answer)) && !answersEquivalent(candidate, answer) && !filled.includes(candidate)) {
      filled.push(candidate);
    } else {
      filled.push(`${answer} ` + bump);
    }
    bump += 1;
  }
  return rng.shuffle([String(answer), ...filled.slice(0, 3)]);
}

export function nearbyInts(rng: Rng, correct: number, count = 3, spread = 4): number[] {
  const values = new Set<number>();
  let guard = 0;
  while (values.size < count && guard < 60) {
    guard += 1;
    const delta = rng.nonzeroInt(-spread, spread);
    const candidate = correct + delta;
    if (candidate !== correct) values.add(candidate);
  }
  let extra = 1;
  while (values.size < count) {
    values.add(correct + extra);
    extra += 1;
  }
  return [...values];
}

export function wrongFractions(rng: Rng, correct: string, count = 3): string[] {
  const target = Rational.parse(correct);
  const wrongs: string[] = [];
  let guard = 0;
  while (wrongs.length < count && guard < 80) {
    guard += 1;
    const n = rng.int(1, 12);
    const d = rng.int(2, 12);
    const text = new Rational(n, d).toFractionString();
    if (target && Rational.parse(text)?.equals(target)) continue;
    if (wrongs.includes(text) || text === String(correct)) continue;
    wrongs.push(text);
  }
  return wrongs;
}

export function ensureSteps(steps: string[] | undefined): string[] {
  const cleaned = (steps || []).map((s) => String(s).trim()).filter(Boolean);
  if (cleaned.length >= 2) return cleaned;
  if (cleaned.length === 1) return [cleaned[0], 'Check the result by reversing the operation.'];
  return ['Read the problem carefully.', 'Compute the result and check it.'];
}

export function gradeLabel(grade: number): string {
  return grade === 0 ? 'Kindergarten' : `Grade ${grade}`;
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
