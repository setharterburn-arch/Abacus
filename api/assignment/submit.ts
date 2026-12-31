import { generateQuestion } from '../../src/engine/catalog.js';
import { answersEquivalent } from '../../src/engine/equivalence.js';
import { toReviewQuestion } from '../../src/engine/question.js';
import { readBearer, readJson, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { requireChild } from '../_lib/session.js';
import { getServiceClient } from '../_lib/supabaseAdmin.js';

type Item =
  | { source: 'generator'; skillId: string; seed: number }
  | { source: 'authored'; questionId: string };

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const child = await requireChild(readBearer(req));
    if (!child) return send(res, 401, { error: 'Child session required' });
    const body = readJson<{ assignmentId?: string; answers?: Record<string, string> }>(req);
    if (!body.assignmentId) return send(res, 400, { error: 'assignmentId required' });
    const answers = body.answers ?? {};

    const supabase = getServiceClient();
    const assignment = await supabase
      .from('abacus_assignments')
      .select('*')
      .eq('id', body.assignmentId)
      .eq('child_id', child.id)
      .maybeSingle();
    if (!assignment.data) return send(res, 404, { error: 'Assignment not found' });

    const attempt = await supabase
      .from('abacus_attempts')
      .select('*')
      .eq('assignment_id', body.assignmentId)
      .eq('child_id', child.id)
      .maybeSingle();
    if (!attempt.data) return send(res, 400, { error: 'Start the assignment first' });
    if (attempt.data.status === 'submitted') return send(res, 400, { error: 'Already submitted' });

    const items = assignment.data.items as Item[];
    const review = [];
    let correct = 0;

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const response = answers[String(i)] ?? '';
      if (item.source === 'generator') {
        const full = generateQuestion(item.skillId, item.seed);
        const isCorrect = answersEquivalent(response, full.answer, full.accepted);
        if (isCorrect) correct += 1;
        review.push({
          ...toReviewQuestion(full, { itemIndex: i, source: 'generator' }),
          response,
          isCorrect,
        });
        await supabase.from('abacus_attempt_responses').upsert({
          attempt_id: attempt.data.id,
          item_index: i,
          response,
          is_correct: isCorrect,
        });
      } else {
        const authored = await supabase
          .from('abacus_authored_questions')
          .select('*')
          .eq('id', item.questionId)
          .maybeSingle();
        if (!authored.data) return send(res, 400, { error: 'Authored question missing' });
        const accepted = Array.isArray(authored.data.accepted_answers) ? authored.data.accepted_answers : [];
        const isCorrect = answersEquivalent(response, authored.data.answer_key, accepted);
        if (isCorrect) correct += 1;
        review.push({
          skillId: authored.data.skill_id || 'authored',
          grade: authored.data.grade_level ?? child.grade_level,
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
          isCorrect,
        });
        await supabase.from('abacus_attempt_responses').upsert({
          attempt_id: attempt.data.id,
          item_index: i,
          response,
          is_correct: isCorrect,
        });
      }
    }

    const score = items.length ? Math.round((correct / items.length) * 100) : 0;
    await supabase
      .from('abacus_attempts')
      .update({ status: 'submitted', score_pct: score, submitted_at: new Date().toISOString() })
      .eq('id', attempt.data.id);

    return send(res, 200, { score, correct, total: items.length, review });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
