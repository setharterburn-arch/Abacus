import { hashToken, randomToken, verifyPin } from '../_lib/crypto.js';
import { readJson, send, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getServiceClient } from '../_lib/supabaseAdmin.js';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const body = readJson<{ familyCode?: string; childId?: string; pin?: string }>(req);
    const familyCode = String(body.familyCode || '').trim().toUpperCase();
    const childId = String(body.childId || '');
    const pin = String(body.pin || '');
    if (!familyCode || !childId || !pin) return send(res, 400, { error: 'Family code, child, and PIN are required' });

    const supabase = getServiceClient();
    const parent = await supabase.from('abacus_parents').select('id').eq('family_code', familyCode).maybeSingle();
    if (!parent.data) return send(res, 401, { error: 'Could not sign in' });

    const child = await supabase
      .from('abacus_children')
      .select('id, parent_id, display_name, grade_level, pin_hash, pin_salt')
      .eq('id', childId)
      .eq('parent_id', parent.data.id)
      .maybeSingle();
    if (!child.data) return send(res, 401, { error: 'Could not sign in' });

    const since = new Date(Date.now() - WINDOW_MS).toISOString();
    const failures = await supabase
      .from('abacus_pin_attempts')
      .select('id', { count: 'exact', head: true })
      .eq('child_id', child.data.id)
      .eq('success', false)
      .gte('attempted_at', since);
    if ((failures.count ?? 0) >= MAX_FAILURES) {
      return send(res, 429, { error: 'Too many PIN attempts. Try again later.' });
    }

    const ok = verifyPin(pin, child.data.pin_salt, child.data.pin_hash);
    await supabase.from('abacus_pin_attempts').insert({ child_id: child.data.id, success: ok });
    if (!ok) return send(res, 401, { error: 'Could not sign in' });

    const token = randomToken();
    const expires = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
    await supabase.from('abacus_child_sessions').insert({
      child_id: child.data.id,
      token_hash: hashToken(token),
      expires_at: expires,
    });

    return send(res, 200, {
      token,
      expiresAt: expires,
      child: {
        id: child.data.id,
        displayName: child.data.display_name,
        gradeLevel: child.data.grade_level,
      },
    });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Server error' });
  }
}
