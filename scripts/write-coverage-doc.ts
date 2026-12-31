import { writeFileSync } from 'node:fs';
import { SKILLS } from '../src/engine/catalog';
import { CLUSTERS } from '../src/engine/standards';

const lines = [
  '# Abacus generator coverage',
  '',
  'Cluster-level Common Core map for K-8, plus Algebra I clusters. Each cluster has at least one seeded generator. Expansion generators use multiple templates and two difficulty bands.',
  '',
  '| Grade | Clusters covered | Clusters total | Generators |',
  '|---|---:|---:|---:|',
];

for (let grade = 0; grade <= 9; grade += 1) {
  const clusters = CLUSTERS.filter((item) => item.grade === grade);
  const skills = SKILLS.filter((skill) => skill.grade === grade);
  const covered = clusters.filter((cluster) => skills.some((skill) => skill.cluster === cluster.cluster)).length;
  lines.push(`| ${grade === 0 ? 'K' : grade === 9 ? 'Algebra I' : grade} | ${covered} | ${clusters.length} | ${skills.length} |`);
}

lines.push('', '## Standards to generators', '');
for (const cluster of CLUSTERS) {
  const ids = SKILLS.filter((skill) => skill.cluster === cluster.cluster).map((skill) => skill.id);
  lines.push(`- **${cluster.cluster}** ${cluster.title}: ${ids.join(', ') || 'MISSING'}`);
}
lines.push('');
writeFileSync(new URL('../docs/COVERAGE.md', import.meta.url), lines.join('\n'));
console.log(lines.slice(4, 16).join('\n'));
