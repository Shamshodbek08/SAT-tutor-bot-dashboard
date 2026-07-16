"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StudentsFilters({ showStatusToggle }: { showStatusToggle: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  const status = searchParams.get("status") === "all" ? "all" : "approved";

  function updateParams(next: { status?: string; search?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    if (next.status !== undefined) params.set("status", next.status);
    if (next.search !== undefined) {
      if (next.search) params.set("search", next.search);
      else params.delete("search");
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateParams({ search });
        }}
        className="flex gap-2"
      >
        <Input
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {showStatusToggle && (
        <div className="flex overflow-hidden rounded-md border">
          <button
            type="button"
            onClick={() => updateParams({ status: "approved" })}
            className={cn(
              "px-3 py-1.5 text-sm",
              status === "approved" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
          >
            Approved only
          </button>
          <button
            type="button"
            onClick={() => updateParams({ status: "all" })}
            className={cn(
              "px-3 py-1.5 text-sm",
              status === "all" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
          >
            Everyone, any status
          </button>
        </div>
      )}
    </div>
  );
}
