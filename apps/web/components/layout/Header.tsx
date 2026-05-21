"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

export function Header() {
  const { user, isReady, logout } = useAuth();

  return (
    <header className="border-b border-neutral-200 bg-white/80 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/80">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link
          href="/"
          className="font-semibold tracking-tight text-neutral-900 dark:text-neutral-100"
        >
          Task Manager
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {isReady && user ? (
            <>
              <Link
                href="/tasks"
                className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              >
                Tasks
              </Link>
              <span className="hidden text-neutral-500 sm:inline">{user.email}</span>
              <button
                type="button"
                onClick={logout}
                className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              >
                Log out
              </button>
            </>
          ) : isReady ? (
            <>
              <Link
                href="/login"
                className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-neutral-900 px-3 py-1.5 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
              >
                Sign up
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
