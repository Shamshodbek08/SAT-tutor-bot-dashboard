import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AddGroupDialog } from "./add-group-dialog";
import { GroupsTable } from "./groups-table";

export default async function GroupsPage() {
  // Super Admin or Support only - mirrors bot.py's /groups, /addgroup, /removegroup, /setcode, /showcodes.
  await requireRole(["super_admin", "support"]);

  const admin = createAdminClient();
  const { data: groups } = await admin
    .from("groups")
    .select("group_name, join_code, created_at")
    .order("created_at");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Groups</h1>
          <p className="text-muted-foreground">Manage class groups and their join codes.</p>
        </div>
        <AddGroupDialog />
      </div>

      <GroupsTable groups={groups ?? []} />
    </div>
  );
}
