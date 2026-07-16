import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AddByTelegramIdDialog } from "@/components/add-by-telegram-id-dialog";
import { SupportTable } from "./support-table";
import { addSupportAction } from "./actions";

export default async function SupportPage() {
  // Super Admin only - mirrors bot.py's /addsupport, /removesupport, /supportlist.
  await requireRole(["super_admin"]);

  const admin = createAdminClient();
  const { data: members } = await admin
    .from("support")
    .select("telegram_id, full_name, added_by, added_at")
    .order("added_at");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Support</h1>
          <p className="text-muted-foreground">
            Support members operate across every group, except managing other Support members.
          </p>
        </div>
        <AddByTelegramIdDialog
          triggerLabel="Add Support"
          title="Add a Support member"
          description="Enter their Telegram ID. They'll be asked for their name the next time they message the bot."
          action={addSupportAction}
        />
      </div>

      <SupportTable members={members ?? []} />
    </div>
  );
}
