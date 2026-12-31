import { Rational } from './rational.js';

function normalizeText(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ');
}

function stripUnits(value: unknown): string {
  return normalizeText(value)
    .replace(/\b(cm|mm|m|km|in|ft|yd|lb|oz|kg|g|ml|l|cups?|pints?|quarts?|gallons?|degrees?|deg|units?|sq\.? ?units?|cubic units?)\b/g, '')
    .replace(/[°$]/g, '')
    .trim();
}

function parseMaybeEquation(value: unknown): string {
  const text = stripUnits(value);
  const eq = text.match(/^(?:x|y|n)\s*=\s*(.+)$/);
  return eq ? eq[1].trim() : text;
}

export function answersEquivalent(student: unknown, canonical: unknown, accepted: unknown[] = []): boolean {
  const candidates = [canonical, ...accepted].filter((v) => v != null && v !== '');
  const studentText = parseMaybeEquation(student);
  if (!studentText) return false;

  for (const candidate of candidates) {
    const canonText = parseMaybeEquation(candidate);
    if (studentText === canonText) return true;

    const a = Rational.parse(studentText);
    const b = Rational.parse(canonText);
    if (a && b && a.equals(b)) return true;

    if (studentText.replace(/\s/g, '') === canonText.replace(/\s/g, '')) return true;
  }
  return false;
}

export function uniqueEquivalent(values: string[]): string[] {
  const kept: string[] = [];
  for (const value of values) {
    if (!kept.some((existing) => answersEquivalent(value, existing))) kept.push(value);
  }
  return kept;
}
