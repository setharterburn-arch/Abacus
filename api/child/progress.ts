import { readBearer, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { requireChild } from '../_lib/session.js';
import { getServiceClient } from '../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  try {
    const child = await requireChild(readBearer(req));
    if (!child) return send(res, 401, { error: 'Child session required' });
    const supabase = getServiceClient();
    const mastery = await supabase.from('abacus_skill_mastery').select('*').eq('child_id', child.id);
    const attempts = await supabase
      .from('abacus_attempts')
      .select('assignment_id, status, score_pct, submitted_at')
      .eq('child_id', child.id)
      .eq('status', 'submitted')
      .order('submitted_at', { ascending: false });
    const ids = (attempts.data ?? []).map((row) => row.assignment_id);
    const assignments = ids.length
      ? await supabase.from('abacus_assignments').select('id, title, kind').in('id', ids)
      : { data: [] };
    const titles = new Map((assignments.data ?? []).map((row) => [row.id, row]));
    const history = (attempts.data ?? []).map((row) => ({
      assignmentId: row.assignment_id,
      title: titles.get(row.assignment_id)?.title ?? 'Assignment',
      kind: titles.get(row.assignment_id)?.kind ?? 'homework',
      score: row.score_pct,
      submittedAt: row.submitted_at,
    }));
    return send(res, 200, { mastery: mastery.data ?? [], history });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
