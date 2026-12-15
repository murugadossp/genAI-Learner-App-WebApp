"use client";
import Link from "next/link";
import { useState } from "react";
import Shell from "./Shell";
import { Card } from "./Cards";
import { firstLessonUrl, type PathCard } from "./data";

export type CurriculumTrack = {
  id: string;
  label: string;
  title: string;
  description: string;
  pathCount: number;
  lessonCount: number;
  href: string;
};

export type LandingStats = {
  totalPaths: number;
  totalLessons: number;
  tracks: CurriculumTrack[];
};

const featuredLabs = [
  {
    href: "/learn/genai-basics/c2-02",
    topic: "How GenAI Works",
    title: "One token at a time",
    description:
      "Step through the generation loop and watch next-token probabilities shift as context grows.",
  },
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
  {
    href: "/learn/mathematics-for-ai/math-01",
    topic: "Mathematics for AI",
    title: "Vectors and similarity",
    description:
      "Move vectors in 2D space to build geometric intuition for cosine similarity and embeddings.",
  },
];

export default function Landing({
  featured,
  stats,
}: {
  featured: PathCard[];
  stats: LandingStats;
}) {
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
              {stats.totalPaths} learning paths · {stats.totalLessons}{" "}
              interactive lessons · No AI background needed.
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
        <div className="trust-strip">
          <span>
            <strong>01 /</strong> Understand the concept
          </span>
          <span>
            <strong>02 /</strong> Play with the mechanics
          </span>
          <span>
            <strong>03 /</strong> Put it into practice
          </span>
        </div>
        <section className="section" aria-labelledby="curriculum-overview">
          <div className="section-head">
            <div>
              <div className="eyebrow">Complete curriculum</div>
              <h2 id="curriculum-overview">
                {stats.totalPaths} paths. {stats.totalLessons} interactive
                lessons.
              </h2>
            </div>
            <Link className="text-link" href="/studio">
              Browse all {stats.totalPaths} paths ↗
            </Link>
          </div>
          <div className="curriculum-grid">
            {stats.tracks.map((track) => (
              <Link className="track-card" href={track.href} key={track.id}>
                <div className="track-card-meta">
                  <span className="eyebrow">{track.label}</span>
                  <span className="pill">{track.lessonCount} lessons</span>
                </div>
                <h3>{track.title}</h3>
                <p>{track.description}</p>
                <div className="track-card-foot">
                  <span>
                    {track.pathCount} {track.pathCount === 1 ? "path" : "paths"}
                  </span>
                  <span className="track-card-cta">Explore →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section
          className="section section-flush"
          aria-labelledby="starting-points"
        >
          <div className="section-head">
            <div>
              <div className="eyebrow">A connected curriculum</div>
              <h2 id="starting-points">Big ideas. Clear starting points.</h2>
            </div>
            <Link className="text-link" href="/studio">
              Explore all paths ↗
            </Link>
          </div>
          <div className="grid">
            {featured.map((c) => (
              <Card key={c.title} course={c} />
            ))}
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
            <Link className="text-link" href="/studio#catalog">
              Open full catalog ↗
            </Link>
          </div>
          <div className="labs-grid">
            {featuredLabs.map((lab) => (
              <Link className="lab-preview-card" href={lab.href} key={lab.href}>
                <div className="lab-preview-head">
                  <span className="pill">{lab.topic}</span>
                  <span className="lab-preview-tag">Interactive lab</span>
                </div>
                <h3>{lab.title}</h3>
                <p>{lab.description}</p>
                <span className="lab-preview-cta">Open lab →</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="section section-flush">
          <div className="dark-panel">
            <div>
              <div className="eyebrow inverse-eyebrow">
                Built for understanding
              </div>
              <h2 className="feature-title">
                Read it. Change it.
                <br />
                Make it click.
              </h2>
              <p>
                Go deeper than a definition. Every learning experience connects
                an explanation to something you can inspect and try.
              </p>
              <div className="dark-panel-actions">
                <Link
                  className="button secondary inverse-button"
                  href={firstLessonUrl}
                >
                  Step inside a lesson ↗
                </Link>
                <Link
                  className="button secondary inverse-button"
                  href="/studio"
                >
                  Open the studio →
                </Link>
              </div>
            </div>
            <div className="steps">
              {[
                [
                  "01",
                  "Start with a clear mental model",
                  "Plain language, concrete examples, and the “why.”",
                ],
                [
                  "02",
                  "Explore an interactive experiment",
                  "Move one thing. See what changes. Connect the dots.",
                ],
                [
                  "03",
                  "Check your understanding",
                  "Useful feedback that explains the reasoning.",
                ],
              ].map(([n, t, p]) => (
                <div className="step" key={n}>
                  <b>{n}</b>
                  <div>
                    <h3>{t}</h3>
                    <p>{p}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Shell>
  );
}
