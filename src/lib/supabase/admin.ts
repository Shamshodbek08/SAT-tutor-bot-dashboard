import { createClient } from "@supabase/supabase-js";

/**
 * Service-role data client. Bypasses RLS entirely (RLS is disabled on every
 * table anyway) and is used for ALL application data access - dashboard_accounts,
 * teachers, support, groups, students, question_attempts, lessons, etc.
 *
 * SERVER-SIDE ONLY. Never import this from a "use client" file or send the
 * key it uses to the browser in any form.
 */
export function createAdminClient() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
