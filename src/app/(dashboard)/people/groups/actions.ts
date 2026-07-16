"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

type ActionResult = { error?: string; success?: string };

export async function addGroupAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireRole(["super_admin", "support"]);

  const groupName = String(formData.get("group_name") ?? "").trim();
  if (!groupName) return { error: "Enter a group name." };

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("groups")
    .select("id")
    .eq("group_name", groupName)
    .maybeSingle();
  if (existing) return { error: `Group '${groupName}' already exists.` };

  const { error } = await admin.from("groups").insert({ group_name: groupName });
  if (error) return { error: "Something went wrong saving that." };

  revalidatePath("/people/groups");
  return { success: `Group '${groupName}' added. It will now appear in registration dropdowns.` };
}

export async function removeGroupAction(groupName: string): Promise<ActionResult> {
  await requireRole(["super_admin", "support"]);

  const admin = createAdminClient();
  const { error } = await admin.from("groups").delete().eq("group_name", groupName);
  if (error) return { error: "Something went wrong removing that." };

  revalidatePath("/people/groups");
  return { success: `Group '${groupName}' has been removed. Students already in it keep their data.` };
}

export async function setJoinCodeAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireRole(["super_admin", "support"]);

  const groupName = String(formData.get("group_name") ?? "");
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return { error: "Enter a code." };

  const admin = createAdminClient();
  const { error } = await admin
    .from("groups")
    .update({ join_code: code })
    .eq("group_name", groupName);
  if (error) return { error: "Something went wrong saving that." };

  revalidatePath("/people/groups");
  return { success: `Join code updated for ${groupName}.` };
}
