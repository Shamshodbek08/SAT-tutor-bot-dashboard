"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { DashboardRole } from "@/lib/auth";
import { logoutAction } from "@/app/login/actions";

type NavItem = {
  href: string;
  label: string;
  allowed: DashboardRole[];
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard Home", allowed: ["super_admin", "support", "teacher"] },
  { href: "/people/teachers", label: "Teachers", allowed: ["super_admin", "support"] },
  { href: "/people/support", label: "Support", allowed: ["super_admin"] },
  { href: "/people/groups", label: "Groups", allowed: ["super_admin", "support"] },
  { href: "/people/students", label: "Students", allowed: ["super_admin", "support", "teacher"] },
  { href: "/people/pending", label: "Pending Requests", allowed: ["super_admin", "support", "teacher"] },
  { href: "/admin/accounts", label: "Dashboard Accounts", allowed: ["super_admin"] },
];

export function DashboardSidebar({
  role,
  displayName,
  groupName,
}: {
  role: DashboardRole;
  displayName: string;
  groupName: string | null;
}) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((item) => item.allowed.includes(role));

  const roleLabel =
    role === "super_admin" ? "Super Admin" : role === "support" ? "Support" : "Teacher";

  return (
    <aside className="flex h-screen w-64 flex-col border-r bg-muted/30">
      <div className="border-b p-4">
        <p className="text-sm font-semibold">SAT Tutor Bot</p>
        <p className="text-xs text-muted-foreground">Dashboard</p>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/80 hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4 text-sm">
        <p className="font-medium">{displayName}</p>
        <p className="text-xs text-muted-foreground">
          {roleLabel}
          {groupName ? ` — ${groupName}` : ""}
        </p>
        <form action={logoutAction} className="mt-3">
          <Button type="submit" variant="outline" size="sm" className="w-full">
            Sign out
          </Button>
        </form>
      </div>
    </aside>
  );
}
