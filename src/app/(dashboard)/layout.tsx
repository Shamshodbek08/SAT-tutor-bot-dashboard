import { redirect } from "next/navigation";
import { getCallerRole } from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Coarse "logged in at all" check. Proxy already redirects unauthenticated
  // requests, but per Next.js's own guidance, layouts don't re-run on
  // client-side navigation - so this alone is not the security boundary.
  // Each page below independently re-verifies its own role requirement.
  const caller = await getCallerRole();
  if (!caller) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar
        role={caller.role}
        displayName={caller.displayName}
        groupName={caller.groupName}
      />
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
