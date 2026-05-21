import { format, parseISO } from "date-fns";

export const TIME_OPTIONS = [
  { label: "9:00 AM", value: "09:00" },
  { label: "12:00 PM", value: "12:00" },
  { label: "3:00 PM", value: "15:00" },
  { label: "6:00 PM", value: "18:00" },
  { label: "8:00 PM", value: "20:00" },
] as const;

export function combineDateAndTime(date: Date, time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const combined = new Date(date);
  combined.setHours(hours, minutes, 0, 0);
  return combined.toISOString();
}

export function parseDueDate(iso: string | undefined): {
  date: Date | undefined;
  time: string;
} {
  if (!iso) {
    return { date: undefined, time: "09:00" };
  }
  const d = parseISO(iso);
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const time = `${hours}:${minutes}`;
  const match = TIME_OPTIONS.find((o) => o.value === time);
  return { date: d, time: match?.value ?? "09:00" };
}

export function formatDueDateDisplay(iso: string | null): string | null {
  if (!iso) return null;
  return format(parseISO(iso), "EEE, MMM d · h:mm a");
}

export function isOverdue(iso: string | null, status: string): boolean {
  if (!iso || status === "done") return false;
  return parseISO(iso).getTime() < Date.now();
}
