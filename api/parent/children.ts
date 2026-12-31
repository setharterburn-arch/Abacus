import { hashPin } from '../_lib/crypto.js';
import { readBearer, readJson, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getParentFromJwt, getServiceClient } from '../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const jwt = readBearer(req);
    if (!jwt) return send(res, 401, { error: 'Sign in required' });
    const user = await getParentFromJwt(jwt);
    if (!user) return send(res, 401, { error: 'Invalid session' });
    const supabase = getServiceClient();

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('abacus_children')
        .select('id, display_name, grade_level, created_at')
        .eq('parent_id', user.id)
        .order('created_at');
      if (error) return send(res, 400, { error: error.message });
      return send(res, 200, { children: data });
    }

    if (req.method === 'POST') {
      const body = readJson<{ displayName?: string; gradeLevel?: number; pin?: string }>(req);
      const pin = String(body.pin || '');
      if (!body.displayName || body.gradeLevel == null || !/^\d{4,6}$/.test(pin)) {
        return send(res, 400, { error: 'Name, grade, and a 4-6 digit PIN are required' });
      }
      const hashed = hashPin(pin);
      const inserted = await supabase
        .from('abacus_children')
        .insert({
          parent_id: user.id,
          display_name: body.displayName.trim(),
          grade_level: Number(body.gradeLevel),
          pin_hash: hashed.hash,
          pin_salt: hashed.salt,
        })
        .select('id, display_name, grade_level, created_at')
        .single();
      if (inserted.error) return send(res, 400, { error: inserted.error.message });
      return send(res, 200, { child: inserted.data });
    }

    return send(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
