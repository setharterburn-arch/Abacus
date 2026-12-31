import { defineSkill } from '../defineSkill.js';
import { buildChoices, fracLatex, latex, nearbyInts, plural, wrongFractions } from '../helpers.js';
import { Rational, gcd, lcm } from '../rational.js';
import type { SkillDefinition } from '../types.js';

export const skillsG35: SkillDefinition[] = [
  defineSkill({
    id: 'g3.mult.facts',
    grade: 3,
    topic: 'Multiplication',
    title: 'Multiplication facts to 10',
    standard: '3.OA.C.7',
    summary: 'Multiply within 100.',
    build(rng) {
      const a = rng.int(0, 10);
      const b = rng.int(0, 10);
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} \\times ${b}`)}?`,
        answer: String(a * b),
        solutionSteps: [`${a} × ${b} means ${plural(a, 'group')} of ${b}.`, `${a} × ${b} = ${a * b}.`],
        hint: 'Use a known fact or skip-count.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g3.div.facts',
    grade: 3,
    topic: 'Division',
    title: 'Division facts',
    standard: '3.OA.C.7',
    summary: 'Divide within 100 with whole-number quotients.',
    build(rng) {
      const b = rng.int(1, 10);
      const q = rng.int(0, 10);
      const a = b * q;
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} \\div ${b}`)}?`,
        answer: String(q),
        solutionSteps: [`Ask: ${b} times what number equals ${a}?`, `${b} × ${q} = ${a}, so ${a} ÷ ${b} = ${q}.`],
        hint: 'Use the related multiplication fact.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g3.add.within1000',
    grade: 3,
    topic: 'Addition',
    title: 'Add within 1,000',
    standard: '3.NBT.A.2',
    summary: 'Add three-digit numbers.',
    build(rng) {
      const a = rng.int(100, 700);
      const b = rng.int(100, 999 - a);
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} + ${b}`)}?`,
        answer: String(a + b),
        solutionSteps: ['Add ones, then tens, then hundreds. Regroup when a place is 10 or more.', `${a} + ${b} = ${a + b}.`],
        hint: 'Line up place values.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g3.frac.unit',
    grade: 3,
    topic: 'Fractions',
    title: 'Unit fractions',
    standard: '3.NF.A.1',
    summary: 'Name a unit fraction from equal parts.',
    build(rng) {
      const d = rng.pick([2, 3, 4, 6, 8]);
      return {
        type: 'mc',
        prompt: `A shape is split into ${d} equal parts. One part is shaded. What fraction is shaded?`,
        answer: `1/${d}`,
        options: buildChoices(rng, `1/${d}`, [`1/${d + 1}`, `${d}/1`, `2/${d}`]),
        solutionSteps: [`The denominator is the number of equal parts: ${d}.`, `One shaded part is ${latex(fracLatex(1, d))}.`],
        hint: 'Unit fractions have numerator 1.',
        meta: { d },
      };
    },
  }),
  defineSkill({
    id: 'g3.frac.compare',
    grade: 3,
    topic: 'Fractions',
    title: 'Compare fractions',
    standard: '3.NF.A.3',
    summary: 'Compare two fractions with the same numerator or denominator.',
    build(rng) {
      const sameDen = rng.bool();
      let n1: number, d1: number, n2: number, d2: number;
      if (sameDen) {
        d1 = d2 = rng.pick([3, 4, 6, 8]);
        n1 = rng.int(1, d1 - 1);
        n2 = rng.int(1, d2 - 1);
        while (n1 === n2) n2 = rng.int(1, d2 - 1);
      } else {
        n1 = n2 = 1;
        d1 = rng.pick([2, 3, 4, 6]);
        d2 = rng.pick([3, 4, 6, 8]);
        while (d1 === d2) d2 = rng.pick([3, 4, 6, 8]);
      }
      const left = new Rational(n1, d1);
      const right = new Rational(n2, d2);
      const answer = left.cmp(right) > 0 ? '>' : left.cmp(right) < 0 ? '<' : '=';
      return {
        type: 'mc',
        prompt: `Compare ${latex(`${fracLatex(n1, d1)} \\; ? \\; ${fracLatex(n2, d2)}`)}.`,
        answer,
        options: ['<', '>', '='],
        solutionSteps: [
          sameDen
            ? 'The denominators match, so compare the numerators.'
            : 'The numerators match, so the fraction with the smaller denominator is larger.',
          `${n1}/${d1} ${answer} ${n2}/${d2}.`,
        ],
        hint: 'Same denominator: larger numerator wins. Same numerator: smaller denominator wins.',
        meta: { n1, d1, n2, d2 },
      };
    },
  }),
  defineSkill({
    id: 'g3.area.rect',
    grade: 3,
    topic: 'Measurement',
    title: 'Area of a rectangle',
    standard: '3.MD.C.7',
    summary: 'Find area by multiplying side lengths.',
    build(rng) {
      const l = rng.int(2, 12);
      const w = rng.int(2, 10);
      return {
        type: 'input',
        prompt: `A rectangle is ${l} units long and ${w} units wide. What is its area in square units?`,
        answer: String(l * w),
        solutionSteps: [`Area = length × width.`, `${l} × ${w} = ${l * w}.`],
        hint: 'Multiply the two side lengths.',
        meta: { l, w },
      };
    },
  }),
  defineSkill({
    id: 'g3.perimeter.rect',
    grade: 3,
    topic: 'Measurement',
    title: 'Perimeter of a rectangle',
    standard: '3.MD.D.8',
    summary: 'Find the perimeter of a rectangle.',
    build(rng) {
      const l = rng.int(3, 15);
      const w = rng.int(2, 12);
      const p = 2 * (l + w);
      return {
        type: 'input',
        prompt: `A rectangle is ${l} cm by ${w} cm. What is its perimeter in centimeters?`,
        answer: String(p),
        accepted: [`${p} cm`],
        solutionSteps: [`Perimeter = 2 × (length + width).`, `2 × (${l} + ${w}) = ${p}.`],
        hint: 'Add all four sides.',
        meta: { l, w },
      };
    },
  }),
  defineSkill({
    id: 'g3.round.10',
    grade: 3,
    topic: 'Place Value',
    title: 'Round to the nearest 10',
    standard: '3.NBT.A.1',
    summary: 'Round a two- or three-digit number to the nearest 10.',
    build(rng) {
      const n = rng.int(12, 994);
      const rounded = Math.round(n / 10) * 10;
      return {
        type: 'input',
        prompt: `Round ${n} to the nearest 10.`,
        answer: String(rounded),
        solutionSteps: [
          `Look at the ones digit of ${n}, which is ${n % 10}.`,
          `${n % 10} >= 5 rounds up; otherwise round down. The result is ${rounded}.`,
        ],
        hint: 'If the ones digit is 5 or more, round up.',
        meta: { n },
      };
    },
  }),

  defineSkill({
    id: 'g4.mult.2by1',
    grade: 4,
    topic: 'Multiplication',
    title: 'Multiply 2-digit by 1-digit',
    standard: '4.NBT.B.5',
    summary: 'Multiply a two-digit number by a one-digit number.',
    build(rng) {
      const a = rng.int(12, 49);
      const b = rng.int(3, 9);
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} \\times ${b}`)}?`,
        answer: String(a * b),
        solutionSteps: [
          `Multiply the ones, then the tens, and add.`,
          `${a} × ${b} = ${a * b}.`,
        ],
        hint: 'Break the two-digit number into tens and ones.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g4.div.1digit',
    grade: 4,
    topic: 'Division',
    title: 'Divide by a 1-digit number',
    standard: '4.NBT.B.6',
    summary: 'Divide with a one-digit divisor and no remainder.',
    build(rng) {
      const b = rng.int(2, 9);
      const q = rng.int(12, 40);
      const a = b * q;
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} \\div ${b}`)}?`,
        answer: String(q),
        solutionSteps: [`Use long division or repeated subtraction.`, `${a} ÷ ${b} = ${q} because ${b} × ${q} = ${a}.`],
        hint: 'Estimate first, then check by multiplying.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g4.factors',
    grade: 4,
    topic: 'Number Sense',
    title: 'Factors of a number',
    standard: '4.OA.B.4',
    summary: 'Decide whether a number is a factor.',
    build(rng) {
      const n = rng.pick([12, 16, 18, 20, 24, 30, 36]);
      const askFactor = rng.bool();
      const candidate = askFactor ? rng.pick(factorsOf(n)) : rng.int(2, 11);
      const isFactor = n % candidate === 0;
      const answer = isFactor ? 'yes' : 'no';
      return {
        type: 'mc',
        prompt: `Is ${candidate} a factor of ${n}?`,
        answer,
        options: ['yes', 'no'],
        solutionSteps: [
          `Divide ${n} by ${candidate}.`,
          isFactor ? `${n} ÷ ${candidate} = ${n / candidate} with no remainder, so yes.` : `${n} ÷ ${candidate} leaves a remainder, so no.`,
        ],
        hint: 'A factor divides the number evenly.',
        meta: { n, candidate },
      };
    },
  }),
  defineSkill({
    id: 'g4.frac.addlike',
    grade: 4,
    topic: 'Fractions',
    title: 'Add fractions with like denominators',
    standard: '4.NF.B.3',
    summary: 'Add fractions that already share a denominator.',
    build(rng) {
      const d = rng.pick([4, 5, 6, 8, 10, 12]);
      const n1 = rng.int(1, d - 2);
      const n2 = rng.int(1, d - n1);
      const sum = new Rational(n1 + n2, d);
      return {
        type: 'input',
        prompt: `What is ${latex(`${fracLatex(n1, d)} + ${fracLatex(n2, d)}`)}?`,
        answer: sum.toFractionString(),
        accepted: [sum.toMixedString(), `${n1 + n2}/${d}`],
        solutionSteps: [
          `Keep the denominator ${d} and add the numerators: ${n1} + ${n2} = ${n1 + n2}.`,
          `Simplify ${n1 + n2}/${d} to ${sum.toFractionString()}.`,
        ],
        hint: 'Same denominator: add the tops only.',
        meta: { n1, n2, d },
      };
    },
  }),
  defineSkill({
    id: 'g4.frac.equiv',
    grade: 4,
    topic: 'Fractions',
    title: 'Equivalent fractions',
    standard: '4.NF.A.1',
    summary: 'Find an equivalent fraction.',
    build(rng) {
      const n = rng.int(1, 5);
      const d = rng.int(n + 1, 8);
      const k = rng.int(2, 5);
      const answer = `${n * k}/${d * k}`;
      return {
        type: 'mc',
        prompt: `Which fraction is equivalent to ${latex(fracLatex(n, d))}?`,
        answer,
        options: buildChoices(rng, answer, [`${n * k}/${d}`, `${n}/${d * k}`, `${n + k}/${d + k}`]),
        solutionSteps: [
          `Multiply numerator and denominator by the same number, ${k}.`,
          `${n}/${d} = ${n * k}/${d * k}.`,
        ],
        hint: 'Multiply top and bottom by the same whole number.',
        meta: { n, d, k },
      };
    },
  }),
  defineSkill({
    id: 'g4.decimal.compare',
    grade: 4,
    topic: 'Decimals',
    title: 'Compare decimals to hundredths',
    standard: '4.NF.C.7',
    summary: 'Compare two decimals.',
    build(rng) {
      const a = rng.int(1, 99) / 100;
      let b = rng.int(1, 99) / 100;
      while (a === b) b = rng.int(1, 99) / 100;
      const answer = a > b ? '>' : '<';
      const aText = a.toFixed(2);
      const bText = b.toFixed(2);
      return {
        type: 'mc',
        prompt: `Compare ${aText} and ${bText}.`,
        answer,
        options: ['<', '>', '='],
        solutionSteps: [
          'Compare tenths first, then hundredths.',
          `${aText} ${answer} ${bText}.`,
        ],
        hint: 'Line up the decimal points.',
        meta: { a: aText, b: bText },
      };
    },
  }),
  defineSkill({
    id: 'g4.mixed.convert',
    grade: 4,
    topic: 'Fractions',
    title: 'Mixed numbers and improper fractions',
    standard: '4.NF.B.3',
    summary: 'Convert a mixed number to an improper fraction.',
    build(rng) {
      const whole = rng.int(1, 5);
      const d = rng.pick([2, 3, 4, 5, 6, 8]);
      const n = rng.int(1, d - 1);
      const improper = whole * d + n;
      return {
        type: 'input',
        prompt: `Write ${whole} ${n}/${d} as an improper fraction.`,
        answer: `${improper}/${d}`,
        accepted: [new Rational(improper, d).toFractionString()],
        solutionSteps: [
          `Multiply the whole number by the denominator: ${whole} × ${d} = ${whole * d}.`,
          `Add the numerator: ${whole * d} + ${n} = ${improper}, so the fraction is ${improper}/${d}.`,
        ],
        hint: 'Whole × denominator + numerator, over the same denominator.',
        meta: { whole, n, d },
      };
    },
  }),
  defineSkill({
    id: 'g4.angles.right',
    grade: 4,
    topic: 'Geometry',
    title: 'Classify angles',
    standard: '4.MD.C.5',
    summary: 'Classify an angle as acute, right, or obtuse.',
    build(rng) {
      const kind = rng.pick(['acute', 'right', 'obtuse'] as const);
      const deg = kind === 'right' ? 90 : kind === 'acute' ? rng.int(15, 80) : rng.int(100, 165);
      return {
        type: 'mc',
        prompt: `An angle measures ${deg} degrees. Is it acute, right, or obtuse?`,
        answer: kind,
        options: ['acute', 'right', 'obtuse'],
        solutionSteps: [
          'Acute is less than 90°, right is exactly 90°, obtuse is greater than 90° and less than 180°.',
          `${deg}° is ${kind}.`,
        ],
        hint: 'Compare the measure with 90 degrees.',
        meta: { deg },
      };
    },
  }),

  defineSkill({
    id: 'g5.frac.addunlike',
    grade: 5,
    topic: 'Fractions',
    title: 'Add fractions with unlike denominators',
    standard: '5.NF.A.1',
    summary: 'Add two fractions with different denominators.',
    build(rng) {
      const d1 = rng.pick([2, 3, 4, 5, 6]);
      let d2 = rng.pick([3, 4, 5, 6, 8]);
      while (d2 === d1) d2 = rng.pick([3, 4, 5, 8]);
      const n1 = rng.int(1, d1 - 1);
      const n2 = rng.int(1, d2 - 1);
      const sum = new Rational(n1, d1).add(new Rational(n2, d2));
      const common = lcm(d1, d2);
      return {
        type: 'input',
        prompt: `What is ${latex(`${fracLatex(n1, d1)} + ${fracLatex(n2, d2)}`)}?`,
        answer: sum.toFractionString(),
        accepted: [sum.toMixedString(), `${sum.n}/${sum.d}`],
        solutionSteps: [
          `The least common denominator of ${d1} and ${d2} is ${common}.`,
          `${n1}/${d1} = ${(n1 * common) / d1}/${common} and ${n2}/${d2} = ${(n2 * common) / d2}/${common}.`,
          `Add and simplify to ${sum.toFractionString()}.`,
        ],
        hint: 'Rewrite both fractions with a common denominator first.',
        meta: { n1, d1, n2, d2 },
      };
    },
  }),
  defineSkill({
    id: 'g5.frac.mul',
    grade: 5,
    topic: 'Fractions',
    title: 'Multiply fractions',
    standard: '5.NF.B.4',
    summary: 'Multiply two fractions.',
    build(rng) {
      const n1 = rng.int(1, 6);
      const d1 = rng.int(2, 8);
      const n2 = rng.int(1, 6);
      const d2 = rng.int(2, 8);
      const prod = new Rational(n1, d1).mul(new Rational(n2, d2));
      return {
        type: 'input',
        prompt: `What is ${latex(`${fracLatex(n1, d1)} \\times ${fracLatex(n2, d2)}`)}?`,
        answer: prod.toFractionString(),
        accepted: [prod.toMixedString()],
        solutionSteps: [
          `Multiply numerators and denominators: ${n1 * n2}/${d1 * d2}.`,
          `Simplify to ${prod.toFractionString()}.`,
        ],
        hint: 'Multiply across, then simplify.',
        meta: { n1, d1, n2, d2 },
      };
    },
  }),
  defineSkill({
    id: 'g5.frac.div',
    grade: 5,
    topic: 'Fractions',
    title: 'Divide unit fractions by whole numbers',
    standard: '5.NF.B.7',
    summary: 'Divide a unit fraction by a whole number.',
    build(rng) {
      const d = rng.pick([2, 3, 4, 5, 6, 8]);
      const w = rng.int(2, 6);
      const quot = new Rational(1, d * w);
      return {
        type: 'input',
        prompt: `What is ${latex(`${fracLatex(1, d)} \\div ${w}`)}?`,
        answer: quot.toFractionString(),
        solutionSteps: [
          `Dividing by ${w} is the same as multiplying by 1/${w}.`,
          `1/${d} × 1/${w} = ${quot.toFractionString()}.`,
        ],
        hint: 'Multiply by the reciprocal of the whole number.',
        meta: { d, w },
      };
    },
  }),
  defineSkill({
    id: 'g5.dec.add',
    grade: 5,
    topic: 'Decimals',
    title: 'Add decimals',
    standard: '5.NBT.B.7',
    summary: 'Add decimals to hundredths.',
    build(rng) {
      const a = rng.int(10, 900) / 100;
      const b = rng.int(10, 900) / 100;
      const sum = Math.round((a + b) * 100) / 100;
      return {
        type: 'input',
        prompt: `What is ${a.toFixed(2)} + ${b.toFixed(2)}?`,
        answer: sum.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1'),
        accepted: [String(sum), sum.toFixed(2)],
        solutionSteps: ['Line up the decimal points.', `${a.toFixed(2)} + ${b.toFixed(2)} = ${sum.toFixed(2)}.`],
        hint: 'Keep the decimal points aligned.',
        meta: { a: a.toFixed(2), b: b.toFixed(2) },
      };
    },
  }),
  defineSkill({
    id: 'g5.dec.mul',
    grade: 5,
    topic: 'Decimals',
    title: 'Multiply decimals',
    standard: '5.NBT.B.7',
    summary: 'Multiply a decimal by a whole number or another decimal.',
    build(rng) {
      const a = rng.int(2, 20) / 10;
      const b = rng.int(2, 9);
      const prod = Math.round(a * b * 10) / 10;
      return {
        type: 'input',
        prompt: `What is ${a.toFixed(1)} × ${b}?`,
        answer: String(prod),
        solutionSteps: [
          `Multiply as whole numbers: ${Math.round(a * 10)} × ${b} = ${Math.round(a * 10) * b}.`,
          `Place one decimal digit. The product is ${prod}.`,
        ],
        hint: 'Count the decimal places in the factors.',
        meta: { a: a.toFixed(1), b },
      };
    },
  }),
  defineSkill({
    id: 'g5.volume.prism',
    grade: 5,
    topic: 'Measurement',
    title: 'Volume of a rectangular prism',
    standard: '5.MD.C.5',
    summary: 'Find volume from length, width, and height.',
    build(rng) {
      const l = rng.int(2, 9);
      const w = rng.int(2, 8);
      const h = rng.int(2, 7);
      return {
        type: 'input',
        prompt: `A rectangular prism is ${l} by ${w} by ${h} units. What is its volume?`,
        answer: String(l * w * h),
        solutionSteps: [`Volume = length × width × height.`, `${l} × ${w} × ${h} = ${l * w * h}.`],
        hint: 'Multiply the three edge lengths.',
        meta: { l, w, h },
      };
    },
  }),
  defineSkill({
    id: 'g5.orderops',
    grade: 5,
    topic: 'Number Sense',
    title: 'Order of operations',
    standard: '5.OA.A.1',
    summary: 'Evaluate expressions with parentheses and the four operations.',
    build(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const c = rng.int(1, 6);
      const value = a + b * c;
      return {
        type: 'input',
        prompt: `Evaluate ${latex(`${a} + ${b} \\times ${c}`)}.`,
        answer: String(value),
        solutionSteps: [
          `Multiply first: ${b} × ${c} = ${b * c}.`,
          `Then add: ${a} + ${b * c} = ${value}.`,
        ],
        hint: 'Multiply and divide before adding and subtracting.',
        meta: { a, b, c },
      };
    },
  }),
  defineSkill({
    id: 'g5.coord.q1',
    grade: 5,
    topic: 'Geometry',
    title: 'Plot points in quadrant I',
    standard: '5.G.A.1',
    summary: 'Read a coordinate pair in the first quadrant.',
    build(rng) {
      const x = rng.int(0, 8);
      const y = rng.int(0, 8);
      return {
        type: 'input',
        prompt: `A point is ${x} units right and ${y} units up from the origin. What ordered pair names the point?`,
        answer: `(${x}, ${y})`,
        accepted: [`(${x},${y})`, `${x},${y}`],
        solutionSteps: ['The first number is the x-coordinate (right).', `The second number is the y-coordinate (up). The point is (${x}, ${y}).`],
        hint: 'Write (x, y).',
        meta: { x, y },
      };
    },
  }),
];

function factorsOf(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= n; i += 1) if (n % i === 0) out.push(i);
  return out.filter((f) => f !== 1 && f !== n);
}

void nearbyInts;
void wrongFractions;
void gcd;
