/**
 * Supabase Auth is email+password at its core - there's no native username
 * concept. Dashboard users only ever see/type a username; this deterministic,
 * invisible synthetic email is what Supabase's own auth system keys off of.
 */
export function usernameToEmail(username: string): string {
  return `${username.trim().toLowerCase()}@internal.satbot.local`;
}
