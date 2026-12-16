"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Shell from "./Shell";
import { Card } from "./Cards";
import {
  OverallProgressBar,
  ResumeCard,
  SavedLessonsSection,
  WorkspaceNote,
} from "./ResumeCard";
import GuidedTracks from "./GuidedTracks";
import { normalizeChapterHref, useLearningProgress } from "./progress";
import {
  chapterPathCards,
  filterOptions,
  lessonUrl,
  matchesFilter,
  topicPaths,
} from "./data";
import { publishedChapters } from "./publishedChapters";

const paths = [...chapterPathCards(publishedChapters), ...topicPaths];
const groups = filterOptions(paths);
const IN_PROGRESS_FILTER = "In progress";

export default function Studio() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const group = new URLSearchParams(window.location.search).get("group");
    if (group && (group === "All" || groups.includes(group))) {
      setFilter(group);
    }
  }, []);
  const progress = useLearningProgress();
  const exploredChapters = new Set(
    Object.values(progress.visited).map((item) =>
      normalizeChapterHref(item.chapterHref),
    ),
  );
  const hasExplored = exploredChapters.size > 0;
  const activeFilter =
    filter === IN_PROGRESS_FILTER && !hasExplored ? "All" : filter;
  const visibleFilters = hasExplored
    ? ["All", IN_PROGRESS_FILTER, ...groups]
    : ["All", ...groups];

  const filtered = paths.filter((c) => {
    const matchesSelectedFilter =
      activeFilter === IN_PROGRESS_FILTER
        ? Boolean(c.href && exploredChapters.has(normalizeChapterHref(c.href)))
        : matchesFilter(c, activeFilter);
    return (
      matchesSelectedFilter &&
      Object.values(c).join(" ").toLowerCase().includes(query.toLowerCase())
    );
  });
  return (
    <Shell>
      <div className="container">
        <div className="workspace">
          <aside className="sidebar" aria-label="Studio navigation">
            <Link className="active" href="/studio">
              <span aria-hidden="true">◫</span> &nbsp; My learning
            </Link>
            <Link href="#catalog">
              <span aria-hidden="true">▦</span> &nbsp; Explore paths
            </Link>
            <Link href={lessonUrl}>
              <span aria-hidden="true">⌁</span> &nbsp; Try a lab
            </Link>
            <WorkspaceNote />
          </aside>
          <div>
            <div className="page-heading">
              <div className="eyebrow">Your learning studio</div>
              <h1>Keep your curiosity going.</h1>
              <p className="muted">
                Pick up an idea, or find a new one to explore.
              </p>
            </div>
            <ResumeCard defaultHref={lessonUrl} />
            <OverallProgressBar />
            <SavedLessonsSection />
            <GuidedTracks />
            <div className="section-head" id="catalog">
              <div>
                <div className="eyebrow">Choose your next direction</div>
                <h2>Explore learning paths</h2>
              </div>
              <span className="micro">{paths.length} topic collections</span>
            </div>
            <label className="micro" htmlFor="search">
              Find a topic
            </label>
            <input
              className="search"
              id="search"
              type="search"
              placeholder="Search AI, Python, agents…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="filters" role="group" aria-label="Filter paths">
              {visibleFilters.map((x) => (
                <button
                  key={x}
                  className={x === activeFilter ? "active" : ""}
                  aria-pressed={x === activeFilter}
                  onClick={() => setFilter(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <p className="micro">
              Explore interactive chapters and visual labs.
            </p>
            <p className="micro" role="status">
              {filtered.length} {filtered.length === 1 ? "path" : "paths"} match
            </p>
            <div className="grid">
              {filtered.length ? (
                filtered.map((c) => <Card key={c.title} course={c} />)
              ) : (
                <div className="empty muted">
                  No matching paths. Try “Python” or clear your filters.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
