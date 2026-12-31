import { skillsK2 } from './generators/k2.js';
import { skillsG35 } from './generators/g35.js';
import { skillsG69 } from './generators/g69.js';
import { expansionSkills } from './generators/expand.js';
import type { GradeLevel, SkillDefinition } from './types.js';

const BASE_SKILLS: SkillDefinition[] = [...skillsK2, ...skillsG35, ...skillsG69];
export const SKILLS: SkillDefinition[] = [...BASE_SKILLS, ...expansionSkills(BASE_SKILLS)];

const BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]));

export function getSkill(id: string): SkillDefinition | undefined {
  return BY_ID.get(id);
}

export function skillsForGrade(grade: GradeLevel): SkillDefinition[] {
  return SKILLS.filter((skill) => skill.grade === grade);
}

export function topicsForGrade(grade: GradeLevel): string[] {
  return [...new Set(skillsForGrade(grade).map((skill) => skill.topic))];
}

export function generateQuestion(skillId: string, seed: number) {
  const skill = getSkill(skillId);
  if (!skill) throw new Error(`Unknown skill ${skillId}`);
  return skill.generate(seed);
}

export const GRADES: GradeLevel[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
