"use client";

import type { Task, TaskStatus } from "@task-manager/shared";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from "@/lib/tasks-api";
import { CreateTaskForm } from "./CreateTaskForm";
import { STATUS_OPTIONS } from "./status";
import { TaskItem } from "./TaskItem";

export function TaskBoard() {
  const router = useRouter();
  const { token, isReady } = useAuth();
  const [filter, setFilter] = useState<TaskStatus | "all">("all");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTasks(
        token,
        filter === "all" ? undefined : filter,
      );
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [token, filter]);

  useEffect(() => {
    if (!isReady) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    loadTasks();
  }, [isReady, token, router, loadTasks]);

  async function handleCreate(input: {
    title: string;
    description?: string;
    dueDate?: string;
  }) {
    if (!token) return;
    const created = await createTask(token, input);
    setTasks((prev) =>
      filter === "all" || filter === created.status
        ? [created, ...prev]
        : prev,
    );
  }

  async function handleStatusChange(id: string, status: TaskStatus) {
    if (!token) return;
    const updated = await updateTask(token, id, { status });
    setTasks((prev) => {
      if (filter !== "all" && updated.status !== filter) {
        return prev.filter((t) => t.id !== id);
      }
      return prev.map((t) => (t.id === id ? updated : t));
    });
  }

  async function handleDelete(id: string) {
    if (!token) return;
    await deleteTask(token, id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  if (!isReady || !token) {
    return (
      <p className="py-12 text-center text-sm text-neutral-500">Loading…</p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Your tasks</h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Create, update, and filter tasks tied to your account.
        </p>
      </div>

      <CreateTaskForm onCreate={handleCreate} />

      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              filter === opt.value
                ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-neutral-500">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 py-12 text-center text-sm text-neutral-500 dark:border-neutral-700">
          {filter === "all"
            ? "No tasks yet. Add one above."
            : `No ${optLabel(filter)} tasks.`}
        </p>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function optLabel(filter: TaskStatus | "all"): string {
  return STATUS_OPTIONS.find((o) => o.value === filter)?.label.toLowerCase() ?? filter;
}
