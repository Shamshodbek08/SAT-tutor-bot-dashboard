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
import { approveJoinAction, rejectJoinAction } from "./actions";

type PendingRequest = {
  telegram_id: number;
  full_name: string;
  pending_group: string | null;
  join_code_attempt: string | null;
};

export function PendingTable({ requests }: { requests: PendingRequest[] }) {
  if (requests.length === 0) {
    return <p className="text-muted-foreground">No pending requests.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Requested Group</TableHead>
          <TableHead>Code Entered</TableHead>
          <TableHead>Telegram ID</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((r) => (
          <TableRow key={r.telegram_id}>
            <TableCell>{r.full_name}</TableCell>
            <TableCell>{r.pending_group}</TableCell>
            <TableCell>{r.join_code_attempt || "(none)"}</TableCell>
            <TableCell>{r.telegram_id}</TableCell>
            <TableCell className="flex justify-end gap-2">
              <ConfirmActionButton
                label="Approve"
                confirmText={`Approve ${r.full_name} for ${r.pending_group}?`}
                action={() => approveJoinAction(r.telegram_id)}
              />
              <ConfirmActionButton
                label="Reject"
                variant="destructive"
                confirmText={`Reject ${r.full_name}'s request for ${r.pending_group}?`}
                action={() => rejectJoinAction(r.telegram_id)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
