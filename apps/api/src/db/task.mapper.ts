import type { Task, TaskStatus } from "@task-manager/shared";

export interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  status: string;
  dueDate: Date | string | null;
  userId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as TaskStatus,
    dueDate: row.dueDate ? toIso(row.dueDate) : null,
    userId: row.userId,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}
