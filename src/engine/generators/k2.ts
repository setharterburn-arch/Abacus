import { defineSkill } from '../defineSkill.js';
import { buildChoices, fracLatex, latex, nearbyInts, plural } from '../helpers.js';
import type { SkillDefinition } from '../types.js';

const SHAPES_2D = ['circle', 'triangle', 'square', 'rectangle', 'hexagon'] as const;
const SHAPES_3D = ['cube', 'sphere', 'cone', 'cylinder'] as const;
const COINS = [
  { name: 'penny', cents: 1 },
  { name: 'nickel', cents: 5 },
  { name: 'dime', cents: 10 },
  { name: 'quarter', cents: 25 },
] as const;

export const skillsK2: SkillDefinition[] = [
  defineSkill({
    id: 'k.count.objects',
    grade: 0,
    topic: 'Counting',
    title: 'Count objects to 10',
    standard: 'K.CC.B.5',
    cluster: 'K.CC.B',
    visualRequired: true,
    summary: 'Count a small set and tell how many.',
    build(rng) {
      const n = rng.int(1, 10);
      const shape = rng.pick(['circle', 'square', 'star'] as const);
      return {
        type: 'mc',
        prompt: 'How many objects are shown?',
        answer: String(n),
        options: buildChoices(rng, String(n), nearbyInts(rng, n, 3, 3).map(String)),
        solutionSteps: ['Count each object once.', `There are ${plural(n, 'object')}.`],
        hint: 'Touch each object as you count.',
        meta: { n },
        visual: { kind: 'count', n, shape },
      };
    },
  }),
  defineSkill({
    id: 'k.count.next',
    grade: 0,
    topic: 'Counting',
    title: 'Numbers that come next',
    standard: 'K.CC.A.2',
    cluster: 'K.CC.A',
    summary: 'Name the number that comes after a given number.',
    build(rng) {
      const n = rng.int(0, 19);
      return {
        type: 'input',
        prompt: `What number comes right after ${n}?`,
        answer: String(n + 1),
        solutionSteps: [`Start at ${n}.`, `The next counting number is ${n + 1}.`],
        hint: 'Count one more.',
        meta: { n },
      };
    },
  }),
  defineSkill({
    id: 'k.compare.numbers',
    grade: 0,
    topic: 'Number Sense',
    title: 'Compare numbers to 10',
    standard: 'K.CC.C.7',
    cluster: 'K.CC.C',
    summary: 'Tell which of two numbers is greater.',
    build(rng) {
      const a = rng.int(0, 10);
      let b = rng.int(0, 10);
      while (a === b) b = rng.int(0, 10);
      const answer = a > b ? String(a) : String(b);
      return {
        type: 'mc',
        prompt: `Which number is greater: ${a} or ${b}?`,
        answer,
        options: rng.shuffle([String(a), String(b), 'same']),
        solutionSteps: [`Compare ${a} and ${b}.`, `${answer} is farther along the counting sequence, so it is greater.`],
        hint: 'The greater number is the one you say later when counting.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'k.add.within10',
    grade: 0,
    topic: 'Addition',
    title: 'Add within 10',
    standard: 'K.OA.A.5',
    cluster: 'K.OA.A',
    summary: 'Add two numbers with sums to 10.',
    build(rng) {
      const a = rng.int(0, 9);
      const b = rng.int(0, 10 - a);
      const sum = a + b;
      return {
        type: 'mc',
        prompt: `What is ${latex(`${a} + ${b}`)}?`,
        answer: String(sum),
        options: buildChoices(rng, String(sum), nearbyInts(rng, sum, 3, 3).map(String)),
        solutionSteps: [`Start at ${a}.`, `Count on ${b} more.`, `${a} + ${b} = ${sum}.`],
        hint: 'Count on from the first number.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'k.sub.within10',
    grade: 0,
    topic: 'Subtraction',
    title: 'Subtract within 10',
    standard: 'K.OA.A.5',
    summary: 'Subtract within 10.',
    build(rng) {
      const a = rng.int(1, 10);
      const b = rng.int(0, a);
      const diff = a - b;
      return {
        type: 'mc',
        prompt: `What is ${latex(`${a} - ${b}`)}?`,
        answer: String(diff),
        options: buildChoices(rng, String(diff), nearbyInts(rng, diff, 3, 3).map(String)),
        solutionSteps: [`Start with ${a}.`, `Take away ${b}.`, `${a} - ${b} = ${diff}.`],
        hint: 'Count back, or think of the missing part.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'k.shapes.2d',
    grade: 0,
    topic: 'Geometry',
    title: 'Name 2D shapes',
    standard: 'K.G.A.2',
    cluster: 'K.G.A',
    visualRequired: true,
    summary: 'Identify common flat shapes.',
    build(rng) {
      const shape = rng.pick(SHAPES_2D);
      const sides: Record<string, string> = {
        circle: '0 straight sides',
        triangle: '3 sides',
        square: '4 equal sides',
        rectangle: '4 sides with opposite sides equal',
        hexagon: '6 sides',
      };
      return {
        type: 'mc',
        prompt: `A flat shape has ${sides[shape]}. What shape is it?`,
        answer: shape,
        options: rng.shuffle([shape, ...rng.shuffle(SHAPES_2D.filter((s) => s !== shape)).slice(0, 3)]),
        solutionSteps: [`Look at the number of sides and whether they are equal.`, `A shape with ${sides[shape]} is a ${shape}.`],
        hint: 'Count the sides.',
        meta: { shape },
        visual: { kind: 'shape', name: shape },
      };
    },
  }),
  defineSkill({
    id: 'k.compose.teen',
    grade: 0,
    topic: 'Place Value',
    title: 'Teen numbers as ten and ones',
    standard: 'K.NBT.A.1',
    cluster: 'K.NBT.A',
    summary: 'Compose 11-19 from a ten and ones.',
    build(rng) {
      const ones = rng.int(1, 9);
      const n = 10 + ones;
      return {
        type: 'input',
        prompt: `What number is 1 ten and ${ones} ones?`,
        answer: String(n),
        solutionSteps: ['1 ten is 10.', `10 + ${ones} = ${n}.`],
        hint: 'A ten and some ones make a teen number.',
        meta: { ones },
      };
    },
  }),

  defineSkill({
    id: 'g1.add.within20',
    grade: 1,
    topic: 'Addition',
    title: 'Add within 20',
    standard: '1.OA.C.6',
    summary: 'Add two numbers with sums to 20.',
    build(rng) {
      const a = rng.int(1, 19);
      const b = rng.int(0, 20 - a);
      const sum = a + b;
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} + ${b}`)}?`,
        answer: String(sum),
        solutionSteps: [`${a} + ${b} means putting ${a} and ${b} together.`, `The sum is ${sum}.`],
        hint: 'Make a ten if you can, then add the rest.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g1.sub.within20',
    grade: 1,
    topic: 'Subtraction',
    title: 'Subtract within 20',
    standard: '1.OA.C.6',
    summary: 'Subtract within 20.',
    build(rng) {
      const a = rng.int(5, 20);
      const b = rng.int(0, a);
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} - ${b}`)}?`,
        answer: String(a - b),
        solutionSteps: [`Start at ${a} and take away ${b}.`, `${a} - ${b} = ${a - b}.`],
        hint: 'Count back or use a related addition fact.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g1.missing.addend',
    grade: 1,
    topic: 'Addition',
    title: 'Find the missing addend',
    standard: '1.OA.D.8',
    summary: 'Solve addition equations with a missing addend.',
    build(rng) {
      const a = rng.int(1, 12);
      const sum = rng.int(a, 20);
      const missing = sum - a;
      return {
        type: 'input',
        prompt: `Find the missing number: ${latex(`${a} + \\square = ${sum}`)}`,
        answer: String(missing),
        solutionSteps: [`The missing number is ${sum} - ${a}.`, `${sum} - ${a} = ${missing}.`],
        hint: 'Subtract the known addend from the total.',
        meta: { a, sum },
      };
    },
  }),
  defineSkill({
    id: 'g1.place.tens',
    grade: 1,
    topic: 'Place Value',
    title: 'Tens and ones',
    standard: '1.NBT.B.2',
    summary: 'Read a two-digit number as tens and ones.',
    build(rng) {
      const tens = rng.int(1, 9);
      const ones = rng.int(0, 9);
      const n = tens * 10 + ones;
      return {
        type: 'input',
        prompt: `How many tens are in ${n}?`,
        answer: String(tens),
        accepted: [`${tens} tens`],
        solutionSteps: [`${n} = ${tens * 10} + ${ones}.`, `There are ${plural(tens, 'ten')}.`],
        hint: 'The tens digit tells how many tens.',
        meta: { n, ask: 'tens' },
      };
    },
  }),
  defineSkill({
    id: 'g1.time.hour',
    grade: 1,
    topic: 'Time',
    title: 'Tell time to the hour',
    standard: '1.MD.B.3',
    summary: 'Read an hour time.',
    build(rng) {
      const hour = rng.int(1, 12);
      return {
        type: 'mc',
        prompt: `The hour hand is on ${hour} and the minute hand is on 12. What time is it?`,
        answer: `${hour}:00`,
        options: buildChoices(rng, `${hour}:00`, [`${hour}:30`, `${(hour % 12) + 1}:00`, `${hour === 1 ? 12 : hour - 1}:00`]),
        solutionSteps: ['When the minute hand is on 12, the time is an exact hour.', `The hour hand on ${hour} means ${hour}:00.`],
        hint: 'The minute hand on 12 means o\'clock.',
        meta: { hour },
        visual: { kind: 'clock', hour, minute: 0 },
      };
    },
  }),
  defineSkill({
    id: 'g1.word.add',
    grade: 1,
    topic: 'Word Problems',
    title: 'Add or subtract story problems',
    standard: '1.OA.A.1',
    summary: 'Solve one-step addition and subtraction stories.',
    build(rng) {
      const add = rng.bool();
      const a = rng.int(3, 12);
      const b = rng.int(1, add ? 20 - a : a);
      if (add) {
        return {
          type: 'input',
          prompt: `Maya has ${a} shells. She finds ${b} more. How many shells does she have now?`,
          answer: String(a + b),
          solutionSteps: [`This is a joining story: ${a} + ${b}.`, `Maya has ${a + b} shells.`],
          hint: 'The total gets larger, so add.',
          meta: { a, b, op: 'add' },
        };
      }
      return {
        type: 'input',
        prompt: `Leo has ${a} crayons. He gives ${b} away. How many crayons are left?`,
        answer: String(a - b),
        solutionSteps: [`This is a take-away story: ${a} - ${b}.`, `Leo has ${a - b} crayons left.`],
        hint: 'The amount gets smaller, so subtract.',
        meta: { a, b, op: 'sub' },
      };
    },
  }),

  defineSkill({
    id: 'g2.add.within100',
    grade: 2,
    topic: 'Addition',
    title: 'Add within 100',
    standard: '2.NBT.B.5',
    summary: 'Add two-digit numbers.',
    build(rng) {
      const a = rng.int(10, 80);
      const b = rng.int(10, 99 - a);
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} + ${b}`)}?`,
        answer: String(a + b),
        solutionSteps: [
          `Add the ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}.`,
          `Add the tens and combine. ${a} + ${b} = ${a + b}.`,
        ],
        hint: 'Add ones, then tens. Regroup if the ones make 10 or more.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g2.sub.within100',
    grade: 2,
    topic: 'Subtraction',
    title: 'Subtract within 100',
    standard: '2.NBT.B.5',
    summary: 'Subtract two-digit numbers.',
    build(rng) {
      const a = rng.int(30, 99);
      const b = rng.int(10, a - 1);
      return {
        type: 'input',
        prompt: `What is ${latex(`${a} - ${b}`)}?`,
        answer: String(a - b),
        solutionSteps: [`Subtract ones, then tens.`, `${a} - ${b} = ${a - b}.`],
        hint: 'If the ones digit is too small, regroup a ten.',
        meta: { a, b },
      };
    },
  }),
  defineSkill({
    id: 'g2.place.hto',
    grade: 2,
    topic: 'Place Value',
    title: 'Hundreds, tens, and ones',
    standard: '2.NBT.A.1',
    summary: 'Find the value of a digit in a three-digit number.',
    build(rng) {
      const h = rng.int(1, 9);
      const t = rng.int(0, 9);
      const o = rng.int(0, 9);
      const n = h * 100 + t * 10 + o;
      const place = rng.pick(['hundreds', 'tens', 'ones'] as const);
      const value = place === 'hundreds' ? h * 100 : place === 'tens' ? t * 10 : o;
      return {
        type: 'input',
        prompt: `In ${n}, what is the value of the ${place} digit?`,
        answer: String(value),
        solutionSteps: [`The ${place} digit is ${place === 'hundreds' ? h : place === 'tens' ? t : o}.`, `Its value is ${value}.`],
        hint: 'A digit\'s value depends on its place.',
        meta: { n, place },
      };
    },
  }),
  defineSkill({
    id: 'g2.money.coins',
    grade: 2,
    topic: 'Money',
    title: 'Count coin values',
    standard: '2.MD.C.8',
    summary: 'Find the value of a small group of coins.',
    build(rng) {
      const count = rng.int(2, 4);
      const chosen = Array.from({ length: count }, () => rng.pick(COINS));
      const total = chosen.reduce((sum, c) => sum + c.cents, 0);
      const names = chosen.map((c) => c.name).join(', ');
      return {
        type: 'input',
        prompt: `How many cents are ${names}?`,
        answer: String(total),
        accepted: [`${total} cents`, `$${ (total / 100).toFixed(2) }`],
        solutionSteps: [
          chosen.map((c) => `A ${c.name} is ${c.cents} cents.`).join(' '),
          `Add the values: ${chosen.map((c) => c.cents).join(' + ')} = ${total}.`,
        ],
        hint: 'Add the cent value of each coin.',
        meta: { coins: chosen.map((c) => c.cents).join(',') },
        visual: { kind: 'coins', coins: chosen.map((c) => c.name) },
      };
    },
  }),
  defineSkill({
    id: 'g2.evenodd',
    grade: 2,
    topic: 'Number Sense',
    title: 'Even and odd numbers',
    standard: '2.OA.C.3',
    summary: 'Tell whether a number is even or odd.',
    build(rng) {
      const n = rng.int(1, 40);
      const answer = n % 2 === 0 ? 'even' : 'odd';
      return {
        type: 'mc',
        prompt: `Is ${n} even or odd?`,
        answer,
        options: ['even', 'odd'],
        solutionSteps: [
          `A number is even if it can be split into two equal whole groups.`,
          `${n} is ${answer} because ${n} divided by 2 ${n % 2 === 0 ? 'has remainder 0' : 'has remainder 1'}.`,
        ],
        hint: 'Even numbers end in 0, 2, 4, 6, or 8.',
        meta: { n },
      };
    },
  }),
  defineSkill({
    id: 'g2.skipcount',
    grade: 2,
    topic: 'Number Sense',
    title: 'Skip-count by 5s and 10s',
    standard: '2.NBT.A.2',
    summary: 'Continue a skip-counting sequence.',
    build(rng) {
      const step = rng.pick([5, 10]);
      const start = rng.int(0, 6) * step;
      const seq = [start, start + step, start + 2 * step];
      const next = start + 3 * step;
      return {
        type: 'input',
        prompt: `What comes next? ${seq.join(', ')}, ...`,
        answer: String(next),
        solutionSteps: [`The numbers increase by ${step} each time.`, `${seq[2]} + ${step} = ${next}.`],
        hint: `Find the jump between neighboring numbers.`,
        meta: { start, step },
      };
    },
  }),
  defineSkill({
    id: 'g2.arrays',
    grade: 2,
    topic: 'Multiplication',
    title: 'Count objects in arrays',
    standard: '2.OA.C.4',
    summary: 'Find the total in a rectangular array.',
    build(rng) {
      const rows = rng.int(2, 5);
      const cols = rng.int(2, 5);
      return {
        type: 'input',
        prompt: `An array has ${rows} rows and ${cols} objects in each row. How many objects are there?`,
        answer: String(rows * cols),
        solutionSteps: [`Add ${cols} a total of ${rows} times, or multiply.`, `${rows} × ${cols} = ${rows * cols}.`],
        hint: 'Rows times columns gives the total.',
        meta: { rows, cols },
        visual: { kind: 'array', rows, cols },
      };
    },
  }),
  defineSkill({
    id: 'g2.shapes.3d',
    grade: 2,
    topic: 'Geometry',
    title: 'Name 3D shapes',
    standard: '1.G.A.2',
    summary: 'Identify common solid shapes. (Placed in grade 2 review.)',
    build(rng) {
      const shape = rng.pick(SHAPES_3D);
      const clues: Record<string, string> = {
        cube: '6 square faces',
        sphere: 'no flat faces and looks like a ball',
        cone: 'a circular base and a point',
        cylinder: 'two circular bases',
      };
      return {
        type: 'mc',
        prompt: `A solid shape has ${clues[shape]}. What shape is it?`,
        answer: shape,
        options: rng.shuffle([...SHAPES_3D]),
        solutionSteps: [`Match the faces and edges to a solid.`, `The shape is a ${shape}.`],
        hint: 'Look at the bases and whether there is a point.',
        meta: { shape },
        visual: { kind: 'shape', name: shape },
      };
    },
  }),
];

// silence unused latex import if tree-shaken; fracLatex reserved for later fraction skills
void fracLatex;
