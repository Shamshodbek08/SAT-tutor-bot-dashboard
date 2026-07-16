"use server";

import { revalidatePath } from "next/cache";
import { requireRole, effectiveTelegramId, SUPER_ADMIN_TELEGRAM_ID } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

type ActionResult = { error?: string; success?: string };

export async function addTeacherAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const caller = await requireRole(["super_admin", "support"]);

  const telegramId = Number(formData.get("telegram_id"));
  if (!telegramId || !Number.isFinite(telegramId)) {
    return { error: "Please provide a numeric Telegram ID." };
  }
  if (telegramId === SUPER_ADMIN_TELEGRAM_ID) {
    return { error: "That ID is already the Super Admin." };
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("teachers")
    .select("telegram_id")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  if (existing) {
    return { error: `${telegramId} is already a teacher.` };
  }

  const { error } = await admin.from("teachers").insert({
    telegram_id: telegramId,
    added_by: effectiveTelegramId(caller),
  });
  if (error) return { error: "Something went wrong saving that." };

  revalidatePath("/people/teachers");
  return { success: "Done. Ask them to message the bot to complete setup." };
}

export async function removeTeacherAction(telegramId: number): Promise<ActionResult> {
  await requireRole(["super_admin", "support"]);

  if (telegramId === SUPER_ADMIN_TELEGRAM_ID) {
    return { error: "This account cannot be modified." };
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("teachers")
    .select("telegram_id")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  if (!existing) {
    return { error: `No teacher found with ID ${telegramId}.` };
  }

  const { error } = await admin.from("teachers").delete().eq("telegram_id", telegramId);
  if (error) return { error: "Something went wrong removing that." };

  revalidatePath("/people/teachers");
  return { success: "Teacher removed." };
}
