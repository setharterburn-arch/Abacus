import { generateQuestion, getSkill } from '../../src/engine/catalog.js';
import { toPublicQuestion } from '../../src/engine/question.js';
import { readBearer, readJson, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { buildReview } from '../_lib/review.js';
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
    const { assignmentId } = readJson<{ assignmentId?: string }>(req);
    if (!assignmentId) return send(res, 400, { error: 'assignmentId required' });

    const supabase = getServiceClient();
    const assignment = await supabase
      .from('abacus_assignments')
      .select('*')
      .eq('id', assignmentId)
      .eq('child_id', child.id)
      .maybeSingle();
    if (!assignment.data) return send(res, 404, { error: 'Assignment not found' });

    let attempt = await supabase
      .from('abacus_attempts')
      .select('*')
      .eq('assignment_id', assignmentId)
      .eq('child_id', child.id)
      .maybeSingle();
    if (!attempt.data) {
      attempt = await supabase
        .from('abacus_attempts')
        .insert({ assignment_id: assignmentId, child_id: child.id, status: 'in_progress' })
        .select('*')
        .single();
    }
    if (attempt.data?.status === 'submitted') {
      const responses = await supabase
        .from('abacus_attempt_responses')
        .select('item_index, response, is_correct')
        .eq('attempt_id', attempt.data.id);
      const review = await buildReview(supabase, assignment.data.items as Item[], responses.data ?? [], child.grade_level);
      return send(res, 200, {
        submitted: true,
        score: attempt.data.score_pct,
        assignment: {
          id: assignment.data.id,
          title: assignment.data.title,
          kind: assignment.data.kind,
        },
        review,
      });
    }

    const items = assignment.data.items as Item[];
    const questions = [];
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.source === 'generator') {
        if (!getSkill(item.skillId)) return send(res, 400, { error: `Unknown skill ${item.skillId}` });
        questions.push(toPublicQuestion(generateQuestion(item.skillId, item.seed), { itemIndex: i, source: 'generator' }));
      } else {
        const authored = await supabase
          .from('abacus_authored_questions')
          .select('id, prompt, item_type, options, grade_level, skill_id')
          .eq('id', item.questionId)
          .maybeSingle();
        if (!authored.data) return send(res, 400, { error: 'Authored question missing' });
        questions.push({
          skillId: authored.data.skill_id || 'authored',
          grade: authored.data.grade_level ?? child.grade_level,
          seed: 0,
          type: authored.data.item_type,
          prompt: authored.data.prompt,
          hint: 'Read the question carefully.',
          options: authored.data.options ?? undefined,
          itemIndex: i,
          source: 'authored',
          authoredId: authored.data.id,
        });
      }
    }

    return send(res, 200, {
      assignment: {
        id: assignment.data.id,
        title: assignment.data.title,
        kind: assignment.data.kind,
      },
      attemptId: attempt.data?.id,
      questions,
    });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
