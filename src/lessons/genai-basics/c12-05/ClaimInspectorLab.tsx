"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type VerdictId = "supported" | "contradicted" | "unverified";
type CheckLayerId = "detector" | "provenance" | "outside";

interface ClaimCase {
  id: string;
  tabLabel: string;
  handle: string;
  postedAgo: string;
  claim: string;
  assetNote: string;
  checks: Record<
    CheckLayerId,
    {
      label: string;
      kind: "clue" | "outside";
      detail: string;
    }
  >;
  correctVerdict: VerdictId;
  feedback: Record<
    VerdictId,
    {
      heading: string;
      body: string;
    }
  >;
}

const VERDICT_OPTIONS: { id: VerdictId; title: string; hint: string }[] = [
  {
    id: "supported",
    title: "Supported",
    hint: "Reliable primary-source or independent outside evidence confirms the claim.",
  },
  {
    id: "contradicted",
    title: "Contradicted",
    hint: "Reliable primary-source or independent outside evidence directly refutes the claim.",
  },
  {
    id: "unverified",
    title: "Unverified",
    hint: "Available checks leave the claim unresolved—pause before sharing.",
  },
];

const CHECK_ORDER: { id: CheckLayerId; label: string }[] = [
  { id: "detector", label: "1. Pattern detector" },
  { id: "provenance", label: "2. Provenance check" },
  { id: "outside", label: "3. Outside evidence" },
];

const CASES: ClaimCase[] = [
  {
    id: "bridge-closure",
    tabLabel: "1. Bridge closure",
    handle: "@RiverbendAlertsNow (created 2 days ago)",
    postedAgo: "Posted 18 minutes ago · 1.4k reposts",
    claim:
      "Breaking: Riverbend Main Bridge closed until next month after structural crack — shuttle buses only.",
    assetNote:
      "Attached: compressed photo of a cracked concrete pier plus a 12-second audio clip sounding like the transit director.",
    checks: {
      detector: {
        label: "Pattern detector (compressed bridge photo)",
        kind: "clue",
        detail:
          'Tool-specific score on the uploaded photo: "14% AI (low signal)." This score only inspects image patterns—it cannot tell whether a real photo is being used with a false caption.',
      },
      provenance: {
        label: "Provenance check (uploaded photo & audio)",
        kind: "clue",
        detail:
          "No Content Credentials or watermark detected on either file. Social platforms routinely strip metadata on upload, so missing provenance proves neither real nor fake.",
      },
      outside: {
        label: "Outside evidence (source, context, corroboration)",
        kind: "outside",
        detail:
          "Riverbend Transit's official service-alerts page and the city traffic feed both report normal rail service over Riverbend Main Bridge. A reverse image search matches the photo to a 2019 flood in another city, and no official announcement matches the audio clip (leaving the clip's exact origin unknown).",
      },
    },
    correctVerdict: "contradicted",
    feedback: {
      supported: {
        heading: "Not supported — outside records refute the closure",
        body: 'The low detector score ("14% AI") only reflected patterns in a real 2019 photo from another city. Official live transit and traffic records directly contradict the claim that Riverbend Main Bridge is closed.',
      },
      contradicted: {
        heading: "Right call — contradicted by outside evidence",
        body: "Live official transit and traffic alerts confirm the bridge is open, and reverse image search shows the photo was reframed from a 2019 flood elsewhere. Even though the audio clip's origin stays unconfirmed, the closure claim itself is contradicted.",
      },
      unverified: {
        heading: "Stronger than unverified — live records refute it",
        body: "While the audio clip's maker is unknown, Riverbend Transit's live status page and city traffic feeds actively show normal bridge service, and the photo traces to 2019—directly contradicting the closure claim.",
      },
    },
  },
  {
    id: "storm-delay",
    tabLabel: "2. Storm delay",
    handle: "@RiverbendTransit (verified agency account)",
    postedAgo: "Posted 25 minutes ago",
    claim:
      "Green Line trains are delayed 15–20 minutes due to fallen branches near Oak Station.",
    assetNote:
      "Attached: short, bulleted plain-text service notice with standard storm-delay wording.",
    checks: {
      detector: {
        label: "Pattern detector (plain-text notice)",
        kind: "clue",
        detail:
          'Tool-specific score on the text: "82% AI (high signal)." Short, formulaic human templates often trigger false positives in text detectors.',
      },
      provenance: {
        label: "Provenance check (plain text)",
        kind: "clue",
        detail:
          "No cryptographic credentials attached—plain text posts rarely carry file-level Content Credentials.",
      },
      outside: {
        label: "Outside evidence (source, context, corroboration)",
        kind: "outside",
        detail:
          "Riverbend Transit's official service-alerts page confirms the 15–20 minute Green Line delay caused by fallen branches near Oak Station, and live station departure boards show the same delay. Separately, the regional weather office's bulletin independently confirms high-wind tree damage near Oak Station, and the agency's public dispatch log records the on-duty human dispatcher who typed and published this exact alert text.",
      },
    },
    correctVerdict: "supported",
    feedback: {
      supported: {
        heading: "Right call — supported (and a detector false positive)",
        body: "Primary agency alerts and station boards confirm the delay, the weather office independently corroborates storm damage near Oak Station, and the dispatch log documents human authorship of the exact text scored—showing the 82% detector score was a false positive.",
      },
      contradicted: {
        heading: "Not contradicted — do not treat a high score as proof",
        body: "The 82% text-detector score is a false positive on a short, formulaic notice. Official alerts and station boards confirm the delay, the weather bulletin corroborates storm damage, and the dispatch log confirms a human dispatcher wrote this text.",
      },
      unverified: {
        heading: "Already verified by primary and independent records",
        body: "Checking outside the post confirms the delay on Riverbend Transit's alerts and station boards, with independent storm-damage corroboration from the weather office—so the claim is supported despite the high detector score.",
      },
    },
  },
  {
    id: "free-pass",
    tabLabel: "3. Free-pass video",
    handle: "@CityCommuterDeals",
    postedAgo: "Posted 1 hour ago · 890 shares",
    claim:
      "Riverbend Transit is giving away free 30-day passes today—click the bio link and enter your card to claim.",
    assetNote:
      "Attached: 20-second video of the transit director announcing a free pass giveaway.",
    checks: {
      detector: {
        label: "Pattern detector (re-encoded chat copy)",
        kind: "clue",
        detail:
          'Tool-specific score on the compressed copy: "38% AI (uncertain)." Heavy re-encoding eroded the visual patterns the detector looked for.',
      },
      provenance: {
        label: "Provenance check (original upload vs. chat copy)",
        kind: "clue",
        detail:
          "The chat copy's metadata was stripped, but the original upload carries a validated Content Credential signed by an AI video generator disclosing the clip was AI-generated.",
      },
      outside: {
        label: "Outside evidence (source, context, corroboration)",
        kind: "outside",
        detail:
          "Riverbend Transit's official website and customer-service banner explicitly warn that no free-pass giveaway exists and that the agency never asks for card details through third-party links.",
      },
    },
    correctVerdict: "contradicted",
    feedback: {
      supported: {
        heading: "Not supported — official records deny the giveaway",
        body: "Riverbend Transit's primary-source warning directly refutes the giveaway claim. Separately, the original upload's validated Content Credential discloses the video was AI-generated, while the 38% detector score on the re-encoded copy was an uncertain clue.",
      },
      contradicted: {
        heading: "Right call — contradicted by official denial",
        body: "Riverbend Transit's explicit denial directly refutes the giveaway claim. Separately, the original file's validated Content Credential discloses the video's AI-generated origin—even though re-encoding confused the pattern detector.",
      },
      unverified: {
        heading: "Stronger than unverified — the agency directly refuted it",
        body: "Riverbend Transit's explicit primary-source denial directly refutes the giveaway claim, making it contradicted rather than unresolved. The original upload's validated credential separately documents the video's AI-generated origin.",
      },
    },
  },
  {
    id: "sinkhole-photo",
    tabLabel: "4. Sinkhole photo",
    handle: "@LocalCommuter77",
    postedAgo: "Posted 6 minutes ago",
    claim:
      "A sidewalk sinkhole just opened 10 minutes ago outside Central Station—watch your step!",
    assetNote:
      "Attached: blurry phone photo of a cracked sidewalk outside a station entrance.",
    checks: {
      detector: {
        label: "Pattern detector (phone photo)",
        kind: "clue",
        detail:
          'Tool-specific score: "51% AI (inconclusive)." Low-light blur and messaging-app compression make pattern scores unreliable.',
      },
      provenance: {
        label: "Provenance check (messaging-app upload)",
        kind: "clue",
        detail:
          "No Content Credentials present—either the phone camera never attached them or the messaging app stripped them on upload.",
      },
      outside: {
        label: "Outside evidence (source, context, corroboration)",
        kind: "outside",
        detail:
          "Reverse image search finds no earlier match online, and neither Riverbend Transit, city public works, nor any independent second eyewitness has reported a sinkhole at Central Station yet.",
      },
    },
    correctVerdict: "unverified",
    feedback: {
      supported: {
        heading: "Not yet supported — no independent corroboration",
        body: "Finding no earlier reverse-image match does not confirm the sinkhole happened today. With an inconclusive detector, no provenance, and no second source or official update, the claim is still unverified.",
      },
      contradicted: {
        heading: "Not contradicted — missing proof is not a refutation",
        body: "Missing Content Credentials and an inconclusive 51% detector score do not prove the photo is fake. Without an official denial or conflicting evidence, the honest call is unverified.",
      },
      unverified: {
        heading: "Right call — unverified, so pause before sharing",
        body: "File checks are inconclusive and no independent source or agency alert has confirmed or refuted the report yet. Pausing until reliable corroboration arrives avoids spreading an unconfirmed rumor.",
      },
    },
  },
];

export function ClaimInspectorLab() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [revealed, setRevealed] = useState<
    Record<string, Partial<Record<CheckLayerId, boolean>>>
  >({});
  const [selectedVerdicts, setSelectedVerdicts] = useState<
    Record<string, VerdictId | undefined>
  >({});
  const feedbackId = useId();

  const currentCase = CASES[caseIndex];
  const caseRevealed = revealed[currentCase.id] ?? {};
  const chosenVerdict = selectedVerdicts[currentCase.id];

  const solvedCount = CASES.filter(
    (c) => selectedVerdicts[c.id] === c.correctVerdict,
  ).length;

  const toggleCheck = (layer: CheckLayerId) => {
    setRevealed((prev) => ({
      ...prev,
      [currentCase.id]: {
        ...prev[currentCase.id],
        [layer]: !prev[currentCase.id]?.[layer],
      },
    }));
  };

  const selectVerdict = (verdict: VerdictId) => {
    setSelectedVerdicts((prev) => ({
      ...prev,
      [currentCase.id]: verdict,
    }));
  };

  const handleReset = () => {
    setCaseIndex(0);
    setRevealed({});
    setSelectedVerdicts({});
  };

  const revealedLayers = CHECK_ORDER.filter((item) => caseRevealed[item.id]);
  const isCorrect =
    chosenVerdict !== undefined && chosenVerdict === currentCase.correctVerdict;
  const activeFeedback =
    chosenVerdict !== undefined ? currentCase.feedback[chosenVerdict] : null;

  return (
    <div className={styles.lab}>
      <div className={styles.labHeader}>
        <p className={styles.labTitle}>Claim &amp; Evidence Path Inspector</p>
        <span className={styles.progressBadge}>
          Cases solved: {solvedCount} of {CASES.length}
        </span>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Choose a claim case"
      >
        {CASES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={styles.tabBtn}
            aria-pressed={idx === caseIndex}
            onClick={() => setCaseIndex(idx)}
          >
            {item.tabLabel}
          </button>
        ))}
      </div>

      <div className={styles.postCard}>
        <div className={styles.postMeta}>
          <span className={styles.postHandle}>{currentCase.handle}</span>
          <span>{currentCase.postedAgo}</span>
        </div>
        <p className={styles.postClaim}>&ldquo;{currentCase.claim}&rdquo;</p>
        <p className={styles.postAsset}>{currentCase.assetNote}</p>
      </div>

      <div className={styles.stepGroup}>
        <p className={styles.groupLabel}>
          Step 1 — Inspect the evidence layers (click each check to reveal it):
        </p>
        <div
          className={styles.checkRow}
          role="group"
          aria-label="Evidence layers to inspect"
        >
          {CHECK_ORDER.map((layer) => (
            <button
              key={layer.id}
              type="button"
              className={styles.checkBtn}
              aria-pressed={Boolean(caseRevealed[layer.id])}
              onClick={() => toggleCheck(layer.id)}
            >
              {layer.label}
            </button>
          ))}
        </div>

        <div className={styles.evidenceGrid}>
          {revealedLayers.length === 0 ? (
            <p className={styles.evidenceEmpty}>
              No checks opened yet. Inspect the pattern detector, provenance,
              and outside evidence above before choosing a verdict.
            </p>
          ) : (
            revealedLayers.map((layer) => {
              const info = currentCase.checks[layer.id];
              return (
                <div
                  key={layer.id}
                  className={styles.evidenceCard}
                  data-kind={info.kind}
                >
                  <p className={styles.evidenceHeading}>{info.label}</p>
                  <p className={styles.evidenceBody}>{info.detail}</p>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className={styles.stepGroup}>
        <p className={styles.groupLabel}>
          Step 2 — Assess this claim based on the evidence path:
        </p>
        <div
          className={styles.verdictList}
          role="group"
          aria-label="Claim assessment verdicts"
          aria-describedby={feedbackId}
        >
          {VERDICT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={styles.verdictBtn}
              aria-pressed={chosenVerdict === opt.id}
              onClick={() => selectVerdict(opt.id)}
            >
              <span className={styles.verdictTitle}>{opt.title}</span>
              <span className={styles.verdictHint}>{opt.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        id={feedbackId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={styles.feedbackBox}
        data-quality={
          activeFeedback ? (isCorrect ? "good" : "weak") : undefined
        }
      >
        {activeFeedback ? (
          <>
            <p className={styles.feedbackLabel}>{activeFeedback.heading}</p>
            <p className={styles.feedbackBody}>{activeFeedback.body}</p>
          </>
        ) : (
          <p className={styles.feedbackBody}>
            Choose Supported, Contradicted, or Unverified to check your
            assessment for this case.
          </p>
        )}
      </div>

      <div className={styles.logCard}>
        <div className={styles.logHeader}>
          <h3>Case assessment log</h3>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={handleReset}
          >
            Reset lab
          </button>
        </div>
        <ul className={styles.logList}>
          {CASES.map((item) => {
            const pick = selectedVerdicts[item.id];
            const solved = pick === item.correctVerdict;
            return (
              <li key={item.id} className={styles.logItem}>
                <span>{item.tabLabel}</span>
                <span className={styles.statusTag}>
                  {pick === undefined
                    ? "Not assessed"
                    : solved
                      ? `Solved · ${pick}`
                      : `Revisit · chose ${pick}`}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className={styles.disclosure}>
        All posts, accounts, detector scores, and alerts in this lab are
        fictional examples illustrating how verification layers behave—scores
        are tool-specific and not from a live detector.
      </p>
    </div>
  );
}
