"use client";

import { LogIn, LogOut } from "lucide-react";
import Link from "next/link";

import { useUser } from "@/hooks/useUser";
import { useProgressStore } from "@/store/progress-store";

export default function ProfilePage() {
  const { user, signOut } = useUser();
  const practiceMinutes = useProgressStore((state) => state.practiceMinutes);
  const completedLessons = useProgressStore((state) =>
    Object.values(state.lessonProgress).filter((status) => status === "completed").length,
  );

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col p-4 sm:p-8">
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Profile</h1>
      <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
        {user ? (
          <>
            <p className="text-lg font-semibold text-white">
              {user.displayName || user.email || "PianoPath member"}
            </p>
            {user.email && <p className="mt-1 text-sm text-zinc-400">{user.email}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/[0.04] p-4">
                <p className="text-xl font-bold text-amber-400">{completedLessons}</p>
                <p className="text-xs text-zinc-500">Lessons completed</p>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-4">
                <p className="text-xl font-bold text-indigo-400">{practiceMinutes}</p>
                <p className="text-xs text-zinc-500">Practice minutes</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold text-white">Playing as Guest</p>
            <p className="mt-2 text-sm text-zinc-400">
              Progress is saved on this device. Sign in to sync it with your account.
            </p>
            <Link
              href="/login"
              className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-semibold text-zinc-950"
            >
              <LogIn className="h-4 w-4" />
              Sign in to sync
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
