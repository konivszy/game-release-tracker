import { UpcomingView } from "@/components/upcoming-view";

export default function HomePage() {
  return (
    <UpcomingView
      path="/"
      title="Upcoming game releases"
      intro="The most anticipated games of the next twelve months on PC, PlayStation, Xbox and Nintendo Switch, in release order, with a live countdown to each launch."
    />
  );
}
