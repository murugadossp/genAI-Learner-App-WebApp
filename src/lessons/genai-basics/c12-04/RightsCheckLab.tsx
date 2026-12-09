"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type LayerId = "input-license" | "tool-terms" | "copyright" | "provenance";

interface LayerOption {
  id: LayerId;
  label: string;
  question: string;
}

interface Scenario {
  id: string;
  tabLabel: string;
  title: string;
  summary: string;
  facts: { label: string; value: string }[];
  best: LayerId;
  feedback: Record<LayerId, string>;
}

const LAYERS: LayerOption[] = [
  {
    id: "input-license",
    label: "Input & source licensing",
    question: "May we reuse the source material going into the workflow?",
  },
  {
    id: "tool-terms",
    label: "Model & service terms",
    question: "Do the AI tool's terms or model license allow this use?",
  },
  {
    id: "copyright",
    label: "Copyright & ownership",
    question: "Can we claim exclusive copyright, and who holds it?",
  },
  {
    id: "provenance",
    label: "Attribution & provenance",
    question: "What credit or origin record should accompany publication?",
  },
];

const SCENARIOS: Scenario[] = [
  {
    id: "wiki-blurb",
    tabLabel: "1. Wiki trail blurb",
    title: "Scenario 1: Volunteer wiki blurb in a paid booklet",
    summary:
      "An editor pasted volunteer trail-wiki paragraphs into a commercial AI writer to tighten them. The draft keeps adapted expressive wording for the sold Trail Pocket Guide.",
    facts: [
      { label: "Planned use", value: "Printed & web guide sold commercially" },
      { label: "Source material", value: "Volunteer wiki text (CC BY-NC 4.0)" },
      { label: "AI tool", value: "Paid commercial plan (commercial use OK)" },
    ],
    best: "input-license",
    feedback: {
      "input-license":
        "Right call — check Input & source licensing first. CC BY-NC 4.0 does not grant commercial reuse permission, and passing adapted expressive text through an AI tool does not erase that limitation unless you obtain separate permission or rely on an applicable exception.",
      "tool-terms":
        "Not the immediate blocker. The AI tool is already on a paid commercial plan; the restriction comes from the CC BY-NC 4.0 wiki text going in.",
      copyright:
        "Too early to ask about exclusive copyright. Before wondering who owns the edited blurb, Northwind Trails lacks commercial permission under CC BY-NC 4.0 to adapt the source.",
      provenance:
        "Attribution alone will not fix this. Adding a credit line still leaves the NonCommercial restriction in CC BY-NC 4.0 unresolved for a sold booklet.",
    },
  },
  {
    id: "open-weight-cover",
    tabLabel: "2. Open-weight cover",
    title: "Scenario 2: Cover illustration from a research-only model",
    summary:
      'A designer typed an original prompt into a downloaded open-weight image model. Its license states: "This model and its outputs may not be used in commercial products sold for money."',
    facts: [
      { label: "Planned use", value: "Cover art for the sold guidebook" },
      { label: "Source material", value: "Brand-new original prompt only" },
      {
        label: "AI tool",
        value: "Open-weight model (fictional non-commercial clause)",
      },
    ],
    best: "tool-terms",
    feedback: {
      "input-license":
        "Not the main blocker here. No third-party source file or licensed text went into the prompt—the restriction comes from the model's own license.",
      "tool-terms":
        "Right call — check Model & service terms first. Open weights do not guarantee commercial rights; this license expressly excludes using the model or outputs in a commercial product.",
      copyright:
        "Wait on copyrightability. Even if a human later edited the cover, shipping it would still breach the model's non-commercial license clause.",
      provenance:
        "Crediting the model will not unlock commercial rights. You must switch to a model whose license permits commercial products or negotiate permission.",
    },
  },
  {
    id: "map-icons",
    tabLabel: "3. Unedited map icons",
    title: "Scenario 3: Protecting unedited AI trail icons from rivals",
    summary:
      "An editor generated 12 trail icons from short text prompts with no human drawing or editing. Management asks whether Northwind Trails can register exclusive U.S. copyright to block rival publishers.",
    facts: [
      { label: "Planned use", value: "Exclusive rights to block rival copies" },
      { label: "Human input", value: "Short text prompts only; no editing" },
      { label: "AI tool", value: "Paid commercial plan (commercial use OK)" },
    ],
    best: "copyright",
    feedback: {
      "input-license":
        "No licensed third-party input is flagged here. The core question is whether Northwind Trails holds enforceable copyright in the unedited outputs.",
      "tool-terms":
        "The tool's terms already allow commercial printing, but vendor terms cannot grant copyright where copyright law requires human authorship.",
      copyright:
        "Right call — check Copyright & ownership first. Under U.S. Copyright Office guidance, purely prompt-generated outputs without sufficiently creative human contributions may not qualify for copyright, even when vendor terms let you use them.",
      provenance:
        "Attaching provenance metadata records signed statements about how the icons were made, not whether they qualify for exclusive copyright protection.",
    },
  },
  {
    id: "stripped-photo",
    tabLabel: "4. Stripped photo",
    title: "Scenario 4: Retouched trail photo lost its metadata",
    summary:
      "Northwind Trails owns the rights to a sunrise photo retouched with an AI cleanup brush in a commercial C2PA editor; the original signed export specifically logged that AI cleanup. A web optimizer stripped the embedded metadata before a partner magazine asked for the documented edit history.",
    facts: [
      {
        label: "Rights status",
        value: "Publisher owns photo; commercial tool cleared",
      },
      {
        label: "What happened",
        value: "Signed export logged AI edit; optimizer stripped it",
      },
      { label: "Partner ask", value: "How to supply documented edit history" },
    ],
    best: "provenance",
    feedback: {
      "input-license":
        "Source rights are already cleared—the scenario states that Northwind Trails owns the rights to the photo.",
      "tool-terms":
        "The commercial photo editor is already licensed for this work; the gap is supplying the documented edit history.",
      copyright:
        "Ownership of the photograph is already stated as cleared. The magazine wants the verifiable edit record.",
      provenance:
        "Right call — check Attribution & provenance first. Share the unstripped signed export (or the matching pre-optimization asset with its separate sidecar manifest, since a manifest from the original export may not validate against the re-encoded copy), and note that no embedded credential in the optimized copy does not mean the photo is fake.",
    },
  },
  {
    id: "cc-by-credit",
    tabLabel: "5. Missing license credit",
    title: "Scenario 5: Commercially cleared text missing required credit",
    summary:
      "An editor used a commercial AI summarizer to shorten a park ranger's CC BY 4.0 trail-safety guide. Relying on CC BY 4.0, the print draft retains some of the ranger's distinctive wording—but lists no author credit, license reference, or change note.",
    facts: [
      { label: "Planned use", value: "Sold booklet relying on CC BY 4.0" },
      {
        label: "Source license",
        value: "CC BY 4.0 (commercial OK; credit required)",
      },
      { label: "Draft layout", value: "No credit, license URL/text, or note" },
    ],
    best: "provenance",
    feedback: {
      "input-license":
        "CC BY 4.0 permits commercial reuse subject to its conditions. What is missing before printing is the required credit, license reference, and change note.",
      "tool-terms":
        "The commercial AI summarizer already allows commercial publication; the missing step is crediting the CC BY 4.0 source.",
      copyright:
        "Exclusive copyright is not the immediate blocker. Printing retained wording under CC BY 4.0 without attribution breaches the license conditions.",
      provenance:
        "Right call — check Attribution & provenance first. When relying on CC BY 4.0 for adapted wording, retain supplied credit and notices, indicate that changes were made, and include the license text or URL in print.",
    },
  },
];

export function RightsCheckLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [choices, setChoices] = useState<Record<string, LayerId>>({});
  const feedbackId = useId();

  const scenario = SCENARIOS[activeIndex];
  const selected = choices[scenario.id];
  const isCorrect = selected === scenario.best;

  const solvedCount = SCENARIOS.filter((s) => choices[s.id] === s.best).length;

  function choose(layer: LayerId) {
    setChoices((prev) => ({ ...prev, [scenario.id]: layer }));
  }

  function resetAll() {
    setChoices({});
    setActiveIndex(0);
  }

  return (
    <div className={styles.lab}>
      <div className={styles.labHeader}>
        <p className={styles.labTitle}>
          Northwind Trails — Pre-publication Rights Triage
        </p>
        <span className={styles.progressBadge}>
          Scenarios solved: {solvedCount} of {SCENARIOS.length}
        </span>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Publishing scenarios"
      >
        {SCENARIOS.map((item, idx) => {
          const solved = choices[item.id] === item.best;
          return (
            <button
              key={item.id}
              type="button"
              className={styles.tabBtn}
              aria-pressed={idx === activeIndex}
              onClick={() => setActiveIndex(idx)}
            >
              {item.tabLabel}
              {solved ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <div className={styles.scenarioPanel}>
        <h3 className={styles.scenarioTitle}>{scenario.title}</h3>
        <p className={styles.scenarioPrompt}>{scenario.summary}</p>

        <div className={styles.factsGrid}>
          {scenario.facts.map((fact) => (
            <div key={fact.label} className={styles.factCard}>
              <span className={styles.factLabel}>{fact.label}</span>
              <span className={styles.factValue}>{fact.value}</span>
            </div>
          ))}
        </div>

        <fieldset className={styles.optionGroup} aria-describedby={feedbackId}>
          <legend className={styles.optionLegend}>
            Which rights or provenance check comes first?
          </legend>
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              className={styles.optionBtn}
              aria-pressed={selected === layer.id}
              onClick={() => choose(layer.id)}
            >
              <span className={styles.optionTitle}>{layer.label}</span>
              <span className={styles.optionHint}>{layer.question}</span>
            </button>
          ))}
        </fieldset>

        <div
          id={feedbackId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={styles.feedbackBox}
          data-quality={selected ? (isCorrect ? "good" : "weak") : undefined}
        >
          {selected ? (
            <>
              <p className={styles.feedbackLabel}>
                {isCorrect ? "✓ Strongest first check" : "↻ Try another layer"}
              </p>
              <p className={styles.feedbackBody}>
                {scenario.feedback[selected]}
              </p>
            </>
          ) : (
            <p className={styles.feedbackBody}>
              Choose one of the four layers above to see why it is—or is not—the
              immediate check for this scenario.
            </p>
          )}
        </div>
      </div>

      <div className={styles.logCard}>
        <div className={styles.logHeader}>
          <h3>Triage checklist</h3>
          <button type="button" className={styles.resetBtn} onClick={resetAll}>
            Reset checks
          </button>
        </div>
        <ul className={styles.logList}>
          {SCENARIOS.map((item) => {
            const pick = choices[item.id];
            const label = pick
              ? LAYERS.find((l) => l.id === pick)?.label
              : "Not checked";
            const status = !pick
              ? "Pending"
              : pick === item.best
                ? "Solved"
                : "Retry";
            return (
              <li key={item.id} className={styles.logItem}>
                <span>
                  {item.tabLabel}: <strong>{label}</strong>
                </span>
                <span className={styles.statusTag}>{status}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className={styles.disclosure}>
        Illustrative practice: Northwind Trails and the sample model license
        clause are fictional examples built to practice spotting rights and
        provenance questions. Real publishing decisions depend on your
        jurisdiction, exact contracts, and legal review.
      </p>
    </div>
  );
}
