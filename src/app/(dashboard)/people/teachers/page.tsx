import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AddByTelegramIdDialog } from "@/components/add-by-telegram-id-dialog";
import { TeachersTable } from "./teachers-table";
import { addTeacherAction } from "./actions";

export default async function TeachersPage() {
  // Super Admin or Support only - mirrors bot.py's /addteacher, /removeteacher, /teachers.
  await requireRole(["super_admin", "support"]);

  const admin = createAdminClient();
  const { data: teachers } = await admin
    .from("teachers")
    .select("telegram_id, full_name, group_name, added_by, added_at")
    .order("added_at");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Teachers</h1>
          <p className="text-muted-foreground">
            Add a Telegram ID - they complete setup themselves the next time they message the bot.
          </p>
        </div>
        <AddByTelegramIdDialog
          triggerLabel="Add Teacher"
          title="Add a teacher"
          description="Enter their Telegram ID. They'll be asked for their name and group the next time they message the bot."
          action={addTeacherAction}
        />
      </div>

      <TeachersTable teachers={teachers ?? []} />
    </div>
  );
}
