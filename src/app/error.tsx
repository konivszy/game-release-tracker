"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 pt-24 text-center">
      <h1 className="font-display text-2xl font-semibold">The game database didn&apos;t answer</h1>
      <p className="mt-3 text-muted">This is usually temporary. Try again in a moment.</p>
      <button type="button" onClick={reset} className="mt-8 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-ink">
        Try again
      </button>
    </div>
  );
}
