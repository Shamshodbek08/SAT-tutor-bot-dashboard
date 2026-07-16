"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { removeSupportAction } from "./actions";

type SupportMember = {
  telegram_id: number;
  full_name: string | null;
  added_by: number;
  added_at: string;
};

export function SupportTable({ members }: { members: SupportMember[] }) {
  if (members.length === 0) {
    return <p className="text-muted-foreground">No Support members added yet.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Telegram ID</TableHead>
          <TableHead>Added By</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((s) => (
          <TableRow key={s.telegram_id}>
            <TableCell>{s.full_name ?? <span className="text-muted-foreground">(pending setup)</span>}</TableCell>
            <TableCell>{s.telegram_id}</TableCell>
            <TableCell>{s.added_by}</TableCell>
            <TableCell className="text-right">
              <ConfirmActionButton
                label="Remove"
                variant="destructive"
                confirmText={`Remove ${s.full_name ?? s.telegram_id} from Support?`}
                action={() => removeSupportAction(s.telegram_id)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
