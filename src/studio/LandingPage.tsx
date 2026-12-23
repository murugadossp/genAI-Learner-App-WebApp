// Server component: reads the curriculum data here, so only the track
// summaries and totals reach the client bundle.
import Landing, { type LandingStats } from "./Landing";
import { publishedChapters } from "./publishedChapters";
import { guidedTracks } from "./tracks";

export default function LandingPage() {
  const stats: LandingStats = {
    totalTopics: publishedChapters.length,
    totalLessons: publishedChapters.reduce(
      (sum, ch) => sum + ch.lessonCount,
      0,
    ),
    tracks: guidedTracks.map((track) => ({
      id: track.id,
      audience: track.audience,
      title: track.title,
      description: track.description,
      chapterCount: track.chapters.length,
      lessonCount: track.totalLessons,
      firstChapter: {
        label: track.chapters[0].shortLabel,
        href: track.chapters[0].href,
      },
    })),
  };

  return <Landing stats={stats} />;
}
