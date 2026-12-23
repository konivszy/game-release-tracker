import { isDemoData } from "@/lib/games";

/** Makes it obvious when the site runs on made-up data (no RAWG_API_KEY). */
export async function DemoNotice() {
  if (!(await isDemoData())) return null;
  return (
    <p className="border-b border-b border-ink bg-ink px-4 py-2 text-center text-sm text-bg">
      Demo mode: the games below are made up. Add a free RAWG API key to show real upcoming releases.
    </p>
  );
}
