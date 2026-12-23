import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UpcomingView } from "@/components/upcoming-view";
import { findPlatform, PLATFORM_FAMILIES } from "@/lib/platforms";

export function generateStaticParams() {
  return PLATFORM_FAMILIES.map((p) => ({ platform: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/platforms/[platform]">): Promise<Metadata> {
  const platform = findPlatform((await params).platform);
  if (!platform) return {};
  return {
    title: `Upcoming ${platform.name} games: release dates and countdowns`,
    description: `Every anticipated ${platform.name} game coming in the next twelve months, in release order, with trailers, screenshots and a live countdown.`,
    alternates: { canonical: `/platforms/${platform.slug}` },
  };
}

// The platform is a fixed set, so navigations may wait for the page instead of streaming an instant shell.
export const instant = false;

export default async function PlatformPage({ params }: PageProps<"/platforms/[platform]">) {
  // All four platforms are prerendered, so awaiting params here keeps the page fully static.
  const platform = findPlatform((await params).platform);
  if (!platform) notFound();
  return (
    <UpcomingView
      platform={platform.slug}
      path={`/platforms/${platform.slug}`}
      title={`Upcoming ${platform.name} games`}
      intro={`The most anticipated ${platform.name} releases of the next twelve months, in release order, with a live countdown to each launch.`}
    />
  );
}
