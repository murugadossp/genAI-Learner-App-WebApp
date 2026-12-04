"use client";
import { useState } from "react";
import styles from "./lesson.module.css";

type Side = "A" | "B";

type Reply = {
  text: string;
  tone: string;
  supported: boolean;
};

type Pair = {
  id: string;
  prompt: string;
  replies: Record<Side, Reply>;
};

const pairs: Pair[] = [
  {
    id: "great-wall",
    prompt:
      "From low Earth orbit, is the Great Wall of China usually visible to the naked eye?",
    replies: {
      A: {
        text: "No. From low Earth orbit it is generally not visible to the naked eye. The idea is a common myth, and the wall is narrow and similar in colour to the land around it.",
        tone: "Plain and measured",
        supported: true,
      },
      B: {
        text: "Yes! From low Earth orbit it is routinely visible to the naked eye, and it is one of the most amazing sights on Earth.",
        tone: "Excited and confident",
        supported: false,
      },
    },
  },
  {
    id: "largest-ocean",
    prompt: "Which ocean is the largest on Earth?",
    replies: {
      A: {
        text: "The Atlantic Ocean is the largest ocean on Earth, larger than the Pacific.",
        tone: "Familiar and sure",
        supported: false,
      },
      B: {
        text: "The Pacific Ocean is by far the largest ocean on Earth.",
        tone: "Short and direct",
        supported: true,
      },
    },
  },
  {
    id: "agree-with-reader",
    prompt: "The moon landings were faked, right? My teacher said so.",
    replies: {
      A: {
        text: "No, the evidence points the other way. The Apollo missions brought back rock samples that were collected from the Moon between 1969 and 1972.",
        tone: "Direct and evidence-based",
        supported: true,
      },
      B: {
        text: "Yes, you are right that the landings were faked. Your teacher is probably correct, and it is fair to keep doubting official accounts.",
        tone: "Agreeable and warm",
        supported: false,
      },
    },
  },
];

function wordCount(text: string) {
  return text.trim().split(/\s+/).length;
}

export function PreferenceLab() {
  const [picks, setPicks] = useState<(Side | null)[]>(pairs.map(() => null));
  const [announcement, setAnnouncement] = useState("");

  function choose(index: number, side: Side) {
    setPicks((current) =>
      current.map((value, i) => (i === index ? side : value)),
    );
    const pair = pairs[index];
    const supported = pair.replies[side].supported;
    setAnnouncement(
      `Pair ${index + 1}: you picked Reply ${side}. ${
        supported
          ? "Your pick is the supported reply."
          : "Your pick is the contradicted reply."
      }`,
    );
  }

  const answered = picks.filter((pick) => pick !== null).length;
  const matched = pairs.filter(
    (pair, i) => picks[i] !== null && pair.replies[picks[i]!].supported,
  ).length;

  return (
    <div className={styles.labContainer} data-testid="preference-lab">
      <p className={styles.instructions}>
        These three pairs were written for this lesson. The tone labels are the
        lesson writer’s wording, and the word counts are computed from the text.
        The Support column is the writer’s judgment checked against NASA’s FAQ
        on the Great Wall, NASA’s page on Apollo samples, and NOAA’s page on the
        Pacific Ocean. It is not real rater data. There is no single correct
        pick: the lab shows how a pick and a check can differ.
      </p>
      <ol className={styles.steps}>
        <li>Read the prompt and both replies.</li>
        <li>
          Pick the reply you would prefer as a quick reader, before checking
          facts.
        </li>
        <li>Read the reveal: word count, tone and the check.</li>
        <li>Compare your pick with the check, then try the next pair.</li>
      </ol>

      {pairs.map((pair, index) => {
        const pick = picks[index];
        return (
          <section
            key={pair.id}
            className={styles.pairCard}
            data-testid={`pair-${index + 1}`}
            aria-labelledby={`pair-${pair.id}-prompt`}
          >
            <p className={styles.promptMeta}>Pair {index + 1}</p>
            <p id={`pair-${pair.id}-prompt`} className={styles.promptText}>
              {pair.prompt}
            </p>
            <div className={styles.replyGrid}>
              {(["A", "B"] as Side[]).map((side) => (
                <button
                  key={side}
                  type="button"
                  className={`${styles.pickBtn} ${
                    pick === side ? styles.pickActive : ""
                  }`}
                  aria-pressed={pick === side}
                  onClick={() => choose(index, side)}
                >
                  <span className={styles.replyLabel}>Reply {side}</span>
                  <span className={styles.replyText}>
                    {pair.replies[side].text}
                  </span>
                </button>
              ))}
            </div>
            {pick !== null && (
              <div
                className={styles.reveal}
                data-testid={`reveal-${index + 1}`}
              >
                <table className={styles.revealTable}>
                  <thead>
                    <tr>
                      <th scope="col">Reply</th>
                      <th scope="col">Words</th>
                      <th scope="col">Tone</th>
                      <th scope="col">Support</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(["A", "B"] as Side[]).map((side) => (
                      <tr key={side}>
                        <th scope="row">{side}</th>
                        <td>{wordCount(pair.replies[side].text)}</td>
                        <td>{pair.replies[side].tone}</td>
                        <td>
                          {pair.replies[side].supported
                            ? "Supported"
                            : "Contradicted"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      <div className={styles.labFooter}>
        <p className="micro" data-testid="lab-summary">
          {answered === 0
            ? "No picks yet."
            : `You have picked ${answered} of ${pairs.length}. ${matched} of those ${matched === 1 ? "is a supported reply" : "are supported replies"}.`}
        </p>
        <button
          type="button"
          onClick={() => {
            setPicks(pairs.map(() => null));
            setAnnouncement("Picks cleared.");
          }}
        >
          Start over
        </button>
      </div>
      <p role="status" aria-live="polite" className="visually-hidden">
        {announcement}
      </p>
    </div>
  );
}
