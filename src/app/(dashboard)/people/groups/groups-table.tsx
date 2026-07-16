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
import { SetCodeDialog } from "./set-code-dialog";
import { removeGroupAction } from "./actions";

type Group = {
  group_name: string;
  join_code: string | null;
  created_at: string;
};

export function GroupsTable({ groups }: { groups: Group[] }) {
  if (groups.length === 0) {
    return <p className="text-muted-foreground">No groups found.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Group</TableHead>
          <TableHead>Join Code</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((g) => (
          <TableRow key={g.group_name}>
            <TableCell>{g.group_name}</TableCell>
            <TableCell>{g.join_code ?? <span className="text-muted-foreground">(not set)</span>}</TableCell>
            <TableCell className="flex justify-end gap-2">
              <SetCodeDialog groupName={g.group_name} currentCode={g.join_code} />
              <ConfirmActionButton
                label="Remove"
                variant="destructive"
                confirmText={`Remove group '${g.group_name}'? Students already in it keep their data, but it will disappear from registration dropdowns.`}
                action={() => removeGroupAction(g.group_name)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
