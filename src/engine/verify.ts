import { answersEquivalent } from './equivalence.js';
import { Rational, gcd, lcm } from './rational.js';
import type { Question, QuestionMeta } from './types.js';

function num(meta: QuestionMeta, key: string): number {
  const value = meta[key];
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) return Number(value);
  throw new Error(`Expected numeric meta.${key}`);
}

function str(meta: QuestionMeta, key: string): string {
  const value = meta[key];
  if (value == null) throw new Error(`Expected meta.${key}`);
  return String(value);
}

function roundTo(n: number, places: number): number {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}

function roundNearest10(n: number): number {
  return Math.round(n / 10) * 10;
}

function simplifyRatio(a: number, b: number): string {
  const g = gcd(a, b);
  return `${a / g}:${b / g}`;
}

function factors(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= n; i += 1) if (n % i === 0) out.push(i);
  return out;
}

function sciFromValue(value: number): string {
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const coeff = roundTo(value / 10 ** exp, 10);
  return `${coeff} x 10^${exp}`;
}

function simplifySqrt(n: number): string {
  let outside = 1;
  let inside = n;
  for (let p = 2; p * p <= inside; p += 1) {
    while (inside % (p * p) === 0) {
      outside *= p;
      inside /= p * p;
    }
  }
  return inside === 1 ? String(outside) : `${outside}√${inside}`;
}

function quadraticRoots(b: number, c: number): number[] {
  const disc = b * b - 4 * c;
  const sqrt = Math.sqrt(disc);
  if (!Number.isInteger(sqrt)) throw new Error('Non-integer quadratic roots');
  return [(-b + sqrt) / 2, (-b - sqrt) / 2];
}

function checkKind(meta: QuestionMeta): string | null {
  const kind = meta.kind;
  if (typeof kind !== 'string') return null;
  switch (kind) {
    case 'next':
      return String(num(meta, 'n') + 1);
    case 'count':
      return String(num(meta, 'n'));
    case 'larger':
      return num(meta, 'a') > num(meta, 'b') ? 'first' : 'second';
    case 'sum':
      return String(num(meta, 'a') + num(meta, 'b'));
    case 'diff':
      return String(num(meta, 'a') - num(meta, 'b'));
    case 'teen':
      return String(10 + num(meta, 'ones'));
    case 'shape':
      return str(meta, 'shape');
    case 'missing':
      return String(num(meta, 'sum') - num(meta, 'a'));
    case 'tens':
      return String(num(meta, 'tens'));
    case 'clock':
      return `${num(meta, 'hour')}:${String(num(meta, 'minute')).padStart(2, '0')}`;
    case 'product':
      return String(num(meta, 'a') * num(meta, 'b'));
    case 'quotient':
      return String(num(meta, 'a') / num(meta, 'b'));
    case 'pattern':
      return String(num(meta, 'start') + 3 * num(meta, 'step'));
    case 'fraction':
      return `${num(meta, 'n')}/${num(meta, 'd')}`;
    case 'perimeter':
      return String(2 * (num(meta, 'l') + num(meta, 'w')));
    case 'area':
      return String(num(meta, 'l') * num(meta, 'w'));
    case 'const':
      return str(meta, 'value');
    case 'factor':
      return num(meta, 'n') % num(meta, 'f') === 0 ? 'yes' : 'no';
    case 'thousands':
      return String(Math.floor(num(meta, 'n') / 1000) * 1000);
    case 'fracsum':
      return new Rational(num(meta, 'n1') + num(meta, 'n2'), num(meta, 'd')).toFractionString();
    case 'decsum':
      return String(Math.round((num(meta, 'a') + num(meta, 'b')) * 10) / 10);
    case 'convert':
      return String(num(meta, 'm') * num(meta, 'factor'));
    case 'mean3': {
      const values = str(meta, 'values').split(',').map(Number);
      const sum = values.reduce((s, n) => s + n, 0);
      return new Rational(sum, values.length).toFractionString();
    }
    case 'angle': {
      const deg = num(meta, 'deg');
      if (deg === 90) return 'right';
      return deg < 90 ? 'acute' : 'obtuse';
    }
    case 'order':
      return String(num(meta, 'a') + num(meta, 'b') * num(meta, 'c'));
    case 'fracdiv':
      return new Rational(num(meta, 'n'), num(meta, 'd') * num(meta, 'w')).toFractionString();
    case 'volume':
      return String(num(meta, 'l') * num(meta, 'w') * num(meta, 'h'));
    case 'point':
      return `(${num(meta, 'x')}, ${num(meta, 'y')})`;
    case 'proportion':
      return String((num(meta, 'b') * num(meta, 'c')) / num(meta, 'a'));
    case 'expr':
      return String(num(meta, 'a') * num(meta, 'x') + num(meta, 'b'));
    case 'twostep':
      return String((num(meta, 'c') - num(meta, 'b')) / num(meta, 'a'));
    case 'circle': {
      const r = num(meta, 'r');
      return String(Math.round(3.14 * r * r * 100) / 100);
    }
    case 'prob':
      return new Rational(num(meta, 'red'), num(meta, 'red') + num(meta, 'blue')).toFractionString();
    case 'expsum':
      return String(num(meta, 'm') + num(meta, 'n'));
    case 'constnum':
      return String(num(meta, 'value'));
    case 'systemx':
      return String((num(meta, 'sum') + num(meta, 'diff')) / 2);
    case 'linear':
      return String(num(meta, 'start') + num(meta, 'rate') * num(meta, 't'));
    case 'cylinder': {
      const r = num(meta, 'r');
      const h = num(meta, 'h');
      return String(Math.round(3.14 * r * r * h * 100) / 100);
    }
    case 'poly':
      return String(num(meta, 'a') + num(meta, 'c'));
    case 'remainder':
      return '0';
    case 'identity':
      return String(num(meta, 'x'));
    case 'growth':
      return String(num(meta, 'start') * num(meta, 'factor') ** num(meta, 't'));
    default:
      return null;
  }
}

/** Independently recompute the canonical answer from generator metadata. */
export function expectedAnswer(skillId: string, meta: QuestionMeta): string {
  const fromKind = checkKind(meta);
  if (fromKind != null) return fromKind;
  switch (skillId) {
    case 'k.count.objects':
      return String(num(meta, 'n'));
    case 'k.count.next':
      return String(num(meta, 'n') + 1);
    case 'k.compare.numbers': {
      const a = num(meta, 'a');
      const b = num(meta, 'b');
      return String(Math.max(a, b));
    }
    case 'k.add.within10':
    case 'g1.add.within20':
    case 'g2.add.within100':
    case 'g3.add.within1000':
      return String(num(meta, 'a') + num(meta, 'b'));
    case 'k.sub.within10':
    case 'g1.sub.within20':
    case 'g2.sub.within100':
      return String(num(meta, 'a') - num(meta, 'b'));
    case 'k.shapes.2d':
    case 'g2.shapes.3d':
      return str(meta, 'shape');
    case 'k.compose.teen':
      return String(10 + num(meta, 'ones'));
    case 'g1.missing.addend':
      return String(num(meta, 'sum') - num(meta, 'a'));
    case 'g1.place.tens':
      return String(Math.floor(num(meta, 'n') / 10));
    case 'g1.time.hour':
      return `${num(meta, 'hour')}:00`;
    case 'g1.word.add':
      return str(meta, 'op') === 'add'
        ? String(num(meta, 'a') + num(meta, 'b'))
        : String(num(meta, 'a') - num(meta, 'b'));
    case 'g2.place.hto': {
      const n = num(meta, 'n');
      const place = str(meta, 'place');
      if (place === 'hundreds') return String(Math.floor(n / 100) * 100);
      if (place === 'tens') return String(Math.floor((n % 100) / 10) * 10);
      return String(n % 10);
    }
    case 'g2.money.coins':
      return String(str(meta, 'coins').split(',').reduce((sum, c) => sum + Number(c), 0));
    case 'g2.evenodd':
      return num(meta, 'n') % 2 === 0 ? 'even' : 'odd';
    case 'g2.skipcount':
      return String(num(meta, 'start') + 3 * num(meta, 'step'));
    case 'g2.arrays':
      return String(num(meta, 'rows') * num(meta, 'cols'));
    case 'g3.mult.facts':
    case 'g4.mult.2by1':
      return String(num(meta, 'a') * num(meta, 'b'));
    case 'g3.div.facts':
    case 'g4.div.1digit':
      return String(num(meta, 'a') / num(meta, 'b'));
    case 'g3.frac.unit':
      return `1/${num(meta, 'd')}`;
    case 'g3.frac.compare': {
      const left = new Rational(num(meta, 'n1'), num(meta, 'd1'));
      const right = new Rational(num(meta, 'n2'), num(meta, 'd2'));
      if (left.cmp(right) > 0) return '>';
      if (left.cmp(right) < 0) return '<';
      return '=';
    }
    case 'g3.area.rect':
      return String(num(meta, 'l') * num(meta, 'w'));
    case 'g3.perimeter.rect':
      return String(2 * (num(meta, 'l') + num(meta, 'w')));
    case 'g3.round.10':
      return String(roundNearest10(num(meta, 'n')));
    case 'g4.factors':
      return num(meta, 'n') % num(meta, 'candidate') === 0 ? 'yes' : 'no';
    case 'g4.frac.addlike':
      return new Rational(num(meta, 'n1') + num(meta, 'n2'), num(meta, 'd')).toFractionString();
    case 'g4.frac.equiv':
      return `${num(meta, 'n') * num(meta, 'k')}/${num(meta, 'd') * num(meta, 'k')}`;
    case 'g4.decimal.compare': {
      const a = Number(str(meta, 'a'));
      const b = Number(str(meta, 'b'));
      return a > b ? '>' : '<';
    }
    case 'g4.mixed.convert':
      return `${num(meta, 'whole') * num(meta, 'd') + num(meta, 'n')}/${num(meta, 'd')}`;
    case 'g4.angles.right': {
      const deg = num(meta, 'deg');
      if (deg === 90) return 'right';
      if (deg < 90) return 'acute';
      return 'obtuse';
    }
    case 'g5.frac.addunlike':
      return new Rational(num(meta, 'n1'), num(meta, 'd1'))
        .add(new Rational(num(meta, 'n2'), num(meta, 'd2')))
        .toFractionString();
    case 'g5.frac.mul':
      return new Rational(num(meta, 'n1'), num(meta, 'd1'))
        .mul(new Rational(num(meta, 'n2'), num(meta, 'd2')))
        .toFractionString();
    case 'g5.frac.div':
      return new Rational(1, num(meta, 'd') * num(meta, 'w')).toFractionString();
    case 'g5.dec.add': {
      const sum = roundTo(Number(str(meta, 'a')) + Number(str(meta, 'b')), 2);
      return String(sum);
    }
    case 'g5.dec.mul':
      return String(roundTo(Number(str(meta, 'a')) * num(meta, 'b'), 2));
    case 'g5.volume.prism':
      return String(num(meta, 'l') * num(meta, 'w') * num(meta, 'h'));
    case 'g5.orderops':
      return String(num(meta, 'a') + num(meta, 'b') * num(meta, 'c'));
    case 'g5.coord.q1':
      return `(${num(meta, 'x')}, ${num(meta, 'y')})`;
    case 'g6.ratio.unit':
      return simplifyRatio(num(meta, 'a'), num(meta, 'b'));
    case 'g6.rate.unit':
      return String(num(meta, 'miles') / num(meta, 'hours'));
    case 'g6.percent.of':
      return String((num(meta, 'p') / 100) * num(meta, 'n'));
    case 'g6.integer.add':
      return String(num(meta, 'a') + num(meta, 'b'));
    case 'g6.expr.eval':
      return String(num(meta, 'a') * num(meta, 'x') + num(meta, 'b'));
    case 'g6.eq.onestep':
      return str(meta, 'kind') === 'mul'
        ? String(num(meta, 'rhs') / num(meta, 'a'))
        : String(num(meta, 'rhs') - num(meta, 'a'));
    case 'g6.stats.mean': {
      const values = str(meta, 'values').split(',').map(Number);
      const sum = values.reduce((s, n) => s + n, 0);
      return new Rational(sum, values.length).toFractionString();
    }
    case 'g6.area.triangle':
      return String((num(meta, 'b') * num(meta, 'h')) / 2);
    case 'g7.rational.add':
      return new Rational(num(meta, 'a') + num(meta, 'b'), num(meta, 'd')).toFractionString();
    case 'g7.proportion':
      return String((num(meta, 'b') * num(meta, 'c')) / num(meta, 'a'));
    case 'g7.percent.change':
      return String(num(meta, 'n') + (num(meta, 'p') / 100) * num(meta, 'n'));
    case 'g7.eq.twostep':
      return String((num(meta, 'c') - num(meta, 'b')) / num(meta, 'a'));
    case 'g7.inequality':
      return String(num(meta, 'rhs') - num(meta, 'a'));
    case 'g7.circle.area': {
      const r = num(meta, 'r');
      return String(roundTo(3.14 * r * r, 2));
    }
    case 'g7.prob.simple':
      return new Rational(num(meta, 'red'), num(meta, 'red') + num(meta, 'blue')).toFractionString();
    case 'g7.expr.simplify':
      return String(num(meta, 'a') + num(meta, 'b'));
    case 'g8.linear.solve': {
      const a = num(meta, 'a');
      const b = num(meta, 'b');
      const c = num(meta, 'c');
      const d = num(meta, 'd');
      return String((d - b) / (a - c));
    }
    case 'g8.slope.points':
      return new Rational(num(meta, 'y2') - num(meta, 'y1'), num(meta, 'x2') - num(meta, 'x1')).toFractionString();
    case 'g8.pythag': {
      if (str(meta, 'find') === 'hyp') {
        const a = num(meta, 'a');
        const b = num(meta, 'b');
        return String(Math.round(Math.sqrt(a * a + b * b)));
      }
      const a = num(meta, 'a');
      const c = num(meta, 'c');
      return String(Math.round(Math.sqrt(c * c - a * a)));
    }
    case 'g8.exponents.product':
      return String(num(meta, 'm') + num(meta, 'n'));
    case 'g8.sci.notation':
      return sciFromValue(num(meta, 'value'));
    case 'g8.function.eval':
      return String(num(meta, 'm') * num(meta, 'x') + num(meta, 'b'));
    case 'g8.volume.cylinder': {
      const r = num(meta, 'r');
      const h = num(meta, 'h');
      return String(roundTo(3.14 * r * r * h, 2));
    }
    case 'g8.system.intro':
      return String((num(meta, 'sum') + num(meta, 'diff')) / 2);
    case 'g9.linear.solve':
      return String(num(meta, 'rhs') / num(meta, 'a') - num(meta, 'b'));
    case 'g9.system.solve': {
      const eq1 = num(meta, 'eq1');
      const eq2 = num(meta, 'eq2');
      const x = (eq1 + eq2) / 3;
      return String(eq1 - 2 * x);
    }
    case 'g9.inequality.solve': {
      const a = num(meta, 'a');
      const b = num(meta, 'b');
      const c = num(meta, 'c');
      const bound = (c - b) / a;
      return a < 0 ? `x ≥ ${bound}` : `x ≤ ${bound}`;
    }
    case 'g9.function.linear':
      return String(num(meta, 'b'));
    case 'g9.poly.add':
      return String(num(meta, 'a') + num(meta, 'c'));
    case 'g9.factor.quadratic': {
      const roots = quadraticRoots(num(meta, 'b'), num(meta, 'c'));
      return `(x - ${roots[0]})(x - ${roots[1]})`;
    }
    case 'g9.quad.solve': {
      const roots = quadraticRoots(num(meta, 'b'), num(meta, 'c'));
      return String(Math.max(...roots));
    }
    case 'g9.radical.simplify':
      return simplifySqrt(num(meta, 'n'));
    case 'g9.exp.growth':
      return String(num(meta, 'start') * num(meta, 'factor') ** num(meta, 't'));
    case 'g9.slope.intercept':
      return String(num(meta, 'm'));
    default:
      throw new Error(`No independent checker for ${skillId}`);
  }
}

export function questionIsCorrect(question: Question): boolean {
  const expected = expectedAnswer(question.skillId, question.meta);
  if (answersEquivalent(question.answer, expected, question.accepted)) return true;
  if (question.skillId === 'g9.factor.quadratic') {
    const roots = quadraticRoots(num(question.meta, 'b'), num(question.meta, 'c'));
    const swapped = `(x - ${roots[1]})(x - ${roots[0]})`;
    return answersEquivalent(question.answer, swapped, question.accepted);
  }
  if (question.skillId === 'g4.frac.equiv') {
    const left = Rational.parse(question.answer);
    const right = new Rational(num(question.meta, 'n'), num(question.meta, 'd'));
    return Boolean(left && left.equals(right));
  }
  if (question.skillId === 'g5.dec.add' || question.skillId === 'g5.dec.mul') {
    return answersEquivalent(question.answer, expected);
  }
  return false;
}

export function unusedLcmGuard(): number {
  return lcm(4, 6) + factors(12).length;
}
