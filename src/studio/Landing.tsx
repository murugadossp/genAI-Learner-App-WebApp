"use client";
import Link from "next/link";
import { useState } from "react";
import { labPath, labs } from "../labs/labs";
import Shell from "./Shell";
import { firstLessonUrl } from "./data";

export type LandingTrack = {
  id: string;
  audience: string;
  title: string;
  description: string;
  chapterCount: number;
  lessonCount: number;
  firstChapter: { label: string; href: string };
};

export type LandingStats = {
  totalTopics: number;
  totalLessons: number;
  tracks: LandingTrack[];
};

// Lessons with a lab inside that has no standalone page yet.
const featuredLessons = [
  {
    href: "/learn/genai-basics/c8-01",
    topic: "Retrieval & RAG",
    title: "Why models need external knowledge",
    description:
      "Compare unaided answers with grounded retrieval to see how context eliminates guesswork.",
  },
  {
    href: "/learn/genai-basics/c9-01",
    topic: "Tools & Agents",
    title: "Tool calling and structured actions",
    description:
      "Trace how a model selects a tool, passes structured inputs, and uses the result to continue.",
  },
];

export default function Landing({ stats }: { stats: LandingStats }) {
  const [word, setWord] = useState(0);
  const words = ["blue", "clear", "dark", "overcast"];
  return (
    <Shell>
      <div className="container">
        <section className="hero">
          <div>
            <div className="eyebrow">
              <span className="dot" />A little curiosity. A lot of possibility.
            </div>
            <h1>
              Understand AI.
              <br />
              Get your hands
              <br />
              <em>on the ideas.</em>
            </h1>
            <p>
              Go from “I’ve heard of that” to “I know how it works.” Explore,
              experiment, and build real intuition—one concept at a time.
            </p>
            <div className="actions">
              <Link className="button" href="/studio">
                Find your starting point <span>↗</span>
              </Link>
              <Link className="button secondary" href={firstLessonUrl}>
                Try a lesson <span>→</span>
              </Link>
            </div>
            <div className="micro">
              {stats.totalTopics} topics · {stats.totalLessons} interactive
              lessons · No AI background needed.
            </div>
          </div>
          <div className="hero-art">
            <div className="art-top">
              <span>THE IDEA, MADE VISIBLE</span>
              <span className="live-dot">
                <span aria-hidden="true">●</span> LIVE EXPERIMENT
              </span>
            </div>
            <div className="diagram">
              <div className="diagram-box">
                Your context
                <br />
                <br />
                “The sky is”
              </div>
              <span aria-hidden="true">→</span>
              <div className="diagram-box model">
                <div className="nodes" aria-hidden="true">
                  ⠿⠿
                </div>
                language model
              </div>
            </div>
            <div className="token-output">
              <div className="eyebrow">One possible next token</div>
              <p>
                The sky is{" "}
                <span className="token" aria-live="polite">
                  {words[word]}
                </span>
              </p>
              <div className="micro">
                A prediction, not a lookup. What else could come next?
              </div>
            </div>
            <div className="art-bottom">
              <span>Change the prediction. Notice the idea.</span>
              <button
                type="button"
                onClick={() => setWord((word + 1) % words.length)}
              >
                Try another ↻
              </button>
            </div>
            <div className="note-chip">Less passive reading. More “aha.”</div>
          </div>
        </section>
        <section
          className="section section-flush"
          aria-labelledby="featured-labs"
        >
          <div className="section-head">
            <div>
              <div className="eyebrow">Hands-on experiments</div>
              <h2 id="featured-labs">Jump straight into an interactive lab.</h2>
            </div>
          </div>
          <div className="curriculum-grid">
            {labs.map((lab) => (
              <Link
                className="lab-preview-card"
                href={labPath(lab)}
                key={lab.slug}
              >
                <span className="lab-preview-tag">Interactive lab</span>
                <h3>{lab.title}</h3>
                <p>{lab.description}</p>
                <span className="lab-preview-cta">Open lab →</span>
              </Link>
            ))}
          </div>
          <div className="labs-grid">
            {featuredLessons.map((lesson) => (
              <Link
                className="lab-preview-card"
                href={lesson.href}
                key={lesson.href}
              >
                <div className="lab-preview-head">
                  <span className="pill">{lesson.topic}</span>
                  <span className="lab-preview-tag">Interactive lesson</span>
                </div>
                <h3>{lesson.title}</h3>
                <p>{lesson.description}</p>
                <span className="lab-preview-cta">Open lesson →</span>
              </Link>
            ))}
          </div>
        </section>
        <section
          className="section section-flush"
          aria-labelledby="guided-tracks"
        >
          <div className="section-head">
            <div>
              <div className="eyebrow">Guided tracks</div>
              <h2 id="guided-tracks">Or follow a path from start to finish.</h2>
            </div>
            <Link className="text-link" href="/studio#catalog">
              Browse all {stats.totalTopics} topics →
            </Link>
          </div>
          <div className="curriculum-grid">
            {stats.tracks.map((track) => (
              <Link
                className="track-card"
                href={track.firstChapter.href}
                key={track.id}
              >
                <div className="track-card-meta">
                  <span className="eyebrow">{track.audience}</span>
                  <span className="pill">{track.lessonCount} lessons</span>
                </div>
                <h3>{track.title}</h3>
                <p>{track.description}</p>
                <div className="track-card-foot">
                  <span>{track.chapterCount} chapters</span>
                  <span className="track-card-cta">
                    Start: {track.firstChapter.label} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="landing-close" aria-labelledby="landing-close">
          <h2 id="landing-close">Read it. Change it. Make it click.</h2>
          <Link className="button" href={firstLessonUrl}>
            Start the first lesson <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </Shell>
  );
}
