import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Auth-session client. Uses the publishable/anon key, wired to Next.js cookies.
 * This is ONLY for identifying who is logged in (sign in/out, getUser) - it is
 * never used to query application data, since RLS is disabled on every table
 * and we don't want any request to be able to read/write data through it.
 */
export async function createSessionClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component - middleware handles refresh instead.
          }
        },
      },
    }
  );
}
