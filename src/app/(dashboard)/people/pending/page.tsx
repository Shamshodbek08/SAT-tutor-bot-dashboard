import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { PendingTable } from "./pending-table";

export default async function PendingPage() {
  const caller = await requireRole(["super_admin", "support", "teacher"]);

  const admin = createAdminClient();
  let query = admin
    .from("students")
    .select("telegram_id, full_name, pending_group, join_code_attempt")
    .eq("registration_status", "pending");

  if (caller.role === "teacher") {
    query = query.eq("pending_group", caller.groupName);
  }

  const { data: requests } = await query;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Pending Requests</h1>
        <p className="text-muted-foreground">
          {caller.role === "teacher"
            ? `Join requests for ${caller.groupName ?? "your group"}.`
            : "Join requests across all groups."}
        </p>
      </div>

      <PendingTable requests={requests ?? []} />
    </div>
  );
}
