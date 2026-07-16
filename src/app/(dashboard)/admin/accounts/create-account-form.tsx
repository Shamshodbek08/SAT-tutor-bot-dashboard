"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createDashboardAccountAction } from "./actions";

type Person = { telegram_id: number; full_name: string | null };

export function CreateAccountForm({
  availableTeachers,
  availableSupport,
  superAdminCount,
}: {
  availableTeachers: Person[];
  availableSupport: Person[];
  superAdminCount: number;
}) {
  const [state, formAction, pending] = useActionState(createDashboardAccountAction, {});
  const [role, setRole] = useState<"super_admin" | "support" | "teacher">("teacher");

  const linkOptions = role === "teacher" ? availableTeachers : role === "support" ? availableSupport : [];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (role === "super_admin") {
      const confirmed = window.confirm(
        `This creates a FULL Super Admin account with complete, unrestricted access to everything ` +
          `(there ${superAdminCount === 1 ? "is currently 1 other" : `are currently ${superAdminCount} other`} Super Admin account${superAdminCount === 1 ? "" : "s"}). Are you sure?`
      );
      if (!confirmed) e.preventDefault();
    }
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="display_name">Display name</Label>
        <Input id="display_name" name="display_name" required />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" autoComplete="off" required />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="role">Role</Label>
        <Select name="role" value={role} onValueChange={(v) => setRole(v as typeof role)}>
          <SelectTrigger id="role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="teacher">Teacher</SelectItem>
            <SelectItem value="support">Support</SelectItem>
            <SelectItem value="super_admin">Super Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {role === "super_admin" && (
        <p className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          ⚠️ Super Admin has complete, unrestricted control over everything, including creating and
          removing other accounts. There {superAdminCount === 1 ? "is currently 1" : `are currently ${superAdminCount}`}{" "}
          Super Admin account{superAdminCount === 1 ? "" : "s"} already.
        </p>
      )}

      {(role === "teacher" || role === "support") && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="linked_telegram_id">
            Which {role === "teacher" ? "teacher" : "Support member"}?
          </Label>
          <Select name="linked_telegram_id">
            <SelectTrigger id="linked_telegram_id">
              <SelectValue placeholder="Select a person" />
            </SelectTrigger>
            <SelectContent>
              {linkOptions.length === 0 && (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  No unlinked {role === "teacher" ? "teachers" : "Support members"} found.
                </div>
              )}
              {linkOptions.map((p) => (
                <SelectItem key={p.telegram_id} value={String(p.telegram_id)}>
                  {p.full_name ?? `(pending setup) — ${p.telegram_id}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            They must already exist in the bot (added via People &rarr; {role === "teacher" ? "Teachers" : "Support"}).
          </p>
        </div>
      )}

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p className="text-sm text-primary">{state.success}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Creating..." : "Create dashboard account"}
      </Button>
    </form>
  );
}
