"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { usernameToEmail } from "@/lib/username";

type ActionResult = { error?: string; success?: string };

export async function createDashboardAccountAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireRole(["super_admin"]);

  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const role = String(formData.get("role") ?? "");
  const linkedTelegramIdRaw = String(formData.get("linked_telegram_id") ?? "");

  if (!username || !password || !displayName) {
    return { error: "Fill in username, password, and display name." };
  }
  if (!["super_admin", "support", "teacher"].includes(role)) {
    return { error: "Choose a valid role." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const admin = createAdminClient();

  const { data: existingUsername } = await admin
    .from("dashboard_accounts")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (existingUsername) {
    return { error: `Username '${username}' is already taken.` };
  }

  let linkedTelegramId: number | null = null;
  if (role === "teacher" || role === "support") {
    linkedTelegramId = Number(linkedTelegramIdRaw);
    if (!linkedTelegramId || !Number.isFinite(linkedTelegramId)) {
      return {
        error: `Choose which ${role === "teacher" ? "teacher" : "Support member"} this account belongs to.`,
      };
    }

    const table = role === "teacher" ? "teachers" : "support";
    const { data: personRow } = await admin
      .from(table)
      .select("telegram_id")
      .eq("telegram_id", linkedTelegramId)
      .maybeSingle();
    if (!personRow) {
      return { error: "That person no longer exists in the bot's records." };
    }

    const { data: alreadyLinked } = await admin
      .from("dashboard_accounts")
      .select("id")
      .eq("linked_telegram_id", linkedTelegramId)
      .eq("role", role)
      .maybeSingle();
    if (alreadyLinked) {
      return { error: "That person already has a dashboard account." };
    }
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: usernameToEmail(username),
    password,
    email_confirm: true,
  });
  if (createError || !created.user) {
    return { error: "Could not create the login. Try a different username." };
  }

  const { error: insertError } = await admin.from("dashboard_accounts").insert({
    auth_user_id: created.user.id,
    username,
    display_name: displayName,
    role,
    linked_telegram_id: linkedTelegramId,
  });

  if (insertError) {
    // Roll back the auth user so we don't leave an orphaned login with no role.
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: "Something went wrong saving that account." };
  }

  revalidatePath("/admin/accounts");
  return { success: `Dashboard account created for ${displayName}.` };
}

export async function removeDashboardAccountAction(accountId: number): Promise<ActionResult> {
  const caller = await requireRole(["super_admin"]);

  const admin = createAdminClient();
  const { data: account } = await admin
    .from("dashboard_accounts")
    .select("id, auth_user_id, display_name, role")
    .eq("id", accountId)
    .maybeSingle();

  if (!account) {
    return { error: "That account no longer exists." };
  }
  if (account.id === caller.accountId) {
    return { error: "You can't remove your own account while logged in as it." };
  }
  if (account.role === "super_admin") {
    const { count } = await admin
      .from("dashboard_accounts")
      .select("id", { count: "exact", head: true })
      .eq("role", "super_admin");
    if ((count ?? 0) <= 1) {
      return { error: "Can't remove the last remaining Super Admin account." };
    }
  }

  const { error: deleteError } = await admin.from("dashboard_accounts").delete().eq("id", accountId);
  if (deleteError) return { error: "Something went wrong removing that account." };

  await admin.auth.admin.deleteUser(account.auth_user_id);

  revalidatePath("/admin/accounts");
  return { success: `Removed dashboard account for ${account.display_name}.` };
}
