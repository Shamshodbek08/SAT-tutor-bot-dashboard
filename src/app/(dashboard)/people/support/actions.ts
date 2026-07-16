"use server";

import { revalidatePath } from "next/cache";
import { requireRole, effectiveTelegramId, SUPER_ADMIN_TELEGRAM_ID } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

type ActionResult = { error?: string; success?: string };

export async function addSupportAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  // Super Admin only - mirrors bot.py's SUPPORT_ONLY_MSG restriction, since
  // even Support itself cannot add other Support members.
  const caller = await requireRole(["super_admin"]);

  const telegramId = Number(formData.get("telegram_id"));
  if (!telegramId || !Number.isFinite(telegramId)) {
    return { error: "Please provide a numeric Telegram ID." };
  }
  if (telegramId === SUPER_ADMIN_TELEGRAM_ID) {
    return { error: "That ID is already the Super Admin." };
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("support")
    .select("telegram_id")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  if (existing) {
    return { error: `${telegramId} is already Support.` };
  }

  const { error } = await admin.from("support").insert({
    telegram_id: telegramId,
    added_by: effectiveTelegramId(caller),
  });
  if (error) return { error: "Something went wrong saving that." };

  revalidatePath("/people/support");
  return { success: "Support slot created. Ask them to message the bot to complete setup." };
}

export async function removeSupportAction(telegramId: number): Promise<ActionResult> {
  await requireRole(["super_admin"]);

  if (telegramId === SUPER_ADMIN_TELEGRAM_ID) {
    return { error: "This account cannot be modified." };
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("support")
    .select("telegram_id")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  if (!existing) {
    return { error: `No Support member found with ID ${telegramId}.` };
  }

  const { error } = await admin.from("support").delete().eq("telegram_id", telegramId);
  if (error) return { error: "Something went wrong removing that." };

  revalidatePath("/people/support");
  return { success: "Support removed." };
}
