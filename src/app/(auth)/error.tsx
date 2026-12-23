"use client";

export default function AuthError({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#07070b] px-4 text-center">
      <h1 className="text-xl font-semibold text-white">Account page unavailable</h1>
      <p className="text-sm text-zinc-400">
        You can continue as a guest while this account view is unavailable.
      </p>
      <button
        type="button"
        onClick={reset}
        className="min-h-11 rounded-xl border border-zinc-700 px-5 text-sm text-zinc-200"
      >
        Try again
      </button>
    </main>
  );
}
