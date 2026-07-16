"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type ActionResult = { error?: string; success?: string };

export function ConfirmActionButton({
  label,
  confirmText,
  action,
  variant = "outline",
}: {
  label: string;
  confirmText: string;
  action: () => Promise<ActionResult>;
  variant?: "outline" | "destructive" | "default";
}) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm(confirmText)) return;
    startTransition(async () => {
      const result = await action();
      if (result?.error) toast.error(result.error);
      else if (result?.success) toast.success(result.success);
    });
  }

  return (
    <Button size="sm" variant={variant} disabled={pending} onClick={handleClick}>
      {pending ? "Working..." : label}
    </Button>
  );
}
