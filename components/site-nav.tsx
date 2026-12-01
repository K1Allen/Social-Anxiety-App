
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions/auth";

export default function SiteNav() {
  const pathname = usePathname();

  if (
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  ) {
    return null;
  }

  return (
    <nav className="border-b border-zinc-800 bg-zinc-950/95">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 lg:px-10">
        <Link
          href="/dashboard"
          className="text-sm font-semibold uppercase tracking-[0.3em] text-[#a29cff]"
        >
          Social Anxiety App
        </Link>

        <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-300">
          <Link href="/dashboard" className="transition-colors hover:text-[#a29cff]">
            Dashboard
          </Link>

          <Link href="/relationships" className="transition-colors hover:text-[#a29cff]">
            Relationships
          </Link>

          <Link href="/exercises" className="transition-colors hover:text-[#a29cff]">
            Exercises
          </Link>

          <Link href="/conflicts" className="transition-colors hover:text-[#a29cff]">
            Conflict Resolution
          </Link>

          <Link href="/mood" className="transition-colors hover:text-[#a29cff]">
            Mood Check-in
          </Link>

          <Link href="/goals" className="transition-colors hover:text-[#a29cff]">
            Weekly Goals
          </Link>

          <Link
            href="/questionnaire?view=review"
            className="transition-colors hover:text-[#a29cff]"
          >
            Questionnaire
          </Link>

          <Link href="/profile" className="transition-colors hover:text-[#a29cff]">
            Profile
          </Link>

          <Link href="/settings" className="transition-colors hover:text-[#a29cff]">
            Settings
          </Link>

          <form action={signOut}>
            <button
              type="submit"
              className="border border-zinc-700 px-4 py-2 text-zinc-100 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
            >
              Sign Out
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
