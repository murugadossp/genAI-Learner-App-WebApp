// Server component: reads the curriculum data here, so only the three
// featured card props reach the client bundle of the landing page.
import Landing from "./Landing";
import { chapterPathCards, featuredChapterHrefs } from "./data";
import { publishedChapters } from "./publishedChapters";

export default function LandingPage() {
  const featured = chapterPathCards(publishedChapters).filter(
    (c) => c.href !== undefined && featuredChapterHrefs.includes(c.href),
  );
  return <Landing featured={featured} />;
}
