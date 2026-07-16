"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendTelegramMessage } from "@/lib/telegram";

type ActionResult = { error?: string; success?: string };
type PendingStudent = {
  telegram_id: number;
  full_name: string;
  registration_status: string;
  pending_group: string | null;
};
type LoadResult =
  | { errorResult: ActionResult; student?: undefined }
  | { student: PendingStudent; errorResult?: undefined };

async function loadPendingRequest(telegramId: number): Promise<LoadResult> {
  const caller = await requireRole(["super_admin", "support", "teacher"]);
  const admin = createAdminClient();

  const { data: student } = await admin
    .from("students")
    .select("telegram_id, full_name, registration_status, pending_group")
    .eq("telegram_id", telegramId)
    .maybeSingle();

  if (!student) return { errorResult: { error: "This student no longer exists." } };

  if (caller.role === "teacher" && student.pending_group !== caller.groupName) {
    return { errorResult: { error: "You can only review requests for your own group." } };
  }

  if (student.registration_status !== "pending") {
    return {
      errorResult: {
        error: `This request has already been handled (status: ${student.registration_status}).`,
      },
    };
  }

  return { student };
}

export async function approveJoinAction(telegramId: number): Promise<ActionResult> {
  const loaded = await loadPendingRequest(telegramId);
  if (loaded.errorResult) return loaded.errorResult;
  const { student } = loaded;
  const groupName = student.pending_group!;

  const admin = createAdminClient();
  const { error } = await admin
    .from("students")
    .update({
      registration_status: "approved",
      group_name: groupName,
      pending_group: null,
      join_code_attempt: null,
    })
    .eq("telegram_id", telegramId);
  if (error) return { error: "Something went wrong." };

  try {
    await sendTelegramMessage(
      telegramId,
      `✅ You're all set! You've been approved and enrolled in ${groupName}.`
    );
  } catch {
    // Non-fatal - the DB update already succeeded, matching bot.py's own
    // best-effort notification behavior.
  }

  revalidatePath("/people/pending");
  return { success: `Approved — ${student.full_name} enrolled in ${groupName}.` };
}

export async function rejectJoinAction(telegramId: number): Promise<ActionResult> {
  const loaded = await loadPendingRequest(telegramId);
  if (loaded.errorResult) return loaded.errorResult;
  const { student } = loaded;

  const admin = createAdminClient();
  const { error } = await admin
    .from("students")
    .update({
      registration_status: "rejected",
      pending_group: null,
      join_code_attempt: null,
    })
    .eq("telegram_id", telegramId);
  if (error) return { error: "Something went wrong." };

  try {
    await sendTelegramMessage(
      telegramId,
      "Your group join request wasn't approved this time. You can try /join again anytime."
    );
  } catch {
    // Non-fatal, same as approve.
  }

  revalidatePath("/people/pending");
  return { success: `Rejected — ${student.full_name}'s request for ${student.pending_group} was declined.` };
}
