import { generateQuestion } from '../../src/engine/catalog.js';
import { toReviewQuestion } from '../../src/engine/question.js';
import type { getServiceClient } from './supabaseAdmin.js';

type Item =
  | { source: 'generator'; skillId: string; seed: number }
  | { source: 'authored'; questionId: string };

type Supabase = ReturnType<typeof getServiceClient>;

export async function buildReview(
  supabase: Supabase,
  items: Item[],
  responses: Array<{ item_index: number; response: string | null; is_correct: boolean | null }>,
  gradeLevel: number,
) {
  const byIndex = new Map(responses.map((row) => [row.item_index, row]));
  const review = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const saved = byIndex.get(i);
    const response = saved?.response ?? '';
    if (item.source === 'generator') {
      const full = generateQuestion(item.skillId, item.seed);
      review.push({
        ...toReviewQuestion(full, { itemIndex: i, source: 'generator' }),
        response,
        isCorrect: Boolean(saved?.is_correct),
      });
    } else {
      const authored = await supabase
        .from('abacus_authored_questions')
        .select('*')
        .eq('id', item.questionId)
        .maybeSingle();
      if (!authored.data) throw new Error('Authored question missing');
      const accepted = Array.isArray(authored.data.accepted_answers) ? authored.data.accepted_answers : [];
      review.push({
        skillId: authored.data.skill_id || 'authored',
        grade: authored.data.grade_level ?? gradeLevel,
        seed: 0,
        type: authored.data.item_type,
        prompt: authored.data.prompt,
        hint: '',
        options: authored.data.options ?? undefined,
        itemIndex: i,
        source: 'authored',
        answer: authored.data.answer_key,
        accepted,
        solutionSteps: authored.data.solution_steps ?? [],
        response,
        isCorrect: Boolean(saved?.is_correct),
      });
    }
  }
  return review;
}
