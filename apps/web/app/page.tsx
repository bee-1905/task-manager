import Link from "next/link";
import { btnPrimaryClass, btnSecondaryClass } from "@/components/ui/styles";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:py-24">
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-white p-8 shadow-sm dark:border-indigo-950 dark:from-indigo-950/40 dark:via-neutral-950 dark:to-neutral-950 sm:p-12">
        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          Task Manager
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-5xl">
          Organize your work, one task at a time
        </h1>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
          Pick due dates from a calendar, track progress from to-do to done, and
          keep everything synced to your account.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register" className={btnPrimaryClass}>
            Get started
          </Link>
          <Link href="/login" className={btnSecondaryClass}>
            Log in
          </Link>
          <Link
            href="/tasks"
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            Go to tasks →
          </Link>
        </div>
      </div>
    </main>
  );
}
