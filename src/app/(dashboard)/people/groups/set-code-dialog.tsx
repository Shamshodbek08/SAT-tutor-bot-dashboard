"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { setJoinCodeAction } from "./actions";

export function SetCodeDialog({ groupName, currentCode }: { groupName: string; currentCode: string | null }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(currentCode ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Re-sync the field from the latest data each time the dialog opens, since
  // currentCode can change between opens (e.g. after a previous save).
  function handleOpenChange(next: boolean) {
    if (next) {
      setCode(currentCode ?? "");
      setError(null);
    }
    setOpen(next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await setJoinCodeAction({}, formData);
      if (result.error) {
        setError(result.error);
      } else if (result.success) {
        toast.success(result.success);
        setOpen(false);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button size="sm" variant="outline" />}>
        {currentCode ? "Change Code" : "Set Code"}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join code for {groupName}</DialogTitle>
          <DialogDescription>
            Students use this code with /join to enroll themselves in this group.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input type="hidden" name="group_name" value={groupName} />
          <div className="flex flex-col gap-2">
            <Label htmlFor="code">Code</Label>
            <Input
              id="code"
              name="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
