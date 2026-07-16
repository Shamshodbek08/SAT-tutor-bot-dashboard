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
import { removeTeacherAction } from "./actions";

type Teacher = {
  telegram_id: number;
  full_name: string | null;
  group_name: string | null;
  added_by: number;
  added_at: string;
};

export function TeachersTable({ teachers }: { teachers: Teacher[] }) {
  if (teachers.length === 0) {
    return <p className="text-muted-foreground">No teachers added yet.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Group</TableHead>
          <TableHead>Telegram ID</TableHead>
          <TableHead>Added By</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {teachers.map((t) => (
          <TableRow key={t.telegram_id}>
            <TableCell>{t.full_name ?? <span className="text-muted-foreground">(pending setup)</span>}</TableCell>
            <TableCell>{t.group_name ?? "—"}</TableCell>
            <TableCell>{t.telegram_id}</TableCell>
            <TableCell>{t.added_by}</TableCell>
            <TableCell className="text-right">
              <ConfirmActionButton
                label="Remove"
                variant="destructive"
                confirmText={`Remove ${t.full_name ?? t.telegram_id} as a teacher?`}
                action={() => removeTeacherAction(t.telegram_id)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
