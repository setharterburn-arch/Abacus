import { readBearer, send, type ApiRequest, type ApiResponse } from '../_lib/http';
import { requireChild } from '../_lib/session';
import { getServiceClient } from '../_lib/supabaseAdmin';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  try {
    const child = await requireChild(readBearer(req));
    if (!child) return send(res, 401, { error: 'Child session required' });
    const supabase = getServiceClient();
    const assignments = await supabase
      .from('abacus_assignments')
      .select('id, title, kind, due_at, created_at')
      .eq('child_id', child.id)
      .order('created_at', { ascending: false });
    const attempts = await supabase
      .from('abacus_attempts')
      .select('assignment_id, status, score_pct')
      .eq('child_id', child.id);
    return send(res, 200, { assignments: assignments.data ?? [], attempts: attempts.data ?? [] });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
