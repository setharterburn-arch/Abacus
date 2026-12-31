import { getServiceClient } from './supabaseAdmin.js';
import { hashToken } from './crypto.js';

export async function requireChild(token: string | null) {
  if (!token) return null;
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from('abacus_child_sessions')
    .select('child_id, expires_at')
    .eq('token_hash', hashToken(token))
    .maybeSingle();
  if (error || !data) return null;
  if (new Date(data.expires_at).getTime() < Date.now()) return null;
  const child = await supabase
    .from('abacus_children')
    .select('id, parent_id, display_name, grade_level')
    .eq('id', data.child_id)
    .maybeSingle();
  return child.data ?? null;
}
