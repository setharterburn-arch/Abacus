import { readBearer, send, type ApiRequest, type ApiResponse } from '../_lib/http';
import { requireChild } from '../_lib/session';
import { getServiceClient } from '../_lib/supabaseAdmin';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  try {
    const child = await requireChild(readBearer(req));
    if (!child) return send(res, 401, { error: 'Child session required' });
    const supabase = getServiceClient();
    const mastery = await supabase.from('abacus_skill_mastery').select('*').eq('child_id', child.id);
    return send(res, 200, { mastery: mastery.data ?? [] });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
