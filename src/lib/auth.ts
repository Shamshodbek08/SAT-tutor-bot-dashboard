import { createSessionClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type DashboardRole = "super_admin" | "support" | "teacher";

export type CallerRole = {
  accountId: number;
  authUserId: string;
  username: string;
  displayName: string;
  role: DashboardRole;
  /** telegram_id of the linked teachers/support row. Null for super_admin. */
  telegramId: number | null;
  /** Only set for role === "teacher" - their group, looked up via teachers table. */
  groupName: string | null;
};

/**
 * Resolves the logged-in dashboard user's role, mirroring get_caller_role()
 * in bot.py. Returns null if nobody is logged in, or if a Supabase Auth
 * session exists with no matching dashboard_accounts row (shouldn't happen
 * in practice - accounts are only ever created via the admin provisioning flow).
 */
export async function getCallerRole(): Promise<CallerRole | null> {
  const sessionClient = await createSessionClient();
  const {
    data: { user },
  } = await sessionClient.auth.getUser();

  if (!user) return null;

  const admin = createAdminClient();
  const { data: account } = await admin
    .from("dashboard_accounts")
    .select("id, username, display_name, role, linked_telegram_id")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!account) return null;

  let groupName: string | null = null;
  if (account.role === "teacher" && account.linked_telegram_id) {
    const { data: teacher } = await admin
      .from("teachers")
      .select("group_name")
      .eq("telegram_id", account.linked_telegram_id)
      .maybeSingle();
    groupName = teacher?.group_name ?? null;
  }

  return {
    accountId: account.id,
    authUserId: user.id,
    username: account.username,
    displayName: account.display_name,
    role: account.role as DashboardRole,
    telegramId: account.linked_telegram_id,
    groupName,
  };
}

/** Throws if nobody is logged in - use in Server Actions/pages that require auth. */
export async function requireCallerRole(): Promise<CallerRole> {
  const caller = await getCallerRole();
  if (!caller) throw new Error("Not authenticated");
  return caller;
}

/** Throws unless the caller's role is one of the allowed roles. */
export async function requireRole(
  allowed: DashboardRole[]
): Promise<CallerRole> {
  const caller = await requireCallerRole();
  if (!allowed.includes(caller.role)) {
    throw new Error("You do not have permission to do this.");
  }
  return caller;
}

/**
 * The Telegram ID to attribute actions to (e.g. "added_by"). Support/Teacher
 * accounts already carry their own telegramId via linked_telegram_id; a
 * super_admin dashboard account has none, so it falls back to the bot's own
 * SUPER_ADMIN_ID, mirroring how bot.py always attributes Super Admin actions.
 */
export function effectiveTelegramId(caller: CallerRole): number {
  return caller.telegramId ?? Number(process.env.SUPER_ADMIN_TELEGRAM_ID);
}

export const SUPER_ADMIN_TELEGRAM_ID = Number(
  process.env.SUPER_ADMIN_TELEGRAM_ID
);
