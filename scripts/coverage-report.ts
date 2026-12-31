import { SKILLS } from '../src/engine/catalog';

const old = {
  0: 141, 1: 107, 2: 72, 3: 119, 4: 76, 5: 68, 6: 58, 7: 43, 8: 50, 9: 1,
};

console.log('Grade | New generators | Old live skills');
for (let g = 0; g <= 9; g += 1) {
  const count = SKILLS.filter((s) => s.grade === g).length;
  console.log(`${g === 0 ? 'K' : g} | ${count} | ${old[g as 0]}`);
}
console.log(`Total generators: ${SKILLS.length}`);
