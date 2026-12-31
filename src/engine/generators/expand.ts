import { defineSkill } from '../defineSkill.js';
import { buildChoices, latex, nearbyInts, plural } from '../helpers.js';
import { CLUSTERS } from '../standards.js';
import { Rational } from '../rational.js';
import type { GradeLevel, Question, SkillDefinition } from '../types.js';

type Built = {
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

const NAMES = ['Ava', 'Noah', 'Mia', 'Leo', 'Sam', 'Riley'];

function covered(existing: SkillDefinition[]): Set<string> {
  return new Set(existing.map((skill) => `${skill.grade}:${skill.cluster}`));
}

export function expansionSkills(existing: SkillDefinition[]): SkillDefinition[] {
  const have = covered(existing);
  return CLUSTERS.filter((cluster) => !have.has(`${cluster.grade}:${cluster.cluster}`)).map((cluster) => makeClusterSkill(cluster.grade, cluster.cluster, cluster.title));
}

function makeClusterSkill(grade: GradeLevel, cluster: string, title: string): SkillDefinition {
  const id = `cc.${cluster.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`;
  return defineSkill({
    id,
    grade,
    topic: title,
    title,
    standard: cluster,
    cluster,
    summary: `Practice for ${cluster}: ${title}.`,
    visualRequired: grade <= 2,
    build(rng, seed) {
      const template = seed % 3;
      const hard = seed % 2 === 1;
      const built = buildClusterItem(rng, grade, cluster, template, hard);
      if (grade <= 2 && !built.visual) {
        const n = Number(built.meta?.n ?? built.meta?.a ?? built.answer);
        if (Number.isFinite(n) && n >= 0 && n <= 10) {
          return { ...built, visual: { kind: 'tenframe' as const, n: Math.round(n) } };
        }
        if (Number.isFinite(n) && n > 10) {
          const whole = Math.round(n);
          return { ...built, visual: { kind: 'baseten' as const, hundreds: Math.floor(whole / 100), tens: Math.floor((whole % 100) / 10), ones: whole % 10 } };
        }
      }
      return built;
    },
  });
}

function buildClusterItem(
  rng: ReturnType<typeof import('../rng.js').createRng>,
  grade: GradeLevel,
  cluster: string,
  template: number,
  hard: boolean,
): Built {
  const name = rng.pick(NAMES);
  const bump = hard ? 2 : 1;

  if (cluster === 'K.CC.A') {
    const n = rng.int(1, hard ? 20 : 10);
    return item('next', { n }, `What number comes after ${n}?`, n + 1, [`Start at ${n}.`, `The next number is ${n + 1}.`], 'Count forward by one.');
  }
  if (cluster === 'K.CC.B') {
    const n = rng.int(1, 10);
    return {
      ...item('count', { n }, 'How many objects are in the picture?', n, ['Count each object once.', `There are ${n} objects.`], 'Count carefully.'),
      type: 'mc' as const,
      options: buildChoices(rng, String(n), nearbyInts(rng, n, 3, 3).map(String)),
      visual: { kind: 'count' as const, n, shape: rng.pick(['circle', 'square', 'star'] as const) },
    };
  }
  if (cluster === 'K.CC.C' || cluster === 'K.MD.A') {
    const a = rng.int(1, 8);
    let b = rng.int(1, 8);
    while (b === a) b = rng.int(1, 8);
    const answer = a > b ? 'first' : 'second';
    return {
      type: 'mc' as const,
      prompt: cluster === 'K.MD.A' ? 'Which group is larger?' : 'Which group has more objects?',
      answer,
      options: ['first', 'second'],
      solutionSteps: [`The first group has ${a}. The second group has ${b}.`, `The ${answer} group is larger.`],
      hint: 'Count both groups.',
      meta: { kind: 'larger', a, b },
      visual: { kind: 'compare' as const, left: a, right: b },
    };
  }
  if (cluster === 'K.OA.A' || cluster === '1.OA.A' || cluster === '2.OA.A') {
    const a = rng.int(2, 6 * bump + grade);
    const b = rng.int(1, a);
    const add = template !== 1;
    if (add) {
      return item('sum', { a, b }, `${name} has ${a} shells and finds ${b} more. How many shells now?`, a + b, [`Add ${a} + ${b}.`, `${name} has ${a + b} shells.`], 'Joining means add.');
    }
    return item('diff', { a, b }, `${name} has ${a} crayons and gives away ${b}. How many are left?`, a - b, [`Subtract ${a} - ${b}.`, `${a - b} crayons are left.`], 'Taking away means subtract.');
  }
  if (cluster === 'K.NBT.A') {
    const ones = rng.int(1, 9);
    return {
      ...item('teen', { ones }, `What number is 1 ten and ${plural(ones, 'one')}?`, 10 + ones, ['1 ten is 10.', `10 + ${ones} = ${10 + ones}.`], 'A ten and ones make a teen number.'),
      visual: { kind: 'baseten' as const, tens: 1, ones },
    };
  }
  if (cluster === 'K.MD.B' || cluster === '1.MD.C' || cluster === '2.MD.D' || cluster === '3.MD.B') {
    const a = rng.int(2, 8);
    const b = rng.int(1, 7);
    return {
      ...item('sum', { a, b }, `A picture graph shows ${a} apples and ${b} bananas. How many pieces of fruit are there?`, a + b, [`Add the two categories.`, `${a} + ${b} = ${a + b}.`], 'Add the counts.'),
      visual: { kind: 'bars' as const, labels: ['Apples', 'Bananas'], values: [a, b] },
    };
  }
  if (cluster === 'K.G.A' || cluster === 'K.G.B' || cluster === '1.G.A' || cluster === '2.G.A') {
    const shape = rng.pick(['circle', 'triangle', 'square', 'rectangle', 'hexagon']);
    return {
      type: 'mc' as const,
      prompt: 'What shape is shown?',
      answer: shape,
      options: rng.shuffle([shape, ...rng.shuffle(['circle', 'triangle', 'square', 'rectangle', 'hexagon'].filter((name) => name !== shape)).slice(0, 3)]),
      solutionSteps: ['Look at the sides and corners.', `The shape is a ${shape}.`],
      hint: 'Count the sides.',
      meta: { kind: 'shape', shape },
      visual: { kind: 'shape' as const, name: shape },
    };
  }
  if (cluster === '1.OA.B') {
    const a = rng.int(1, 9);
    const b = rng.int(1, 9);
    return item('sum', { a, b }, `What is ${latex(`${b} + ${a}`)}? It is the same as ${a} + ${b}.`, a + b, ['Addition can be done in either order.', `${a} + ${b} = ${a + b}.`], 'Order does not change a sum.');
  }
  if (cluster === '1.OA.C' || cluster === '2.OA.B') {
    const a = rng.int(4, 12);
    const b = rng.int(1, 8);
    return item(template === 1 ? 'diff' : 'sum', template === 1 ? { a: a + b, b } : { a, b }, template === 1 ? `What is ${a + b} - ${b}?` : `What is ${a} + ${b}?`, template === 1 ? a : a + b, ['Use a known fact.', 'The result follows from that fact.'], 'Count on or back.');
  }
  if (cluster === '1.OA.D') {
    const a = rng.int(2, 10);
    const sum = rng.int(a + 1, 18);
    return item('missing', { a, sum }, `Find the missing number: ${a} + ? = ${sum}.`, sum - a, [`Subtract ${a} from ${sum}.`, `The missing number is ${sum - a}.`], 'Use subtraction.');
  }
  if (cluster === '1.NBT.A') {
    const n = rng.int(100, hard ? 120 : 110);
    return item('next', { n }, `What number comes after ${n}?`, n + 1, [`Start at ${n}.`, `The next number is ${n + 1}.`], 'Count forward.');
  }
  if (cluster === '1.NBT.B' || cluster === '2.NBT.A') {
    const tens = rng.int(1, hard ? 8 : 5);
    const ones = rng.int(0, 9);
    return {
      ...item('tens', { tens, ones }, `How many tens are in ${tens * 10 + ones}?`, tens, [`${tens * 10 + ones} has ${plural(tens, 'ten')} and ${plural(ones, 'one')}.`, `There are ${plural(tens, 'ten')}.`], 'Look at the tens place.'),
      visual: { kind: 'baseten' as const, tens, ones },
    };
  }
  if (cluster === '1.NBT.C' || cluster === '2.NBT.B' || cluster === '3.NBT.A') {
    const a = rng.int(12, 40 * bump + grade * 10);
    const b = rng.int(5, 30);
    return item('sum', { a, b }, `What is ${a} + ${b}?`, a + b, ['Add ones, then tens.', `${a} + ${b} = ${a + b}.`], 'Line up place values.');
  }
  if (cluster === '1.MD.A' || cluster === '2.MD.A' || cluster === '2.MD.B') {
    const a = rng.int(3, 12);
    const b = rng.int(2, 8);
    return item('sum', { a, b }, `A pencil is ${a} cm long and another is ${b} cm long. What is their total length?`, a + b, ['Add the lengths.', `${a} + ${b} = ${a + b} cm.`], 'Add the measurements.');
  }
  if (cluster === '1.MD.B' || cluster === '2.MD.C' || cluster === '3.MD.A') {
    const hour = rng.int(1, 12);
    const minute = cluster === '1.MD.B' ? 0 : rng.pick([0, 30]);
    const answer = `${hour}:${String(minute).padStart(2, '0')}`;
    return {
      type: 'input' as const,
      prompt: 'What time is shown on the clock?',
      answer,
      solutionSteps: [`The hour hand is near ${hour}.`, `The time is ${answer}.`],
      hint: 'Read the hour hand, then the minute hand.',
      meta: { kind: 'clock', hour, minute },
      visual: { kind: 'clock' as const, hour, minute },
    };
  }
  if (cluster.startsWith('3.OA') || cluster === '2.OA.C' || cluster === '4.OA.A') {
    const a = rng.int(2, hard ? 10 : 6);
    const b = rng.int(2, hard ? 10 : 5);
    if (template === 1) {
      return item('quotient', { a: a * b, b }, `What is ${a * b} ÷ ${b}?`, a, [`${b} × ${a} = ${a * b}.`, `So ${a * b} ÷ ${b} = ${a}.`], 'Use the related multiplication fact.');
    }
    return {
      ...item('product', { a, b }, template === 2 ? `${name} has ${plural(a, 'bag')} with ${plural(b, 'marble')} in each. How many marbles?` : `What is ${a} × ${b}?`, a * b, [`${plural(a, 'group')} of ${b}.`, `${a} × ${b} = ${a * b}.`], 'Multiply.'),
      visual: grade <= 3 ? { kind: 'array' as const, rows: a, cols: b } : undefined,
    };
  }
  if (cluster === '3.OA.B') {
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    return item('product', { a, b }, `What is ${b} × ${a}? It equals ${a} × ${b}.`, a * b, ['Multiplication can switch order.', `${a} × ${b} = ${a * b}.`], 'Use the commutative property.');
  }
  if (cluster === '3.OA.D' || cluster === '4.OA.C' || cluster === '5.OA.B') {
    const start = rng.int(2, 6);
    const step = rng.int(2, 5);
    return item('pattern', { start, step }, `What comes next? ${start}, ${start + step}, ${start + 2 * step}, ...`, start + 3 * step, [`The pattern adds ${step} each time.`, `${start + 2 * step} + ${step} = ${start + 3 * step}.`], 'Find the jump.');
  }
  if (cluster === '3.NF.A' || cluster === '4.NF.A') {
    const d = rng.pick([2, 3, 4, 6, 8]);
    const n = rng.int(1, d - 1);
    return {
      ...item('fraction', { n, d }, 'What fraction of the model is shaded?', `${n}/${d}`, [`There are ${d} equal parts.`, `${n} parts are shaded, so the fraction is ${n}/${d}.`], 'Shaded parts over total parts.'),
      visual: { kind: 'fraction' as const, n, d },
    };
  }
  if (cluster === '3.MD.C' || cluster === '3.MD.D') {
    const l = rng.int(3, 10);
    const w = rng.int(2, 8);
    if (cluster === '3.MD.D') return item('perimeter', { l, w }, `A rectangle is ${l} by ${w}. What is its perimeter?`, 2 * (l + w), ['Perimeter is the distance around.', `2 × (${l} + ${w}) = ${2 * (l + w)}.`], 'Add all four sides.');
    return item('area', { l, w }, `A rectangle is ${l} by ${w}. What is its area?`, l * w, ['Area is length times width.', `${l} × ${w} = ${l * w}.`], 'Multiply the sides.');
  }
  if (cluster === '3.G.A' || cluster === '4.G.A' || cluster === '5.G.B') {
    return {
      type: 'mc' as const,
      prompt: 'A square has how many sides?',
      answer: '4',
      options: ['3', '4', '5', '6'],
      solutionSteps: ['A square is a quadrilateral.', 'It has 4 sides.'],
      hint: 'Count the sides of a square.',
      meta: { kind: 'const', value: '4' },
      visual: { kind: 'shape' as const, name: 'square' },
    };
  }
  if (cluster === '4.OA.B' || cluster === '6.NS.B') {
    const n = rng.pick([12, 18, 24, 30, 36]);
    const f = rng.pick([2, 3, 4, 6]);
    const yes = n % f === 0;
    return {
      type: 'mc' as const,
      prompt: `Is ${f} a factor of ${n}?`,
      answer: yes ? 'yes' : 'no',
      options: ['yes', 'no'],
      solutionSteps: [`Divide ${n} by ${f}.`, yes ? 'There is no remainder, so yes.' : 'There is a remainder, so no.'],
      hint: 'A factor divides evenly.',
      meta: { kind: 'factor', n, f },
    };
  }
  if (cluster === '4.NBT.A') {
    const n = rng.int(1000, 9000);
    return item('thousands', { n }, `What is the value of the thousands digit in ${n}?`, Math.floor(n / 1000) * 1000, ['Find the thousands digit.', `Its value is ${Math.floor(n / 1000) * 1000}.`], 'Place value depends on position.');
  }
  if (cluster === '4.NBT.B') {
    const a = rng.int(12, 40);
    const b = rng.int(3, 9);
    return item('product', { a, b }, `What is ${a} × ${b}?`, a * b, ['Multiply ones, then tens.', `${a} × ${b} = ${a * b}.`], 'Use place value.');
  }
  if (cluster === '4.NF.B' || cluster === '5.NF.A') {
    const d = rng.pick([4, 5, 6, 8]);
    const n1 = rng.int(1, 3);
    const n2 = rng.int(1, 3);
    const sum = new Rational(n1 + n2, d);
    return item('fracsum', { n1, n2, d }, `What is ${n1}/${d} + ${n2}/${d}?`, sum.toFractionString(), ['Add the numerators and keep the denominator.', `The sum is ${sum.toFractionString()}.`], 'Same denominator: add the tops.');
  }
  if (cluster === '4.NF.C' || cluster === '5.NBT.B') {
    const a = rng.int(10, 80) / 10;
    const b = rng.int(10, 80) / 10;
    const sum = Math.round((a + b) * 10) / 10;
    return item('decsum', { a, b }, `What is ${a.toFixed(1)} + ${b.toFixed(1)}?`, String(sum), ['Line up the decimal points.', `The sum is ${sum}.`], 'Keep decimals aligned.');
  }
  if (cluster === '4.MD.A' || cluster === '5.MD.A') {
    const m = rng.int(2, 9);
    return item('convert', { m, factor: 100 }, `How many centimeters are in ${m} meters?`, m * 100, ['1 meter = 100 centimeters.', `${m} × 100 = ${m * 100}.`], 'Multiply by the conversion factor.');
  }
  if (cluster === '4.MD.B' || cluster === '5.MD.B' || cluster === '6.SP.B') {
    const values = [rng.int(2, 8), rng.int(2, 8), rng.int(2, 8)];
    const sum = values.reduce((s, n) => s + n, 0);
    return {
      ...item('mean3', { values: values.join(',') }, `Find the mean of ${values.join(', ')}.`, new Rational(sum, 3).toFractionString(), [`Add: ${sum}.`, `Divide by 3.`], 'Mean = sum ÷ count.'),
      visual: { kind: 'bars' as const, labels: ['A', 'B', 'C'], values },
    };
  }
  if (cluster === '4.MD.C') {
    const deg = rng.pick([40, 90, 120]);
    const answer = deg === 90 ? 'right' : deg < 90 ? 'acute' : 'obtuse';
    return {
      type: 'mc' as const,
      prompt: `The angle measures ${deg} degrees. What type of angle is it?`,
      answer,
      options: ['acute', 'right', 'obtuse'],
      solutionSteps: ['Compare the measure with 90 degrees.', `The angle is ${answer}.`],
      hint: 'Right angles measure 90 degrees.',
      meta: { kind: 'angle', deg },
      visual: { kind: 'angle' as const, deg },
    };
  }
  if (cluster === '5.OA.A') {
    const a = rng.int(2, 6);
    const b = rng.int(2, 6);
    const c = rng.int(1, 5);
    return item('order', { a, b, c }, `Evaluate ${a} + ${b} × ${c}.`, a + b * c, [`Multiply first: ${b} × ${c} = ${b * c}.`, `Then add ${a}.`], 'Multiply before adding.');
  }
  if (cluster === '5.NBT.A') {
    return item('const', { value: '10' }, 'A digit one place to the left is how many times the value of the digit to its right?', 10, ['Each place is ten times the place to its right.', 'The answer is 10.'], 'Think about place value.');
  }
  if (cluster === '5.NF.B' || cluster === '6.NS.A') {
    const n = rng.int(1, 4);
    const d = rng.int(2, 6);
    const w = rng.int(2, 5);
    const quot = new Rational(n, d * w);
    return item('fracdiv', { n, d, w }, `What is ${n}/${d} ÷ ${w}?`, quot.toFractionString(), [`Multiply by 1/${w}.`, `The quotient is ${quot.toFractionString()}.`], 'Divide by multiplying by the reciprocal.');
  }
  if (cluster === '5.MD.C' || cluster === '6.G.A') {
    const l = rng.int(2, 6);
    const w = rng.int(2, 5);
    const h = rng.int(2, 4);
    return item('volume', { l, w, h }, `A prism is ${l} by ${w} by ${h}. What is its volume?`, l * w * h, ['Volume = length × width × height.', `${l * w * h}.`], 'Multiply the three edges.');
  }
  if (cluster === '5.G.A') {
    const x = rng.int(1, 6);
    const y = rng.int(1, 6);
    return {
      ...item('point', { x, y }, 'What ordered pair marks the point?', `(${x}, ${y})`, ['Read x, then y.', `The point is (${x}, ${y}).`], 'x first, then y.'),
      visual: { kind: 'coordinate' as const, x, y },
    };
  }
  if (cluster === '6.RP.A' || cluster === '7.RP.A') {
    const a = rng.int(2, 6);
    const b = rng.int(2, 6);
    const k = rng.int(2, 5);
    return item('proportion', { a, b, c: a * k }, `Solve ${a}/${b} = ${a * k}/x.`, b * k, ['Cross-multiply.', `x = ${b * k}.`], 'Use a proportion.');
  }
  if (cluster === '6.NS.C') {
    const a = rng.nonzeroInt(-8, 8);
    const b = rng.nonzeroInt(-8, 8);
    return item('sum', { a, b }, `What is ${a} + (${b})?`, a + b, ['Use the signs.', `${a} + (${b}) = ${a + b}.`], 'Think of a number line.');
  }
  if (cluster === '6.EE.A' || cluster === '7.EE.A') {
    const a = rng.int(2, 6);
    const x = rng.int(2, 7);
    const b = rng.int(1, 8);
    return item('expr', { a, x, b }, `Evaluate ${a}x + ${b} when x = ${x}.`, a * x + b, [`Substitute x = ${x}.`, `The value is ${a * x + b}.`], 'Replace the variable.');
  }
  if (cluster === '6.EE.B' || cluster === '7.EE.B' || cluster === 'A-REI.B') {
    const a = rng.int(2, 6);
    const x = rng.int(2, 9);
    const b = rng.int(1, 7);
    return item('twostep', { a, b, c: a * x + b }, `Solve ${a}x + ${b} = ${a * x + b}.`, x, [`Subtract ${b}.`, `Divide by ${a}. x = ${x}.`], 'Undo operations in reverse.');
  }
  if (cluster === '6.EE.C') {
    const m = rng.int(2, 5);
    const x = rng.int(1, 6);
    return item('product', { a: m, b: x }, `If y = ${m}x and x = ${x}, what is y?`, m * x, ['y depends on x.', `y = ${m * x}.`], 'Substitute the input.');
  }
  if (cluster === '6.SP.A') {
    return {
      type: 'mc' as const,
      prompt: 'Which measure describes how spread out a data set is?',
      answer: 'range',
      options: ['range', 'mode only', 'title', 'label'],
      solutionSteps: ['Variability describes spread.', 'Range is one measure of spread.'],
      hint: 'Think about spread, not the middle.',
      meta: { kind: 'const', value: 'range' },
    };
  }
  if (cluster === '7.NS.A') {
    const a = rng.nonzeroInt(-6, 6);
    const b = rng.nonzeroInt(-6, 6);
    return item('sum', { a, b }, `What is ${a} + (${b})?`, a + b, ['Add the signed numbers.', `The sum is ${a + b}.`], 'Use integer rules.');
  }
  if (cluster === '7.G.A' || cluster === '8.G.A') {
    const scale = rng.int(2, 4);
    const side = rng.int(3, 7);
    return item('product', { a: scale, b: side }, `A figure is dilated by scale factor ${scale}. A side of ${side} becomes how long?`, scale * side, ['Multiply by the scale factor.', `${scale} × ${side} = ${scale * side}.`], 'Scale factor multiplies lengths.');
  }
  if (cluster === '7.G.B') {
    const r = rng.pick([1, 2, 5]);
    const area = Math.round(3.14 * r * r * 100) / 100;
    return item('circle', { r }, `A circle has radius ${r}. Using 3.14 for pi, what is its area?`, String(area), ['Area = pi r squared.', `The area is ${area}.`], 'Square the radius first.');
  }
  if (cluster === '7.SP.A' || cluster === '7.SP.B') {
    return {
      type: 'mc' as const,
      prompt: 'A sample should be chosen how?',
      answer: 'at random',
      options: ['at random', 'only friends', 'only the first names', 'only volunteers who ask'],
      solutionSteps: ['A random sample represents the population better.', 'Choose at random.'],
      hint: 'Avoid a biased sample.',
      meta: { kind: 'const', value: 'at random' },
    };
  }
  if (cluster === '7.SP.C') {
    const red = rng.int(1, 5);
    const blue = rng.int(1, 5);
    const p = new Rational(red, red + blue);
    return item('prob', { red, blue }, `A bag has ${red} red and ${blue} blue marbles. What is P(red)?`, p.toFractionString(), [`Total marbles: ${red + blue}.`, `P(red) = ${p.toFractionString()}.`], 'Favorable over total.');
  }
  if (cluster === '8.NS.A') {
    return item('const', { value: '1.4' }, 'Which is closer to √2: 1.4 or 1.5? Enter the closer value.', '1.4', ['√2 is about 1.414.', '1.4 is closer than 1.5.'], 'Compare to a known approximation.');
  }
  if (cluster === '8.EE.A' || cluster === 'N-RN.A') {
    const m = rng.int(2, 6);
    const n = rng.int(2, 5);
    return item('expsum', { m, n }, `Simplify a^${m} · a^${n}. Write the exponent only.`, m + n, ['Add exponents with the same base.', `${m} + ${n} = ${m + n}.`], 'Product rule.');
  }
  if (cluster === '8.EE.B' || cluster === 'F-IF.C' || cluster === 'S-ID.C') {
    const m = rng.nonzeroInt(-4, 4);
    const b = rng.int(-5, 5);
    return item('constnum', { value: m }, `What is the slope of y = ${m}x + (${b})?`, m, ['In y = mx + b, m is the slope.', `The slope is ${m}.`], 'Slope is the coefficient of x.');
  }
  if (cluster === '8.EE.C' || cluster === 'A-REI.C') {
    const x = rng.int(-3, 5);
    const y = rng.int(-3, 5);
    return item('systemx', { sum: x + y, diff: x - y }, `x + y = ${x + y} and x - y = ${x - y}. What is x?`, x, ['Add the equations.', `x = ${x}.`], 'Eliminate y.');
  }
  if (cluster === '8.F.A' || cluster === 'F-IF.A' || cluster === 'F-IF.B') {
    const m = rng.int(2, 5);
    const b = rng.int(-3, 4);
    const x = rng.int(0, 5);
    return item('expr', { a: m, x, b }, `If f(x) = ${m}x + (${b}), what is f(${x})?`, m * x + b, ['Substitute the input.', `f(${x}) = ${m * x + b}.`], 'Evaluate the function.');
  }
  if (cluster === '8.F.B' || cluster === 'F-BF.A' || cluster === 'A-CED.A') {
    const start = rng.int(3, 8);
    const rate = rng.int(2, 5);
    const t = rng.int(2, 5);
    return item('linear', { start, rate, t }, `A value starts at ${start} and grows by ${rate} each step. What is the value after ${t} steps?`, start + rate * t, [`Use ${start} + ${rate}t.`, `The value is ${start + rate * t}.`], 'Start plus rate times steps.');
  }
  if (cluster === '8.G.B') {
    return item('const', { value: '5' }, 'A right triangle has legs 3 and 4. How long is the hypotenuse?', 5, ['3² + 4² = 25.', 'The hypotenuse is 5.'], 'Use the Pythagorean theorem.');
  }
  if (cluster === '8.G.C') {
    const r = 2;
    const h = rng.int(3, 6);
    const vol = Math.round(3.14 * r * r * h * 100) / 100;
    return item('cylinder', { r, h }, `A cylinder has radius ${r} and height ${h}. Using 3.14 for pi, what is its volume?`, String(vol), ['V = pi r² h.', `The volume is ${vol}.`], 'Find the base area first.');
  }
  if (cluster === '8.SP.A' || cluster === 'S-ID.A') {
    return {
      type: 'mc' as const,
      prompt: 'A scatter plot shows points rising from left to right. What association is that?',
      answer: 'positive',
      options: ['positive', 'negative', 'none', 'circular'],
      solutionSteps: ['Rising points mean the variables increase together.', 'The association is positive.'],
      hint: 'Look at the direction of the cloud.',
      meta: { kind: 'const', value: 'positive' },
      visual: { kind: 'coordinate' as const, x: 4, y: 5 },
    };
  }
  if (cluster === 'N-RN.B' || cluster === 'N-Q.A') {
    return {
      type: 'mc' as const,
      prompt: 'Which number is irrational?',
      answer: '√2',
      options: ['√2', '3/4', '0.5', '7'],
      solutionSteps: ['√2 cannot be written as a ratio of integers.', 'It is irrational.'],
      hint: 'Irrational numbers are not fractions.',
      meta: { kind: 'const', value: '√2' },
    };
  }
  if (cluster === 'A-SSE.A' || cluster === 'A-SSE.B' || cluster === 'A-APR.A') {
    const a = rng.int(2, 5);
    const c = rng.int(2, 5);
    return item('poly', { a, c }, `Add ${a}x + 3 and ${c}x + 4. What is the coefficient of x?`, a + c, ['Combine like terms.', `The coefficient is ${a + c}.`], 'Add the x terms.');
  }
  if (cluster === 'A-APR.B') {
    const r = rng.int(1, 5);
    return item('remainder', { r }, `What is the remainder when x^2 - ${r * r} is divided by x - ${r}?`, 0, [`Evaluate at x = ${r}.`, `${r * r} - ${r * r} = 0.`], 'Use the remainder theorem.');
  }
  if (cluster === 'A-REI.A') {
    const x = rng.int(2, 8);
    return item('identity', { x }, `If x + 4 = ${x + 4}, what is x?`, x, ['Subtract 4 from both sides.', `x = ${x}.`], 'Keep both sides equal.');
  }
  if (cluster === 'A-REI.D') {
    const b = rng.int(-4, 4);
    return item('constnum', { value: b }, `The graph of y = 2x + (${b}) crosses the y-axis at which y-value?`, b, ['The y-intercept is the constant term.', `It crosses at ${b}.`], 'Set x = 0.');
  }
  if (cluster === 'F-LE.A') {
    const start = rng.pick([2, 3, 4]);
    const factor = 2;
    const t = rng.int(2, 4);
    return item('growth', { start, factor, t }, `A quantity starts at ${start} and doubles each period. What is the value after ${t} periods?`, start * factor ** t, [`Use ${start} × 2^${t}.`, `The value is ${start * factor ** t}.`], 'Multiply by the growth factor each period.');
  }

  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  return item('sum', { a, b }, `What is ${a} + ${b}?`, a + b, [`Add ${a} and ${b}.`, `The sum is ${a + b}.`], 'Add the numbers.');
}

function item(
  kind: string,
  meta: Record<string, string | number>,
  prompt: string,
  answer: string | number,
  solutionSteps: string[],
  hint: string,
) {
  return {
    type: 'input' as const,
    prompt,
    answer: String(answer),
    solutionSteps,
    hint,
    meta: { kind, ...meta },
  };
}
