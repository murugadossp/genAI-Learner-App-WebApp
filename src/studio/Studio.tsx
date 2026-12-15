"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Shell from "./Shell";
import { Card } from "./Cards";
import { ResumeCard, WorkspaceNote } from "./ResumeCard";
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

export default function Studio() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const group = new URLSearchParams(window.location.search).get("group");
    if (group && (group === "All" || groups.includes(group))) {
      setFilter(group);
    }
  }, []);
  const filtered = paths.filter(
    (c) =>
      matchesFilter(c, filter) &&
      Object.values(c).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Shell>
      <div className="container">
        <div className="workspace">
          <aside className="sidebar" aria-label="Studio navigation">
            <Link className="active" href="/studio">
              ◫ &nbsp; My learning
            </Link>
            <Link href="#catalog">▦ &nbsp; Explore paths</Link>
            <Link href={lessonUrl}>⌁ &nbsp; Try a lab</Link>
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
            <div className="filters" aria-label="Filter paths">
              {["All", ...groups].map((x) => (
                <button
                  key={x}
                  className={x === filter ? "active" : ""}
                  aria-pressed={x === filter}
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
