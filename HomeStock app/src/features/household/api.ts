import { supabase } from '../../lib/supabase';

const messages: Record<string, string> = {
  INVALID_CODE: 'El código no es válido, ya se usó o caducó.',
  ALREADY_IN_HOUSEHOLD: 'Ya perteneces a un hogar.',
  NO_HOUSEHOLD: 'Todavía no perteneces a un hogar.',
};
function unwrap<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(messages[error.message] ?? 'No se pudo completar. Revisa tu conexión.');
  return data;
}

export async function fetchHousehold(userId: string) {
  const data = unwrap(await supabase.from('household_members').select('households(name)').eq('user_id', userId).maybeSingle());
  return data ? (data.households as unknown as { name: string }) : null;
}
export async function fetchMembers() {
  const data = unwrap(await supabase.from('household_members').select('user_id, profiles(username)').order('joined_at'));
  return (data ?? []).map((m) => ({ id: m.user_id as string, username: (m.profiles as unknown as { username: string }).username }));
}
export async function fetchUsername(userId: string) {
  return unwrap(await supabase.from('profiles').select('username').eq('id', userId).single())!.username as string;
}
export async function createHousehold(name: string) {
  if (!name.trim() || name.trim().length > 60) throw new Error('Escribe un nombre de 1 a 60 caracteres.');
  unwrap(await supabase.rpc('create_household', { p_name: name }));
}
export async function joinHousehold(code: string) {
  unwrap(await supabase.rpc('join_household', { p_code: code }));
}
export async function createInvite() {
  return unwrap(await supabase.rpc('create_invite')) as string;
}
export async function fetchInvites() {
  return (unwrap(await supabase.rpc('list_invites')) ?? []) as { id: string; expires_at: string }[];
}
export async function revokeInvite(id: string) {
  unwrap(await supabase.rpc('revoke_invite', { p_id: id }));
}
