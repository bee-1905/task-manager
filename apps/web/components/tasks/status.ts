import type { TaskStatus } from "@task-manager/shared";

export const STATUS_OPTIONS: { value: TaskStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
];

export function statusLabel(status: TaskStatus): string {
  const found = STATUS_OPTIONS.find((o) => o.value === status);
  return found?.label ?? status;
}

export function statusBadgeClass(status: TaskStatus): string {
  switch (status) {
    case "todo":
      return "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300";
    case "in_progress":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
    case "done":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
  }
}
