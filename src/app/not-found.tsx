import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 pt-24 text-center">
      <p className="font-display text-7xl font-bold text-accent">404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold">This page isn&apos;t on the release schedule</h1>
      <p className="mt-3 text-muted">The game may have been renamed or removed from the database.</p>
      <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-ink">
        See upcoming games
      </Link>
    </div>
  );
}
