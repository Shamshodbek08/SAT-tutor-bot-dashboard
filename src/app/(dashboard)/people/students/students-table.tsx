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
import { blockStudentAction, unblockStudentAction, unenrollStudentAction } from "./actions";

type Student = {
  telegram_id: number;
  full_name: string;
  group_name: string | null;
  registration_status: string;
  is_blocked: boolean;
};

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  approved: "default",
  pending: "secondary",
  unregistered: "outline",
  rejected: "destructive",
};

export function StudentsTable({ students }: { students: Student[] }) {
  if (students.length === 0) {
    return <p className="text-muted-foreground">No students found.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Group</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Blocked</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((s) => (
          <TableRow key={s.telegram_id}>
            <TableCell>{s.full_name}</TableCell>
            <TableCell>{s.group_name ?? "Not enrolled"}</TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[s.registration_status] ?? "outline"}>
                {s.registration_status}
              </Badge>
            </TableCell>
            <TableCell>{s.is_blocked ? <Badge variant="destructive">Blocked</Badge> : "—"}</TableCell>
            <TableCell className="flex flex-wrap justify-end gap-2">
              {s.is_blocked ? (
                <ConfirmActionButton
                  label="Unblock"
                  confirmText={`Unblock ${s.full_name}?`}
                  action={() => unblockStudentAction(s.telegram_id)}
                />
              ) : (
                <ConfirmActionButton
                  label="Block"
                  variant="destructive"
                  confirmText={`Block ${s.full_name}? They won't be able to use the bot at all until unblocked.`}
                  action={() => blockStudentAction(s.telegram_id)}
                />
              )}
              {s.group_name && (
                <ConfirmActionButton
                  label="Unenroll"
                  variant="outline"
                  confirmText={`Unenroll ${s.full_name} from ${s.group_name}? Their attempt history is kept.`}
                  action={() => unenrollStudentAction(s.telegram_id)}
                />
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
