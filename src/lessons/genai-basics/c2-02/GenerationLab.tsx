"use client";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "../../../components/ThemeToggle";
const stages = [
  {
    text: "The sky is",
    words: [
      ["blue", 62],
      ["clear", 25],
      ["dark", 13],
    ],
  },
  {
    text: "The sky is blue",
    words: [
      ["today", 50],
      [".", 35],
      ["and", 15],
    ],
  },
  {
    text: "The sky is blue today",
    words: [
      [".", 80],
      ["because", 15],
      ["and", 5],
    ],
  },
  { text: "The sky is blue today.", words: [] },
];
const FOCUSABLE_SELECTOR =
  'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex]:not([tabindex="-1"])';
// Used by this lesson and by the standalone /labs/next-word page.
export function GenerationLab({ returnLabel }: { returnLabel: string }) {
  const [step, setStep] = useState(0),
    [expanded, setExpanded] = useState(false);
  const expand = useRef<HTMLButtonElement>(null),
    workspace = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!expanded) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    workspace.current?.focus();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setExpanded(false);
        requestAnimationFrame(() => expand.current?.focus());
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
        const first = items[0],
          last = items[items.length - 1];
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
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", key);
    };
  }, [expanded]);
  const s = stages[step];
  return (
    <div className={expanded ? "app-workspace-overlay" : undefined}>
      <div
        className={expanded ? "app-workspace" : undefined}
        ref={workspace}
        role={expanded ? "dialog" : undefined}
        aria-modal={expanded ? true : undefined}
        aria-label={expanded ? "The generation loop" : undefined}
        tabIndex={expanded ? -1 : undefined}
      >
        {expanded && (
          <div className="dialog-heading">
            <div>
              <div className="eyebrow">Interactive workspace · simulation</div>
              <h2>The generation loop</h2>
            </div>
            <div className="dialog-controls">
              <ThemeToggle label="◐ Theme" />
              <button
                onClick={() => {
                  setExpanded(false);
                  requestAnimationFrame(() => expand.current?.focus());
                }}
              >
                ← {returnLabel}
              </button>
            </div>
          </div>
        )}
        <div className="lab" id="generation-lab">
          <div className="lab-head">
            <strong>01 / The generation loop</strong>
            {!expanded && (
              <button ref={expand} onClick={() => setExpanded(true)}>
                Expand workspace ↗
              </button>
            )}
          </div>
          <div className="lab-body">
            <div className="generation-flow">
              <div className="flow-stage">
                <span className="eyebrow">01 / Context</span>
                <h3>Read the sequence</h3>
                <div className="sentence" aria-live="polite">
                  {s.text}
                </div>
                <p className="micro">
                  The prompt plus everything generated so far.
                </p>
              </div>
              <span className="flow-arrow" aria-hidden="true">
                →
              </span>
              <div className="flow-stage model-stage">
                <span className="eyebrow">02 / Model</span>
                <h3>Score what comes next</h3>
                <div className="model-visual" aria-hidden="true">
                  ⠿ → ⠿ → ⠿
                </div>
                <p className="micro">
                  Learned weights produce scores. Softmax turns scores into
                  probabilities.
                </p>
              </div>
              <span className="flow-arrow" aria-hidden="true">
                →
              </span>
              <div className="flow-stage">
                <span className="eyebrow">03 / Choose &amp; append</span>
                <h3>One possible continuation</h3>
                {s.words.length ? (
                  s.words.map(([word, p]) => (
                    <div className="prob-row" key={word}>
                      <span>{word}</span>
                      <div className="bar">
                        <span style={{ width: `${p}%` }} />
                      </div>
                      <span>{p}%</span>
                    </div>
                  ))
                ) : (
                  <p className="completion">
                    Sequence complete. Each prediction used the updated context.
                  </p>
                )}
              </div>
            </div>
            <div className="loop-caption">
              ↳ Append the chosen token to the context. Repeat with the updated
              sequence.
            </div>
            <div className="lab-actions">
              <button
                className="button small"
                disabled={step === 3}
                onClick={() => setStep(step + 1)}
              >
                {step === 3 ? "Sequence complete ✓" : "Choose next token →"}
              </button>
              <button onClick={() => setStep(0)}>
                <span aria-hidden="true">↻</span> Reset
              </button>
              <span className="micro">{step} of 3 steps</span>
            </div>
            <p className="micro lab-disclosure">
              Hand-authored probabilities and preset choices, not a real model
              or tokenizer. Real models score a much larger vocabulary; tokens
              can be word fragments.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
