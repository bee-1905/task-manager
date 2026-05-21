"use client";

import type { Task, TaskStatus } from "@task-manager/shared";
import { useState } from "react";
import { statusBadgeClass, statusLabel } from "./status";

interface TaskItemProps {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function formatDueDate(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function TaskItem({ task, onStatusChange, onDelete }: TaskItemProps) {
  const [busy, setBusy] = useState(false);

  async function handleStatusChange(status: TaskStatus) {
    setBusy(true);
    try {
      await onStatusChange(task.id, status);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this task?")) return;
    setBusy(true);
    try {
      await onDelete(task.id);
    } finally {
      setBusy(false);
    }
  }

  const due = formatDueDate(task.dueDate);

  return (
    <li className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`font-medium ${task.status === "done" ? "text-neutral-500 line-through" : ""}`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              {task.description}
            </p>
          )}
          {due && (
            <p className="mt-2 text-xs text-neutral-500">Due {due}</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(task.status)}`}
        >
          {statusLabel(task.status)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select
          value={task.status}
          disabled={busy}
          onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
          className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          aria-label="Change status"
        >
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <button
          type="button"
          disabled={busy}
          onClick={handleDelete}
          className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50 dark:text-red-400"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
