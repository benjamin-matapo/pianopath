"use client";

import { Download, LogIn, LogOut, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useUser } from "@/hooks/useUser";
import { useProgressStore } from "@/store/progress-store";

export default function ProfilePage() {
  const { user, signOut } = useUser();
  const [status, setStatus] = useState<string | null>(null);
  const practiceMinutes = useProgressStore((state) => state.practiceMinutes);
  const clearLocalProgress = useProgressStore((state) => state.clearLocalProgress);
  const completedLessons = useProgressStore((state) =>
    Object.values(state.lessonProgress).filter((status) => status === "completed").length,
  );
  const lessonProgress = useProgressStore((state) => state.lessonProgress);
  const taskChecklists = useProgressStore((state) => state.taskChecklists);
  const notes = useProgressStore((state) => state.notes);
  const xpPoints = useProgressStore((state) => state.xpPoints);

  function exportProgress() {
    const payload = JSON.stringify(
      { lessonProgress, taskChecklists, notes, practiceMinutes, xpPoints },
      null,
      2,
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pianopath-progress.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus("Progress exported.");
  }

  function clearProgress() {
    if (!window.confirm("Clear all progress saved on this device?")) return;
    clearLocalProgress();
    setStatus("Local progress cleared.");
  }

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
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={exportProgress}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 text-sm text-zinc-300"
              >
                <Download className="h-4 w-4" />
                Export progress
              </button>
              <button
                type="button"
                onClick={clearProgress}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 text-sm text-red-300"
              >
                <Trash2 className="h-4 w-4" />
                Clear local progress
              </button>
            </div>
          </>
        )}
        {status && <p role="status" className="mt-4 text-sm text-emerald-400">{status}</p>}
      </div>
    </main>
  );
}
