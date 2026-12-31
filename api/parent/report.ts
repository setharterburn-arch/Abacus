import { readBearer, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getParentFromJwt, getServiceClient } from '../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  try {
    const jwt = readBearer(req);
    if (!jwt) return send(res, 401, { error: 'Sign in required' });
    const user = await getParentFromJwt(jwt);
    if (!user) return send(res, 401, { error: 'Invalid session' });
    const childId = String(req.query?.childId ?? '');
    if (!childId) return send(res, 400, { error: 'childId required' });

    const supabase = getServiceClient();
    const child = await supabase
      .from('abacus_children')
      .select('id, display_name, grade_level')
      .eq('id', childId)
      .eq('parent_id', user.id)
      .maybeSingle();
    if (!child.data) return send(res, 404, { error: 'Child not found' });

    const mastery = await supabase.from('abacus_skill_mastery').select('*').eq('child_id', childId);
    const assignments = await supabase
      .from('abacus_assignments')
      .select('id, title, kind, created_at')
      .eq('child_id', childId)
      .order('created_at', { ascending: false });
    const attempts = await supabase
      .from('abacus_attempts')
      .select('assignment_id, status, score_pct, submitted_at')
      .eq('child_id', childId);
    const attemptById = new Map((attempts.data ?? []).map((row) => [row.assignment_id, row]));
    const history = (assignments.data ?? []).map((row) => ({
      assignmentId: row.id,
      title: row.title,
      kind: row.kind,
      status: attemptById.get(row.id)?.status ?? 'not_started',
      score: attemptById.get(row.id)?.score_pct ?? null,
      submittedAt: attemptById.get(row.id)?.submitted_at ?? null,
    }));
    return send(res, 200, { child: child.data, mastery: mastery.data ?? [], history });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
