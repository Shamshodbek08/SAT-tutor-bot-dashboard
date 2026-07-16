"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

type ActionResult = { error?: string; success?: string };
type Student = { telegram_id: number; full_name: string; group_name: string | null };

async function loadAndScope(telegramId: number): Promise<
  { student: Student } | { errorResult: ActionResult }
> {
  const caller = await requireRole(["super_admin", "support", "teacher"]);
  const admin = createAdminClient();

  const { data: student } = await admin
    .from("students")
    .select("telegram_id, full_name, group_name")
    .eq("telegram_id", telegramId)
    .maybeSingle();

  if (!student) {
    return { errorResult: { error: "This student no longer exists." } };
  }

  if (caller.role === "teacher" && student.group_name !== caller.groupName) {
    return { errorResult: { error: "You can only manage students in your own group." } };
  }

  return { student };
}

export async function blockStudentAction(telegramId: number): Promise<ActionResult> {
  const scoped = await loadAndScope(telegramId);
  if ("errorResult" in scoped) return scoped.errorResult;

  const admin = createAdminClient();
  const { error } = await admin
    .from("students")
    .update({ is_blocked: true })
    .eq("telegram_id", telegramId);
  if (error) return { error: "Something went wrong." };

  revalidatePath("/people/students");
  return { success: `${scoped.student.full_name} has been blocked.` };
}

export async function unblockStudentAction(telegramId: number): Promise<ActionResult> {
  const scoped = await loadAndScope(telegramId);
  if ("errorResult" in scoped) return scoped.errorResult;

  const admin = createAdminClient();
  const { error } = await admin
    .from("students")
    .update({ is_blocked: false })
    .eq("telegram_id", telegramId);
  if (error) return { error: "Something went wrong." };

  revalidatePath("/people/students");
  return { success: `${scoped.student.full_name} has been unblocked.` };
}

export async function unenrollStudentAction(telegramId: number): Promise<ActionResult> {
  const scoped = await loadAndScope(telegramId);
  if ("errorResult" in scoped) return scoped.errorResult;

  const groupName = scoped.student.group_name ?? "their group";
  const admin = createAdminClient();
  const { error } = await admin
    .from("students")
    .update({ registration_status: "unregistered", group_name: null })
    .eq("telegram_id", telegramId);
  if (error) return { error: "Something went wrong." };

  revalidatePath("/people/students");
  return {
    success: `${scoped.student.full_name} has been unenrolled from ${groupName}. They can /join again anytime.`,
  };
}
