"use client";

import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "../../../components/ThemeToggle";
import styles from "./lesson.module.css";

type Candidate = {
  id: string;
  label: string;
  docTitle: string;
  docVec: string;
  dotVal: string;
  lenProd: string;
  cosVal: string;
  angleDeg: string;
  verdict: string;
  tone: "match" | "neutral" | "opposite";
  /** Second arrow endpoint (x2, y2) from origin (20, 48) in a 120x64 box */
  arrowEnd: [number, number];
};

const QUERY_TITLE = '"space comedy"';
const QUERY_VEC = "[0.42, 0.71, -0.18, …]";

const CANDIDATES: Candidate[] = [
  {
    id: "match",
    label: "Strong match",
    docTitle: '"sci-fi sitcom"',
    docVec: "[0.39, 0.68, -0.15, …]",
    dotVal: "0.78",
    lenProd: "0.80",
    cosVal: "+0.98",
    angleDeg: "≈ 11°",
    verdict: "Nearly same direction → top search hit ✓",
    tone: "match",
    arrowEnd: [98, 22],
  },
  {
    id: "unrelated",
    label: "Unrelated",
    docTitle: '"sourdough recipe"',
    docVec: "[-0.12, 0.04, 0.79, …]",
    dotVal: "0.02",
    lenProd: "0.80",
    cosVal: "+0.03",
    angleDeg: "≈ 88°",
    verdict: "Perpendicular → unrelated topic",
    tone: "neutral",
    arrowEnd: [52, 56],
  },
  {
    id: "opposite",
    label: "Opposite",
    docTitle: '"grim tragedy"',
    docVec: "[-0.40, -0.69, 0.16, …]",
    dotVal: "−0.78",
    lenProd: "0.80",
    cosVal: "−0.97",
    angleDeg: "≈ 166°",
    verdict: "Opposite direction → opposite tone",
    tone: "opposite",
    arrowEnd: [6, 56],
  },
];

const FOCUSABLE_SELECTOR =
  'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex]:not([tabindex="-1"])';

export function SimilarityTrickFlow() {
  const [idx, setIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const expandBtn = useRef<HTMLButtonElement>(null);
  const workspace = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    workspace.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setExpanded(false);
        requestAnimationFrame(() => expandBtn.current?.focus());
        return;
      }
      if (e.key === "Tab" && workspace.current) {
        const items = Array.from(
          workspace.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (!items.length) {
          e.preventDefault();
          workspace.current.focus();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === workspace.current ||
            !workspace.current.contains(document.activeElement))
        ) {
          e.preventDefault();
          last.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last ||
            !workspace.current.contains(document.activeElement))
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  const c = CANDIDATES[idx];
  const scoreClass =
    c.tone === "match"
      ? styles.trickScoreMatch
      : c.tone === "opposite"
        ? styles.trickScoreOpposite
        : styles.trickScoreNeutral;

  return (
    <div className={expanded ? "app-workspace-overlay" : styles.trickOuter}>
      <div
        className={expanded ? "app-workspace" : undefined}
        ref={workspace}
        role={expanded ? "dialog" : undefined}
        aria-modal={expanded ? true : undefined}
        aria-label={expanded ? "The AI similarity trick" : undefined}
        tabIndex={expanded ? -1 : undefined}
      >
        {expanded && (
          <div className="dialog-heading">
            <div>
              <div className="eyebrow">Interactive workspace · pipeline</div>
              <h2>The AI similarity trick</h2>
            </div>
            <div className="dialog-controls">
              <ThemeToggle label="◐ Theme" />
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  requestAnimationFrame(() => expandBtn.current?.focus());
                }}
              >
                ← Return to lesson
              </button>
            </div>
          </div>
        )}

        <div className="lab">
          <div className="lab-head">
            <strong>01 / The AI similarity trick</strong>
            {!expanded && (
              <button
                ref={expandBtn}
                type="button"
                onClick={() => setExpanded(true)}
              >
                Expand workspace ↗
              </button>
            )}
          </div>

          <div className="lab-body">
            <div className="generation-flow">
              <div className="flow-stage">
                <span className="eyebrow">01 / Embeddings</span>
                <h3>What AI actually has</h3>
                <div className={styles.trickChip}>
                  <span className={styles.trickChipLabel}>
                    Query: {QUERY_TITLE}
                  </span>
                  <code className={styles.trickChipVec}>{QUERY_VEC}</code>
                </div>
                <div className={styles.trickChip}>
                  <span className={styles.trickChipLabelAlt}>
                    Doc: {c.docTitle}
                  </span>
                  <code className={styles.trickChipVec}>{c.docVec}</code>
                </div>
                <p className="micro">
                  1,536 coordinates stored — no angles or protractors.
                </p>
              </div>

              <span className="flow-arrow" aria-hidden="true">
                →
              </span>

              <div className="flow-stage">
                <span className="eyebrow">02 / Fast arithmetic</span>
                <h3>Multiply, sum, divide</h3>
                <div className={styles.trickFraction}>
                  <div className={styles.trickFracNum}>a₁b₁ + a₂b₂ + …</div>
                  <div className={styles.trickFracBar} />
                  <div className={styles.trickFracDen}>‖a‖ × ‖b‖</div>
                </div>
                <div className={styles.trickEval}>
                  = {c.dotVal} / {c.lenProd}
                </div>
                <p className="micro">
                  Millions of comparisons per second on a GPU — no trig
                  required.
                </p>
              </div>

              <span className="flow-arrow" aria-hidden="true">
                →
              </span>

              <div className="flow-stage">
                <span className="eyebrow">03 / Direction match</span>
                <h3>Angle score recovered</h3>
                <div className={styles.trickAngleBox}>
                  <svg
                    viewBox="0 0 120 64"
                    className={styles.trickAngleSvg}
                    aria-hidden="true"
                  >
                    <line
                      x1="48"
                      y1="48"
                      x2="104"
                      y2="14"
                      stroke="var(--accent)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="48"
                      y1="48"
                      x2={c.arrowEnd[0]}
                      y2={c.arrowEnd[1]}
                      stroke="var(--vec-v, #0f766e)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="48" cy="48" r="3" fill="var(--ink)" />
                  </svg>
                  <div className={styles.trickAngleMeta}>
                    <span className={`${styles.trickScore} ${scoreClass}`}>
                      cos(θ) = {c.cosVal}
                    </span>
                    <span className="micro">Angle {c.angleDeg}</span>
                  </div>
                </div>
                <p className="micro">{c.verdict}</p>
              </div>
            </div>

            <div className="loop-caption">
              ↳ Because a₁b₁ + a₂b₂ + … always equals ‖a‖ × ‖b‖ × cos(θ),
              dividing by both lengths turns fast arithmetic directly into the
              direction-match score cos(θ).
            </div>

            <div className="lab-actions">
              {CANDIDATES.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={i === idx ? "button small" : styles.trickPresetBtn}
                  onClick={() => setIdx(i)}
                  aria-pressed={i === idx}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIdx((prev) => (prev + 1) % CANDIDATES.length)}
              >
                Next candidate →
              </button>
              <span className="micro">
                {idx + 1} of {CANDIDATES.length} candidates
              </span>
            </div>

            <p className="micro lab-disclosure">
              Illustrative 3-coordinate preview of 1,536-dimensional embeddings.
              Real retrieval engines run this exact formula across every
              coordinate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
