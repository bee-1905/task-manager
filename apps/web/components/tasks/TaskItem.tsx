"use client";

import type { Task, TaskStatus } from "@task-manager/shared";
import { useState } from "react";
import { formatDueDateDisplay, isOverdue } from "@/lib/datetime";
import { statusBadgeClass, statusLabel } from "./status";

interface TaskItemProps {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const STATUS_BORDER: Record<TaskStatus, string> = {
  todo: "border-l-neutral-300 dark:border-l-neutral-600",
  in_progress: "border-l-amber-400",
  done: "border-l-emerald-500",
};

export function TaskItem({ task, onStatusChange, onDelete }: TaskItemProps) {
  const [busy, setBusy] = useState(false);
  const due = formatDueDateDisplay(task.dueDate);
  const overdue = isOverdue(task.dueDate, task.status);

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

  return (
    <li
      className={`rounded-xl border border-neutral-200/80 border-l-4 bg-white p-4 shadow-sm transition dark:border-neutral-800 dark:bg-neutral-950 ${STATUS_BORDER[task.status]}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`font-medium text-neutral-900 dark:text-neutral-100 ${
              task.status === "done" ? "text-neutral-500 line-through dark:text-neutral-500" : ""
            }`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {task.description}
            </p>
          )}
          {due && (
            <p
              className={`mt-2 inline-flex items-center gap-1 text-xs font-medium ${
                overdue
                  ? "text-red-600 dark:text-red-400"
                  : "text-neutral-500 dark:text-neutral-400"
              }`}
            >
              <ClockIcon />
              {overdue ? "Overdue · " : ""}
              {due}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusBadgeClass(task.status)}`}
        >
          {statusLabel(task.status)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
        <select
          value={task.status}
          disabled={busy}
          onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
          className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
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
          className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/50"
        >
          Delete
        </button>
      </div>
    </li>
  );
}

function ClockIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
