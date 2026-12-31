import { readJson, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getServiceClient } from '../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const body = readJson<{ familyCode?: string }>(req);
    const familyCode = String(body.familyCode || '').trim().toUpperCase();
    if (!familyCode) return send(res, 400, { error: 'Family code required' });
    const supabase = getServiceClient();
    const parent = await supabase.from('abacus_parents').select('id').eq('family_code', familyCode).maybeSingle();
    if (!parent.data) return send(res, 404, { error: 'Family not found' });
    const children = await supabase
      .from('abacus_children')
      .select('id, display_name, grade_level')
      .eq('parent_id', parent.data.id)
      .order('display_name');
    return send(res, 200, { children: children.data ?? [] });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
