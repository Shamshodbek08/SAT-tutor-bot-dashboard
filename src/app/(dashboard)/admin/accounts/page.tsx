import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { CreateAccountForm } from "./create-account-form";
import { AccountsTable } from "./accounts-table";

export default async function DashboardAccountsPage() {
  // Only the Super Admin can create dashboard logins - distinct from adding a
  // Teacher/Support member to the bot itself (People -> Teachers/Support).
  const caller = await requireRole(["super_admin"]);

  const admin = createAdminClient();

  const [{ data: accounts }, { data: teachers }, { data: support }] = await Promise.all([
    admin
      .from("dashboard_accounts")
      .select("id, username, display_name, role, linked_telegram_id, created_at")
      .order("created_at"),
    admin.from("teachers").select("telegram_id, full_name"),
    admin.from("support").select("telegram_id, full_name"),
  ]);

  const linkedTeacherIds = new Set(
    (accounts ?? []).filter((a) => a.role === "teacher").map((a) => a.linked_telegram_id)
  );
  const linkedSupportIds = new Set(
    (accounts ?? []).filter((a) => a.role === "support").map((a) => a.linked_telegram_id)
  );

  const availableTeachers = (teachers ?? []).filter((t) => !linkedTeacherIds.has(t.telegram_id));
  const availableSupport = (support ?? []).filter((s) => !linkedSupportIds.has(s.telegram_id));
  const superAdminCount = (accounts ?? []).filter((a) => a.role === "super_admin").length;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard Accounts</h1>
        <p className="text-muted-foreground">
          Create logins for this web dashboard. Super Admin only.
        </p>
      </div>

      <CreateAccountForm
        availableTeachers={availableTeachers}
        availableSupport={availableSupport}
        superAdminCount={superAdminCount}
      />

      <div>
        <h2 className="mb-3 text-lg font-medium">Existing accounts</h2>
        <AccountsTable accounts={accounts ?? []} currentAccountId={caller.accountId} />
      </div>
    </div>
  );
}
