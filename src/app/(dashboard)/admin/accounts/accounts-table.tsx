"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { removeDashboardAccountAction } from "./actions";

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  support: "Support",
  teacher: "Teacher",
};

type Account = {
  id: number;
  username: string;
  display_name: string;
  role: string;
  linked_telegram_id: number | null;
};

export function AccountsTable({
  accounts,
  currentAccountId,
}: {
  accounts: Account[];
  currentAccountId: number;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Display Name</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Linked Telegram ID</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {accounts.map((a) => (
          <TableRow key={a.id}>
            <TableCell>{a.display_name}</TableCell>
            <TableCell>{a.username}</TableCell>
            <TableCell>
              <Badge variant="outline">{ROLE_LABEL[a.role] ?? a.role}</Badge>
            </TableCell>
            <TableCell>{a.linked_telegram_id ?? "—"}</TableCell>
            <TableCell className="text-right">
              {a.id === currentAccountId ? (
                <span className="text-xs text-muted-foreground">This is you</span>
              ) : (
                <ConfirmActionButton
                  label="Remove"
                  variant="destructive"
                  confirmText={`Remove the dashboard login for ${a.display_name} (${ROLE_LABEL[a.role] ?? a.role})? This only removes their web dashboard access - it does not touch their bot record.`}
                  action={() => removeDashboardAccountAction(a.id)}
                />
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
