"use client";

import { FormEvent, useState } from "react";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { btnPrimaryClass, cardClass, inputClass } from "@/components/ui/styles";

interface CreateTaskFormProps {
  onCreate: (input: {
    title: string;
    description?: string;
    dueDate?: string;
  }) => Promise<void>;
}

export function CreateTaskForm({ onCreate }: CreateTaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate,
      });
      setTitle("");
      setDescription("");
      setDueDate(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} p-5`}>
      <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-50">
        New task
      </h2>
      <p className="mt-0.5 text-sm text-neutral-500">Add a title, optional notes, and a due date.</p>

      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Title
          </label>
          <input
            id="task-title"
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="task-desc" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Description
          </label>
          <textarea
            id="task-desc"
            placeholder="Optional details…"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} resize-none`}
          />
        </div>
        <DateTimePicker
          id="task-due"
          value={dueDate}
          onChange={setDueDate}
        />
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/80 dark:text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || !title.trim()}
        className={`${btnPrimaryClass} mt-4`}
      >
        {loading ? "Adding…" : "Add task"}
      </button>
    </form>
  );
}
