import { familyCode } from '../_lib/crypto.js';
import { readBearer, readJson, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getParentFromJwt, getServiceClient } from '../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const jwt = readBearer(req);
    if (!jwt) return send(res, 401, { error: 'Sign in required' });
    const user = await getParentFromJwt(jwt);
    if (!user) return send(res, 401, { error: 'Invalid session' });
    const body = readJson<{ displayName?: string }>(req);
    const supabase = getServiceClient();

    const existing = await supabase.from('abacus_parents').select('*').eq('id', user.id).maybeSingle();
    if (existing.data) return send(res, 200, { parent: existing.data });

    const row = {
      id: user.id,
      email: user.email,
      display_name: body.displayName || user.email || 'Parent',
      family_code: familyCode(),
    };
    const inserted = await supabase.from('abacus_parents').insert(row).select('*').maybeSingle();
    if (inserted.data) return send(res, 200, { parent: inserted.data });

    // A concurrent bootstrap may have inserted the same parent first.
    const raced = await supabase.from('abacus_parents').select('*').eq('id', user.id).maybeSingle();
    if (raced.data) return send(res, 200, { parent: raced.data });
    return send(res, 400, { error: inserted.error?.message || 'Could not create parent profile' });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
