"use client";

export default function AppError({
  reset,
}: {
  error?: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold text-white">Learning page unavailable</h1>
      <p className="max-w-md text-sm text-zinc-400">
        Guest progress is unaffected. Retry to reopen this curriculum or practice view.
      </p>
      <button
        type="button"
        onClick={reset}
        className="min-h-11 rounded-xl border border-zinc-700 px-5 text-sm text-zinc-200"
      >
        Retry
      </button>
    </main>
  );
}
