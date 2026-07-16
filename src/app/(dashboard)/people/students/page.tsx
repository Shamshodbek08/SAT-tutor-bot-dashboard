import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { StudentsFilters } from "./students-filters";
import { StudentsTable } from "./students-table";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string }>;
}) {
  const caller = await requireRole(["super_admin", "support", "teacher"]);
  const params = await searchParams;

  // The bot's own /allusers is Super Admin/Support only - a Teacher only ever
  // gets the approved-only /students equivalent. Enforce this SERVER-SIDE
  // regardless of what the URL says, so a Teacher can't force "all statuses"
  // by editing the query string themselves.
  const isTeacher = caller.role === "teacher";
  const showEverything = !isTeacher && params.status === "all";

  const admin = createAdminClient();
  let query = admin
    .from("students")
    .select("telegram_id, full_name, group_name, registration_status, is_blocked");

  if (isTeacher) {
    query = query.eq("group_name", caller.groupName).eq("registration_status", "approved");
  } else if (!showEverything) {
    query = query.eq("registration_status", "approved");
  }

  if (params.search) {
    query = query.ilike("full_name", `%${params.search}%`);
  }

  const { data: students } = await query.order("full_name");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Students</h1>
        <p className="text-muted-foreground">
          {isTeacher
            ? `Approved students in ${caller.groupName ?? "your group"}.`
            : "Students across all groups."}
        </p>
      </div>

      <StudentsFilters showStatusToggle={!isTeacher} />
      <StudentsTable students={students ?? []} />
    </div>
  );
}
