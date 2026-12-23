"use client";

export default function ErrorBoundary({
  reset,
}: {
  error?: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#07070b] px-4 text-center text-zinc-100">
      <h1 className="text-2xl font-semibold">We could not load this page</h1>
      <p className="max-w-md text-sm text-zinc-400">
        Your local progress is still saved on this device. Try reloading the page.
      </p>
      <button
        type="button"
        onClick={reset}
        className="min-h-11 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-zinc-950"
      >
        Try again
      </button>
    </main>
  );
}
