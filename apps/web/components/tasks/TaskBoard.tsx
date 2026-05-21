"use client";

import type { Task, TaskStatus } from "@task-manager/shared";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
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
  const { token, isReady, user } = useAuth();
  const [filter, setFilter] = useState<TaskStatus | "all">("all");
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const tasks = useMemo(() => {
    if (filter === "all") return allTasks;
    return allTasks.filter((t) => t.status === filter);
  }, [allTasks, filter]);

  const counts = useMemo(() => {
    const c = { todo: 0, in_progress: 0, done: 0 };
    for (const t of allTasks) {
      if (t.status in c) c[t.status as keyof typeof c]++;
    }
    return c;
  }, [allTasks]);

  const loadTasks = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTasks(token);
      setAllTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [token]);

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
    setAllTasks((prev) => [created, ...prev]);
  }

  async function handleStatusChange(id: string, status: TaskStatus) {
    if (!token) return;
    const updated = await updateTask(token, id, { status });
    setAllTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleDelete(id: string) {
    if (!token) return;
    await deleteTask(token, id);
    setAllTasks((prev) => prev.filter((t) => t.id !== id));
  }

  if (!isReady || !token) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
          Your tasks
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          {user?.email ? `Signed in as ${user.email}` : "Manage your work in one place."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium">
          <StatPill label="To do" value={counts.todo} tone="neutral" />
          <StatPill label="In progress" value={counts.in_progress} tone="amber" />
          <StatPill label="Done" value={counts.done} tone="emerald" />
        </div>
      </div>

      <CreateTaskForm onCreate={handleCreate} />

      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              filter === opt.value
                ? "bg-indigo-600 text-white shadow-sm dark:bg-indigo-500"
                : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/80 dark:text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <ul className="space-y-3">
          {[1, 2, 3].map((i) => (
            <li
              key={i}
              className="h-24 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-800/80"
            />
          ))}
        </ul>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 py-16 text-center dark:border-neutral-700 dark:bg-neutral-900/30">
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            {filter === "all" ? "No tasks yet" : `No ${optLabel(filter)} tasks`}
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            {filter === "all"
              ? "Create your first task above."
              : "Try another filter or add a new task."}
          </p>
        </div>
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

function StatPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "neutral" | "amber" | "emerald";
}) {
  const tones = {
    neutral: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
    amber: "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
    emerald: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 ${tones[tone]}`}>
      {label}: {value}
    </span>
  );
}

function optLabel(filter: TaskStatus | "all"): string {
  return STATUS_OPTIONS.find((o) => o.value === filter)?.label.toLowerCase() ?? filter;
}
