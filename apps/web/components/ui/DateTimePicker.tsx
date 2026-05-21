"use client";

import { format, parseISO } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import {
  combineDateAndTime,
  parseDueDate,
  TIME_OPTIONS,
} from "@/lib/datetime";
import "react-day-picker/style.css";

interface DateTimePickerProps {
  value?: string;
  onChange: (iso: string | undefined) => void;
  id?: string;
}

export function DateTimePicker({ value, onChange, id }: DateTimePickerProps) {
  const parsed = parseDueDate(value);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(parsed.date);
  const [time, setTime] = useState(parsed.time);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = parseDueDate(value);
    setDate(p.date);
    setTime(p.time);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  function apply() {
    if (!date) {
      onChange(undefined);
    } else {
      onChange(combineDateAndTime(date, time));
    }
    setOpen(false);
  }

  function clear() {
    setDate(undefined);
    setTime("09:00");
    onChange(undefined);
    setOpen(false);
  }

  const label = (() => {
    if (!value) return "Pick due date & time";
    const { date, time } = parseDueDate(value);
    const timeLabel =
      TIME_OPTIONS.find((t) => t.value === time)?.label ?? time;
    return `${format(date ?? parseISO(value), "MMM d, yyyy")} · ${timeLabel}`;
  })();

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Due date
      </label>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-left text-sm shadow-sm transition hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-indigo-600"
      >
        <span className={value ? "text-neutral-900 dark:text-neutral-100" : "text-neutral-500"}>
          {label}
        </span>
        <CalendarIcon />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-20 mt-2 rounded-xl border border-neutral-200 bg-white p-4 shadow-lg dark:border-neutral-700 dark:bg-neutral-900 sm:right-auto sm:w-[320px]">
          <DayPicker
            mode="single"
            selected={date}
            onSelect={setDate}
            disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
            classNames={{
              root: "rdp-custom mx-auto text-sm",
              month_caption: "mb-2 text-center font-semibold text-neutral-900 dark:text-neutral-100",
              weekday: "text-neutral-500 text-xs font-medium",
              day: "rounded-md",
              day_button:
                "h-9 w-9 rounded-md text-sm hover:bg-indigo-50 dark:hover:bg-indigo-950",
              selected:
                "[&>button]:bg-indigo-600 [&>button]:text-white [&>button]:hover:bg-indigo-600",
              today: "[&>button]:font-semibold [&>button]:text-indigo-600",
              outside: "text-neutral-300 opacity-50",
              disabled: "opacity-30",
            }}
          />

          <div className="mt-3 border-t border-neutral-100 pt-3 dark:border-neutral-800">
            <label className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Time
            </label>
            <select
              value={time}
              disabled={!date}
              onChange={(e) => setTime(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950 disabled:opacity-50"
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex gap-2">
            <button type="button" onClick={apply} className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50" disabled={!date}>
              Apply
            </button>
            <button
              type="button"
              onClick={clear}
              className="rounded-lg px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0 text-indigo-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
      />
    </svg>
  );
}
