import { readBearer, readJson, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { requireChild } from '../_lib/session.js';
import { getServiceClient } from '../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const child = await requireChild(readBearer(req));
    if (!child) return send(res, 401, { error: 'Child session required' });
    const body = readJson<{ skillId?: string; seed?: number; correct?: boolean }>(req);
    if (!body.skillId || body.seed == null || typeof body.correct !== 'boolean') {
      return send(res, 400, { error: 'skillId, seed, and correct are required' });
    }
    const supabase = getServiceClient();
    await supabase.from('abacus_practice_events').insert({
      child_id: child.id,
      skill_id: body.skillId,
      seed: body.seed,
      correct: body.correct,
    });
    const current = await supabase
      .from('abacus_skill_mastery')
      .select('*')
      .eq('child_id', child.id)
      .eq('skill_id', body.skillId)
      .maybeSingle();
    const attempts = (current.data?.attempts ?? 0) + 1;
    const correct = (current.data?.correct ?? 0) + (body.correct ? 1 : 0);
    await supabase.from('abacus_skill_mastery').upsert({
      child_id: child.id,
      skill_id: body.skillId,
      attempts,
      correct,
      target_pct: current.data?.target_pct ?? 80,
      updated_at: new Date().toISOString(),
    });
    return send(res, 200, { attempts, correct, pct: Math.round((correct / attempts) * 100) });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
