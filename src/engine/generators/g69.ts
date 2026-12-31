import { defineSkill } from '../defineSkill.js';
import { buildChoices, fracLatex, latex } from '../helpers.js';
import { Rational, gcd } from '../rational.js';
import type { SkillDefinition } from '../types.js';

export const skillsG69: SkillDefinition[] = [
  defineSkill({
    id: 'g6.ratio.unit',
    grade: 6,
    topic: 'Ratios',
    title: 'Write a ratio',
    standard: '6.RP.A.1',
    summary: 'Write a ratio of two quantities.',
    build(rng) {
      const a = rng.int(2, 12);
      const b = rng.int(2, 12);
      const g = gcd(a, b);
      const answer = `${a / g}:${b / g}`;
      return {
        type: 'input',
        prompt: `A class has ${a} fiction books and ${b} nonfiction books. Write the ratio of fiction to nonfiction in simplest form.`,
        answer,
        accepted: [`${a / g}/${b / g}`, `${a}:${b}`],
        solutionSteps: [`The ratio is ${a}:${b}.`, `Divide both parts by ${g}. The simplified ratio is ${answer}.`],
        hint: 'Write the first quantity, then the second, and simplify.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g6.rate.unit',
    grade: 6,
    topic: 'Rates',
    title: 'Find a unit rate',
    standard: '6.RP.A.2',
    summary: 'Compute a unit rate.',
    build(rng) {
      const hours = rng.int(2, 6);
      const miles = hours * rng.int(20, 60);
      const rate = miles / hours;
      return {
        type: 'input',
        prompt: `A car travels ${miles} miles in ${hours} hours. What is the unit rate in miles per hour?`,
        answer: String(rate),
        solutionSteps: [`Unit rate = total miles ÷ hours.`, `${miles} ÷ ${hours} = ${rate}.`],
        hint: 'Divide the first quantity by the second.',
        meta: { miles, hours },
      };
    },
  }),
  defineSkill({
    id: 'g6.percent.of',
    grade: 6,
    topic: 'Percents',
    title: 'Find a percent of a number',
    standard: '6.RP.A.3',
    summary: 'Find p% of n.',
    build(rng) {
      const p = rng.pick([10, 20, 25, 50, 75]);
      const n = rng.pick([20, 40, 60, 80, 100, 120, 200]);
      const value = (p / 100) * n;
      return {
        type: 'input',
        prompt: `What is ${p}% of ${n}?`,
        answer: String(value),
        solutionSteps: [`Write ${p}% as ${p}/100.`, `${p}/100 × ${n} = ${value}.`],
        hint: 'Convert the percent to a decimal or fraction, then multiply.',
        meta: { p, n },
      };
    },
  }),
  defineSkill({
    id: 'g6.integer.add',
    grade: 6,
    topic: 'Integers',
    title: 'Add integers',
    standard: '6.NS.C.5',
    summary: 'Add positive and negative integers.',
    build(rng) {
      const a = rng.nonzeroInt(-12, 12);
      const b = rng.nonzeroInt(-12, 12);
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} + (${b})`)}?`,
        answer: String(a + b),
        solutionSteps: [
          a * b < 0
            ? 'The signs are different, so subtract the absolute values and keep the sign of the number farther from zero.'
            : 'The signs are the same, so add the absolute values and keep that sign.',
          `${a} + (${b}) = ${a + b}.`,
        ],
        hint: 'Think of a number line.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g6.expr.eval',
    grade: 6,
    topic: 'Expressions',
    title: 'Evaluate an expression',
    standard: '6.EE.A.2',
    summary: 'Evaluate ax + b for a given x.',
    build(rng) {
      const a = rng.int(2, 9);
      const x = rng.int(1, 8);
      const b = rng.int(1, 12);
      return {
        type: 'input',
        prompt: `Evaluate ${latex(`${a}x + ${b}`)} when ${latex(`x = ${x}`)}.`,
        answer: String(a * x + b),
        solutionSteps: [`Substitute x = ${x}: ${a}(${x}) + ${b}.`, `${a * x} + ${b} = ${a * x + b}.`],
        hint: 'Replace the variable, then compute.',
        meta: { a, x, b },
      };
    },
  }),
  defineSkill({
    id: 'g6.eq.onestep',
    grade: 6,
    topic: 'Equations',
    title: 'Solve one-step equations',
    standard: '6.EE.B.7',
    summary: 'Solve x + a = b or ax = b.',
    build(rng) {
      const mul = rng.bool();
      if (mul) {
        const a = rng.int(2, 9);
        const x = rng.int(2, 12);
        return {
          type: 'input',
          prompt: `Solve ${latex(`${a}x = ${a * x}`)}.`,
          answer: String(x),
          accepted: [`x=${x}`, `x = ${x}`],
          solutionSteps: [`Divide both sides by ${a}.`, `x = ${x}.`],
          hint: 'Undo multiplication with division.',
          meta: { kind: 'mul', a, rhs: a * x },
        };
      }
      const a = rng.int(2, 15);
      const x = rng.int(2, 20);
      return {
        type: 'input',
        prompt: `Solve ${latex(`x + ${a} = ${x + a}`)}.`,
        answer: String(x),
        accepted: [`x=${x}`, `x = ${x}`],
        solutionSteps: [`Subtract ${a} from both sides.`, `x = ${x}.`],
        hint: 'Undo addition with subtraction.',
        meta: { kind: 'add', a, rhs: x + a },
      };
    },
  }),
  defineSkill({
    id: 'g6.stats.mean',
    grade: 6,
    topic: 'Statistics',
    title: 'Find the mean',
    standard: '6.SP.B.5',
    summary: 'Find the mean of a small data set.',
    build(rng) {
      const values = Array.from({ length: 4 }, () => rng.int(2, 20));
      const sum = values.reduce((s, n) => s + n, 0);
      const mean = new Rational(sum, 4);
      return {
        type: 'input',
        prompt: `Find the mean of ${values.join(', ')}.`,
        answer: mean.toFractionString(),
        accepted: [mean.toMixedString(), String(mean.toNumber())],
        solutionSteps: [`Add the values: ${values.join(' + ')} = ${sum}.`, `Divide by 4: ${sum}/4 = ${mean.toFractionString()}.`],
        hint: 'Mean = sum ÷ number of values.',
        meta: { values: values.join(',') },
      };
    },
  }),
  defineSkill({
    id: 'g6.area.triangle',
    grade: 6,
    topic: 'Geometry',
    title: 'Area of a triangle',
    standard: '6.G.A.1',
    summary: 'Find triangle area from base and height.',
    build(rng) {
      const b = rng.int(4, 16);
      const h = rng.pick([2, 4, 6, 8, 10, 12]);
      const area = (b * h) / 2;
      return {
        type: 'input',
        prompt: `A triangle has base ${b} and height ${h}. What is its area?`,
        answer: String(area),
        solutionSteps: [`Area = (1/2) × base × height.`, `(1/2) × ${b} × ${h} = ${area}.`],
        hint: 'Half of base times height.',
        meta: { b, h },
      };
    },
  }),

  defineSkill({
    id: 'g7.rational.add',
    grade: 7,
    topic: 'Number System',
    title: 'Add rational numbers',
    standard: '7.NS.A.1',
    summary: 'Add two signed fractions or integers.',
    build(rng) {
      const a = rng.nonzeroInt(-8, 8);
      const b = rng.nonzeroInt(-8, 8);
      const d = rng.pick([2, 3, 4, 5]);
      const left = new Rational(a, d);
      const right = new Rational(b, d);
      const sum = left.add(right);
      return {
        type: 'input',
        prompt: `What is ${latex(`${fracLatex(a, d)} + ${fracLatex(b, d)}`)}?`,
        answer: sum.toFractionString(),
        accepted: [sum.toMixedString()],
        solutionSteps: [
          `The denominators match, so add the numerators: ${a} + ${b} = ${a + b}.`,
          `Simplify ${a + b}/${d} to ${sum.toFractionString()}.`,
        ],
        hint: 'Add the signed numerators and keep the denominator.',
        meta: { a, b, d },
      };
    },
  }),
  defineSkill({
    id: 'g7.proportion',
    grade: 7,
    topic: 'Ratios',
    title: 'Solve a proportion',
    standard: '7.RP.A.2',
    summary: 'Solve a/b = c/x.',
    build(rng) {
      const a = rng.int(2, 8);
      const b = rng.int(2, 8);
      const k = rng.int(2, 6);
      const c = a * k;
      const x = b * k;
      return {
        type: 'input',
        prompt: `Solve the proportion ${latex(`${fracLatex(a, b)} = ${fracLatex(c, 'x')}`)}.`,
        answer: String(x),
        solutionSteps: [
          `Cross-multiply: ${a} · x = ${b} · ${c}.`,
          `x = ${b * c}/${a} = ${x}.`,
        ],
        hint: 'Cross-multiply, then divide.',
        meta: { a, b, c },
      };
    },
  }),
  defineSkill({
    id: 'g7.percent.change',
    grade: 7,
    topic: 'Percents',
    title: 'Percent increase',
    standard: '7.RP.A.3',
    summary: 'Increase a number by a percent.',
    build(rng) {
      const n = rng.pick([40, 50, 80, 100, 120, 200]);
      const p = rng.pick([10, 20, 25, 50]);
      const result = n + (p / 100) * n;
      return {
        type: 'input',
        prompt: `A price of ${n} dollars increases by ${p}%. What is the new price?`,
        answer: String(result),
        solutionSteps: [`The increase is ${p}% of ${n} = ${(p / 100) * n}.`, `New price = ${n} + ${(p / 100) * n} = ${result}.`],
        hint: 'Find the increase, then add it to the original.',
        meta: { n, p },
      };
    },
  }),
  defineSkill({
    id: 'g7.eq.twostep',
    grade: 7,
    topic: 'Equations',
    title: 'Solve two-step equations',
    standard: '7.EE.B.4',
    summary: 'Solve ax + b = c.',
    build(rng) {
      const a = rng.int(2, 8);
      const x = rng.int(-6, 10) || 3;
      const b = rng.int(-9, 9);
      const c = a * x + b;
      return {
        type: 'input',
        prompt: `Solve ${latex(`${a}x + (${b}) = ${c}`)}.`,
        answer: String(x),
        accepted: [`x=${x}`, `x = ${x}`],
        solutionSteps: [
          `Subtract ${b} from both sides: ${a}x = ${c - b}.`,
          `Divide by ${a}: x = ${x}.`,
        ],
        hint: 'Undo addition/subtraction first, then multiplication.',
        meta: { a, b, c },
      };
    },
  }),
  defineSkill({
    id: 'g7.inequality',
    grade: 7,
    topic: 'Inequalities',
    title: 'Solve one-step inequalities',
    standard: '7.EE.B.4',
    summary: 'Solve x + a > b.',
    build(rng) {
      const a = rng.int(2, 12);
      const bound = rng.int(5, 20);
      const rhs = bound + a;
      return {
        type: 'input',
        prompt: `Solve ${latex(`x + ${a} > ${rhs}`)}. Write the boundary number only, as in x > ?`,
        answer: String(bound),
        accepted: [`x>${bound}`, `x > ${bound}`],
        solutionSteps: [`Subtract ${a} from both sides.`, `x > ${bound}.`],
        hint: 'Treat it like an equation, keeping the inequality sign.',
        meta: { a, rhs },
      };
    },
  }),
  defineSkill({
    id: 'g7.circle.area',
    grade: 7,
    topic: 'Geometry',
    title: 'Area of a circle',
    standard: '7.G.B.4',
    summary: 'Find circle area using 3.14 for pi, with integer radius that yields a clean product when possible.',
    build(rng) {
      const r = rng.pick([1, 2, 5, 10]);
      const area = Math.round(3.14 * r * r * 100) / 100;
      return {
        type: 'input',
        prompt: `A circle has radius ${r}. Using ${latex('\\pi \\approx 3.14')}, what is its area?`,
        answer: String(area),
        solutionSteps: [`Area = πr².`, `3.14 × ${r} × ${r} = ${area}.`],
        hint: 'Square the radius, then multiply by 3.14.',
        meta: { r },
      };
    },
  }),
  defineSkill({
    id: 'g7.prob.simple',
    grade: 7,
    topic: 'Probability',
    title: 'Simple probability',
    standard: '7.SP.C.5',
    summary: 'Find the probability of a simple event.',
    build(rng) {
      const red = rng.int(1, 6);
      const blue = rng.int(1, 6);
      const total = red + blue;
      const p = new Rational(red, total);
      return {
        type: 'input',
        prompt: `A bag has ${red} red marbles and ${blue} blue marbles. What is the probability of drawing a red marble?`,
        answer: p.toFractionString(),
        accepted: [`${red}/${total}`],
        solutionSteps: [`There are ${total} marbles in all.`, `P(red) = ${red}/${total} = ${p.toFractionString()}.`],
        hint: 'Favorable outcomes over total outcomes.',
        meta: { red, blue },
      };
    },
  }),
  defineSkill({
    id: 'g7.expr.simplify',
    grade: 7,
    topic: 'Expressions',
    title: 'Combine like terms',
    standard: '7.EE.A.1',
    summary: 'Simplify ax + bx + c.',
    build(rng) {
      const a = rng.int(2, 8);
      const b = rng.int(2, 8);
      const c = rng.int(1, 9);
      return {
        type: 'input',
        prompt: `Simplify ${latex(`${a}x + ${b}x + ${c}`)}. Write the coefficient of x in the simplified expression.`,
        answer: String(a + b),
        accepted: [`${a + b}x+${c}`, `${a + b}x + ${c}`],
        solutionSteps: [`Combine like terms: ${a}x + ${b}x = ${a + b}x.`, `The simplified expression is ${a + b}x + ${c}.`],
        hint: 'Add the coefficients of x.',
        meta: { a, b, c },
      };
    },
  }),

  defineSkill({
    id: 'g8.linear.solve',
    grade: 8,
    topic: 'Linear Equations',
    title: 'Solve linear equations',
    standard: '8.EE.C.7',
    summary: 'Solve ax + b = cx + d.',
    build(rng) {
      const a = rng.int(2, 8);
      let c = rng.int(1, 6);
      while (a === c) c = rng.int(1, 6);
      const x = rng.int(-5, 8) || 2;
      const b = rng.int(-8, 8);
      const d = a * x + b - c * x;
      return {
        type: 'input',
        prompt: `Solve ${latex(`${a}x + (${b}) = ${c}x + (${d})`)}.`,
        answer: String(x),
        accepted: [`x=${x}`, `x = ${x}`],
        solutionSteps: [
          `Collect x terms: ${a - c}x + (${b}) = ${d}.`,
          `Then x = ${x}.`,
        ],
        hint: 'Move variable terms to one side and constants to the other.',
        meta: { a, b, c, d },
      };
    },
  }),
  defineSkill({
    id: 'g8.slope.points',
    grade: 8,
    topic: 'Linear Equations',
    title: 'Slope from two points',
    standard: '8.EE.B.6',
    summary: 'Find slope given two points.',
    build(rng) {
      const x1 = rng.int(-4, 4);
      const y1 = rng.int(-4, 4);
      let x2 = rng.int(-4, 5);
      while (x2 === x1) x2 = rng.int(-4, 5);
      const y2 = rng.int(-5, 6);
      const slope = new Rational(y2 - y1, x2 - x1);
      return {
        type: 'input',
        prompt: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`,
        answer: slope.toFractionString(),
        accepted: [String(slope.toNumber())],
        solutionSteps: [
          `Slope = (y2 - y1) / (x2 - x1).`,
          `(${y2} - ${y1}) / (${x2} - ${x1}) = ${slope.toFractionString()}.`,
        ],
        hint: 'Rise over run.',
        meta: { x1, y1, x2, y2 },
      };
    },
  }),
  defineSkill({
    id: 'g8.pythag',
    grade: 8,
    topic: 'Geometry',
    title: 'Pythagorean theorem',
    standard: '8.G.B.7',
    summary: 'Find a missing side of a right triangle using a Pythagorean triple.',
    build(rng) {
      const triples = [
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [9, 12, 15],
      ] as const;
      const triple = rng.pick(triples);
      const a = triple[0];
      const b = triple[1];
      const c = triple[2];
      const findHyp = rng.bool();
      if (findHyp) {
        return {
          type: 'input' as const,
          prompt: `A right triangle has legs ${a} and ${b}. How long is the hypotenuse?`,
          answer: String(c),
          solutionSteps: [`a² + b² = c².`, `${a * a} + ${b * b} = ${c * c}, so c = ${c}.`],
          hint: 'The hypotenuse is the side opposite the right angle.',
          meta: { a, b, c, find: 'hyp' },
        };
      }
      return {
        type: 'input' as const,
        prompt: `A right triangle has hypotenuse ${c} and one leg ${a}. How long is the other leg?`,
        answer: String(b),
        solutionSteps: [`b² = c² - a².`, `${c * c} - ${a * a} = ${b * b}, so b = ${b}.`],
        hint: 'Subtract the known leg square from the hypotenuse square.',
        meta: { a, b, c, find: 'leg' },
      };
    },
  }),
  defineSkill({
    id: 'g8.exponents.product',
    grade: 8,
    topic: 'Exponents',
    title: 'Product rule for exponents',
    standard: '8.EE.A.1',
    summary: 'Simplify a^m * a^n.',
    build(rng) {
      const m = rng.int(2, 7);
      const n = rng.int(2, 7);
      return {
        type: 'input',
        prompt: `Simplify ${latex(`a^{${m}} \\cdot a^{${n}}`)}. Write the exponent only.`,
        answer: String(m + n),
        accepted: [`a^${m + n}`, `a^{${m + n}}`],
        solutionSteps: ['When multiplying powers with the same base, add the exponents.', `${m} + ${n} = ${m + n}, so the result is a^${m + n}.`],
        hint: 'Add the exponents.',
        meta: { m, n },
      };
    },
  }),
  defineSkill({
    id: 'g8.sci.notation',
    grade: 8,
    topic: 'Number System',
    title: 'Scientific notation',
    standard: '8.EE.A.3',
    summary: 'Write a large number in scientific notation.',
    build(rng) {
      const coeff = rng.int(11, 96) / 10;
      const exp = rng.int(3, 7);
      const value = coeff * 10 ** exp;
      const answer = `${coeff} x 10^${exp}`;
      return {
        type: 'input',
        prompt: `Write ${value.toLocaleString('en-US')} in scientific notation. Use the form a x 10^b.`,
        answer,
        accepted: [`${coeff}×10^${exp}`, `${coeff}*10^${exp}`, `${coeff} \\times 10^{${exp}}`],
        solutionSteps: [
          `Move the decimal so one nonzero digit remains to the left.`,
          `${value} = ${coeff} × 10^${exp}.`,
        ],
        hint: 'The exponent is how many places the decimal moved.',
        meta: { value },
      };
    },
  }),
  defineSkill({
    id: 'g8.function.eval',
    grade: 8,
    topic: 'Functions',
    title: 'Evaluate a linear function',
    standard: '8.F.A.1',
    summary: 'Evaluate f(x) = mx + b.',
    build(rng) {
      const m = rng.int(2, 7);
      const b = rng.int(-5, 9);
      const x = rng.int(-3, 6);
      return {
        type: 'input',
        prompt: `If ${latex(`f(x) = ${m}x + (${b})`)}, what is ${latex(`f(${x})`)}?`,
        answer: String(m * x + b),
        solutionSteps: [`Substitute x = ${x}.`, `${m}(${x}) + (${b}) = ${m * x + b}.`],
        hint: 'Replace x with the given input.',
        meta: { m, b, x },
      };
    },
  }),
  defineSkill({
    id: 'g8.volume.cylinder',
    grade: 8,
    topic: 'Geometry',
    title: 'Volume of a cylinder',
    standard: '8.G.C.9',
    summary: 'Find cylinder volume using 3.14 for pi.',
    build(rng) {
      const r = rng.pick([1, 2, 5]);
      const h = rng.int(2, 8);
      const vol = Math.round(3.14 * r * r * h * 100) / 100;
      return {
        type: 'input',
        prompt: `A cylinder has radius ${r} and height ${h}. Using 3.14 for π, what is its volume?`,
        answer: String(vol),
        solutionSteps: [`Volume = πr²h.`, `3.14 × ${r}² × ${h} = ${vol}.`],
        hint: 'Find the base area first, then multiply by height.',
        meta: { r, h },
      };
    },
  }),
  defineSkill({
    id: 'g8.system.intro',
    grade: 8,
    topic: 'Linear Equations',
    title: 'Solve a simple system',
    standard: '8.EE.C.8',
    summary: 'Solve a system by substitution with small integers.',
    build(rng) {
      const x = rng.int(-4, 6);
      const y = rng.int(-4, 6);
      const sum = x + y;
      const diff = x - y;
      return {
        type: 'input',
        prompt: `Solve the system. What is x?\n${latex(`x + y = ${sum}`)}\n${latex(`x - y = ${diff}`)}`,
        answer: String(x),
        solutionSteps: [
          `Add the equations: 2x = ${sum + diff}, so x = ${x}.`,
          `Then y = ${y}.`,
        ],
        hint: 'Add the two equations to eliminate y.',
        meta: { sum, diff },
      };
    },
  }),

  defineSkill({
    id: 'g9.linear.solve',
    grade: 9,
    topic: 'Algebra I',
    title: 'Solve multi-step linear equations',
    standard: 'A-REI.B.3',
    summary: 'Solve equations with distribution.',
    build(rng) {
      const a = rng.int(2, 6);
      const b = rng.int(1, 8);
      const x = rng.int(-4, 8) || 2;
      const rhs = a * (x + b);
      return {
        type: 'input',
        prompt: `Solve ${latex(`${a}(x + ${b}) = ${rhs}`)}.`,
        answer: String(x),
        accepted: [`x=${x}`, `x = ${x}`],
        solutionSteps: [
          `Divide both sides by ${a}: x + ${b} = ${rhs / a}.`,
          `Subtract ${b}: x = ${x}.`,
        ],
        hint: 'Distribute or divide first.',
        meta: { a, b, rhs },
      };
    },
  }),
  defineSkill({
    id: 'g9.system.solve',
    grade: 9,
    topic: 'Algebra I',
    title: 'Solve linear systems',
    standard: 'A-REI.C.6',
    summary: 'Solve a 2x2 linear system.',
    build(rng) {
      const x = rng.int(-5, 6);
      const y = rng.int(-5, 6);
      return {
        type: 'input',
        prompt: `Solve the system and give the value of y.\n${latex(`2x + y = ${2 * x + y}`)}\n${latex(`x - y = ${x - y}`)}`,
        answer: String(y),
        solutionSteps: [
          `Add the equations: 3x = ${3 * x}, so x = ${x}.`,
          `Substitute to find y = ${y}.`,
        ],
        hint: 'Eliminate one variable.',
        meta: { eq1: 2 * x + y, eq2: x - y },
      };
    },
  }),
  defineSkill({
    id: 'g9.inequality.solve',
    grade: 9,
    topic: 'Algebra I',
    title: 'Solve linear inequalities',
    standard: 'A-REI.B.3',
    summary: 'Solve ax + b ≤ c. Watch the sign if dividing by a negative.',
    build(rng) {
      const a = rng.pick([-4, -3, -2, 2, 3, 4]);
      const xBound = rng.int(-3, 8);
      const b = rng.int(-6, 6);
      const c = a * xBound + b;
      const symbol = a < 0 ? '≥' : '≤';
      return {
        type: 'input',
        prompt: `Solve ${latex(`${a}x + (${b}) \\le ${c}`)}. Write the boundary value and the inequality symbol after simplifying, like x ≤ 3.`,
        answer: `x ${symbol} ${xBound}`,
        accepted: [`x${symbol}${xBound}`, String(xBound)],
        solutionSteps: [
          `Subtract ${b}: ${a}x ≤ ${c - b}.`,
          a < 0
            ? `Divide by ${a} and reverse the inequality: x ≥ ${xBound}.`
            : `Divide by ${a}: x ≤ ${xBound}.`,
        ],
        hint: 'Reverse the inequality when multiplying or dividing by a negative.',
        meta: { a, b, c },
      };
    },
  }),
  defineSkill({
    id: 'g9.function.linear',
    grade: 9,
    topic: 'Algebra I',
    title: 'Interpret slope-intercept form',
    standard: 'F-IF.C.7',
    summary: 'Find the y-intercept of a linear function.',
    build(rng) {
      const m = rng.nonzeroInt(-5, 5);
      const b = rng.int(-8, 8);
      return {
        type: 'input',
        prompt: `What is the y-intercept of ${latex(`y = ${m}x + (${b})`)}?`,
        answer: String(b),
        solutionSteps: ['In y = mx + b, b is the y-intercept.', `The y-intercept is ${b}.`],
        hint: 'The y-intercept is the constant term.',
        meta: { m, b },
      };
    },
  }),
  defineSkill({
    id: 'g9.poly.add',
    grade: 9,
    topic: 'Algebra I',
    title: 'Add polynomials',
    standard: 'A-APR.A.1',
    summary: 'Add two linear or quadratic polynomials; report the coefficient asked.',
    build(rng) {
      const a = rng.int(1, 6);
      const b = rng.int(-5, 5);
      const c = rng.int(1, 6);
      const d = rng.int(-5, 5);
      return {
        type: 'input',
        prompt: `Add ${latex(`(${a}x + (${b})) + (${c}x + (${d}))`)}. What is the coefficient of x?`,
        answer: String(a + c),
        accepted: [`${a + c}x+${b + d}`, `${a + c}x + ${b + d}`],
        solutionSteps: [`Combine x terms: ${a} + ${c} = ${a + c}.`, `Combine constants: ${b} + ${d} = ${b + d}.`],
        hint: 'Add like terms.',
        meta: { a, b, c, d },
      };
    },
  }),
  defineSkill({
    id: 'g9.factor.quadratic',
    grade: 9,
    topic: 'Algebra I',
    title: 'Factor a monic quadratic',
    standard: 'A-SSE.A.2',
    summary: 'Factor x² + bx + c with integer roots.',
    build(rng) {
      const r = rng.nonzeroInt(-7, 7);
      const s = rng.nonzeroInt(-7, 7);
      const b = -(r + s);
      const c = r * s;
      const answer = `(x - ${r})(x - ${s})`;
      return {
        type: 'input',
        prompt: `Factor ${latex(`x^2 + (${b})x + (${c})`)}. Write the factored form.`,
        answer,
        accepted: [
          `(x - ${s})(x - ${r})`,
          `(x+${-r})(x+${-s})`,
          `(x + ${-r})(x + ${-s})`,
        ],
        solutionSteps: [
          `Find two numbers that multiply to ${c} and add to ${b}.`,
          `Those numbers are ${-r} and ${-s}, so the factors are ${answer}.`,
        ],
        hint: 'Look for a factor pair of the constant term.',
        meta: { b, c, r, s },
      };
    },
  }),
  defineSkill({
    id: 'g9.quad.solve',
    grade: 9,
    topic: 'Algebra I',
    title: 'Solve quadratic equations',
    standard: 'A-REI.B.4',
    summary: 'Solve x² + bx + c = 0; report the greater root.',
    build(rng) {
      const r = rng.int(-6, 6);
      let s = rng.int(-6, 6);
      while (s === r) s = rng.int(-6, 6);
      const b = -(r + s);
      const c = r * s;
      const greater = Math.max(r, s);
      return {
        type: 'input',
        prompt: `Solve ${latex(`x^2 + (${b})x + (${c}) = 0`)}. Enter the greater root.`,
        answer: String(greater),
        solutionSteps: [
          `Factor: (x - ${r})(x - ${s}) = 0.`,
          `The roots are ${r} and ${s}. The greater root is ${greater}.`,
        ],
        hint: 'Factor, then set each factor equal to zero.',
        meta: { b, c },
      };
    },
  }),
  defineSkill({
    id: 'g9.radical.simplify',
    grade: 9,
    topic: 'Algebra I',
    title: 'Simplify square roots',
    standard: 'N-RN.A.2',
    summary: 'Simplify √n by extracting a perfect square.',
    build(rng) {
      const outside = rng.int(2, 6);
      const inside = rng.pick([2, 3, 5, 6, 7]);
      const n = outside * outside * inside;
      const answer = `${outside}√${inside}`;
      return {
        type: 'input',
        prompt: `Simplify ${latex(`\\sqrt{${n}}`)}.`,
        answer,
        accepted: [`${outside}sqrt(${inside})`, `${outside}*sqrt(${inside})`],
        solutionSteps: [
          `${n} = ${outside * outside} × ${inside}.`,
          `√${n} = ${outside}√${inside}.`,
        ],
        hint: 'Pull out the largest perfect-square factor.',
        meta: { n },
      };
    },
  }),
  defineSkill({
    id: 'g9.exp.growth',
    grade: 9,
    topic: 'Algebra I',
    title: 'Exponential growth',
    standard: 'F-LE.A.2',
    summary: 'Evaluate a simple exponential growth expression.',
    build(rng) {
      const start = rng.pick([2, 3, 4, 5, 10]);
      const factor = rng.pick([2, 3]);
      const t = rng.int(2, 4);
      const value = start * factor ** t;
      return {
        type: 'input',
        prompt: `A quantity starts at ${start} and is multiplied by ${factor} each period. What is the value after ${t} periods?`,
        answer: String(value),
        solutionSteps: [`The model is ${start} × ${factor}^${t}.`, `${start} × ${factor ** t} = ${value}.`],
        hint: 'Multiply by the growth factor once for each period.',
        meta: { start, factor, t },
      };
    },
  }),
  defineSkill({
    id: 'g9.slope.intercept',
    grade: 9,
    topic: 'Algebra I',
    title: 'Write slope-intercept form',
    standard: 'A-CED.A.2',
    summary: 'Find the slope of a line from slope-intercept form, or write b.',
    build(rng) {
      const m = rng.nonzeroInt(-6, 6);
      const b = rng.int(-7, 7);
      return {
        type: 'mc',
        prompt: `What is the slope of ${latex(`y = ${m}x + (${b})`)}?`,
        answer: String(m),
        options: buildChoices(rng, String(m), [String(b), String(-m), String(m + 1)]),
        solutionSteps: ['In y = mx + b, m is the slope.', `The slope is ${m}.`],
        hint: 'The slope is the coefficient of x.',
        meta: { m, b },
      };
    },
  }),
];
