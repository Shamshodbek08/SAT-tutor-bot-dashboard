import { getCallerRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function getCounts(groupName: string | null) {
  const admin = createAdminClient();

  const studentsQuery = admin
    .from("students")
    .select("*", { count: "exact", head: true })
    .eq("registration_status", "approved");
  const pendingQuery = admin
    .from("students")
    .select("*", { count: "exact", head: true })
    .eq("registration_status", "pending");
  const groupsQuery = admin.from("groups").select("*", { count: "exact", head: true });
  const teachersQuery = admin.from("teachers").select("*", { count: "exact", head: true });

  if (groupName) {
    studentsQuery.eq("group_name", groupName);
    pendingQuery.eq("pending_group", groupName);
  }

  const [students, pending, groups, teachers] = await Promise.all([
    studentsQuery,
    pendingQuery,
    groupName ? Promise.resolve({ count: null }) : groupsQuery,
    groupName ? Promise.resolve({ count: null }) : teachersQuery,
  ]);

  return {
    students: students.count ?? 0,
    pending: pending.count ?? 0,
    groups: groups.count,
    teachers: teachers.count,
  };
}

export default async function DashboardHomePage() {
  const caller = await getCallerRole();
  if (!caller) return null; // layout already redirects; satisfies TS narrowing

  const counts = await getCounts(caller.groupName);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Welcome, {caller.displayName}
        </h1>
        <p className="text-muted-foreground">
          {caller.role === "teacher"
            ? `Showing data for ${caller.groupName ?? "your group"}.`
            : "Showing data across all groups."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Approved Students
            </CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{counts.students}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{counts.pending}</CardContent>
        </Card>
        {counts.groups !== null && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Groups
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{counts.groups}</CardContent>
          </Card>
        )}
        {counts.teachers !== null && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Teachers
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{counts.teachers}</CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
