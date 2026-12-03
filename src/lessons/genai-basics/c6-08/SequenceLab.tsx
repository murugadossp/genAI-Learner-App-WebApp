"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  PRESET_CAT_CHASES_DOG,
  PRESET_DOG_CHASES_CAT,
  SOUND_ORDERS,
  STEPPER_SENTENCES,
  countBagOfWords,
  describeArrangement,
  stepNote,
  toyClueStrength,
  type LengthMode,
  type SoundOrderKey,
} from "./sequenceLabData";
import styles from "./lesson.module.css";

type LabTab = "order" | "stepper";

const SHUFFLE_CYCLES: string[][] = [
  ["chased", "the", "dog", "cat", "The"],
  ["cat", "The", "dog", "the", "chased"],
  ["The", "dog", "the", "cat", "chased"],
  ["chased", "cat", "the", "The", "dog"],
];

export function SequenceLab() {
  const [activeTab, setActiveTab] = useState<LabTab>("order");
  const [words, setWords] = useState<string[]>(PRESET_DOG_CHASES_CAT);
  const [shuffleIndex, setShuffleIndex] = useState(0);
  const [soundOrder, setSoundOrder] = useState<SoundOrderKey>("pat");

  const [lengthMode, setLengthMode] = useState<LengthMode>("short");
  const [step, setStep] = useState(0);
  const [announcement, setAnnouncement] = useState("");

  const orderTabRef = useRef<HTMLButtonElement>(null);
  const stepperTabRef = useRef<HTMLButtonElement>(null);
  const leftMoveRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rightMoveRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const stepperResetRef = useRef<HTMLButtonElement>(null);

  const bagCounts = countBagOfWords(words);
  const arrangement = describeArrangement(words);
  const soundData = SOUND_ORDERS[soundOrder];

  const stepperData = STEPPER_SENTENCES[lengthMode];
  const totalSteps = stepperData.words.length;
  const clue = toyClueStrength(step);

  const isPresetA = words.join(" ").toLowerCase() === "the dog chased the cat";
  const isPresetB = words.join(" ").toLowerCase() === "the cat chased the dog";

  function applyPreset(nextWords: string[], label: string) {
    setWords([...nextWords]);
    setAnnouncement(`${label}. ${describeArrangement(nextWords).summary}`);
  }

  function shuffleWords() {
    let nextIdx = shuffleIndex % SHUFFLE_CYCLES.length;
    let candidate = SHUFFLE_CYCLES[nextIdx];
    if (candidate.join(" ") === words.join(" ")) {
      nextIdx = (nextIdx + 1) % SHUFFLE_CYCLES.length;
      candidate = SHUFFLE_CYCLES[nextIdx];
    }
    setShuffleIndex(nextIdx + 1);
    setWords([...candidate]);
    setAnnouncement(
      `Shuffled words to "${candidate.join(" ")}". ${describeArrangement(candidate).summary}`,
    );
  }

  function switchTab(nextTab: LabTab, moveFocus = false) {
    setActiveTab(nextTab);
    setAnnouncement(
      nextTab === "order"
        ? "Showing Word and sound order mode."
        : "Showing Carry-forward stepper mode.",
    );
    if (moveFocus) {
      (nextTab === "order" ? orderTabRef : stepperTabRef).current?.focus();
    }
  }

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentTab: LabTab,
  ) {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    event.preventDefault();
    if (event.key === "Home") {
      switchTab("order", true);
      return;
    }
    if (event.key === "End") {
      switchTab("stepper", true);
      return;
    }
    switchTab(currentTab === "order" ? "stepper" : "order", true);
  }

  function moveWord(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= words.length) return;
    const movedWord = words[index];
    const next = [...words];
    [next[index], next[target]] = [next[target], next[index]];
    flushSync(() => {
      setWords(next);
      setAnnouncement(
        `Moved "${movedWord}" to step ${target + 1}. ${describeArrangement(next).summary}`,
      );
    });
    const preferLeft = delta === -1 ? target > 0 : target === next.length - 1;
    const nextFocus = preferLeft
      ? leftMoveRefs.current[target]
      : rightMoveRefs.current[target];
    nextFocus?.focus();
  }

  function resetOrderTab() {
    setWords([...PRESET_DOG_CHASES_CAT]);
    setShuffleIndex(0);
    setSoundOrder("pat");
    setAnnouncement(
      'Reset word order to "The dog chased the cat" and sound order to "pat".',
    );
  }

  function switchLengthMode(mode: LengthMode) {
    setLengthMode(mode);
    setStep(0);
    setAnnouncement(
      `Switched to ${STEPPER_SENTENCES[mode].label} and reset to Start state.`,
    );
  }

  function advanceStep() {
    if (step >= totalSteps) return;
    const next = step + 1;
    if (next >= totalSteps) {
      flushSync(() => {
        setStep(next);
        setAnnouncement(stepNote(lengthMode, next));
      });
      stepperResetRef.current?.focus();
      return;
    }
    setStep(next);
    setAnnouncement(stepNote(lengthMode, next));
  }

  function runToEnd() {
    flushSync(() => {
      setStep(totalSteps);
      setAnnouncement(stepNote(lengthMode, totalSteps));
    });
    stepperResetRef.current?.focus();
  }

  function resetStepper() {
    setStep(0);
    setAnnouncement("Reset carry-forward stepper to Start state.");
  }

  return (
    <div className="lab" data-testid="sequence-lab">
      <div className="lab-head">
        <strong>01 / Sequence &amp; carry-forward lab</strong>
        <div
          className={styles.tabRow}
          role="tablist"
          aria-label="Sequence lab modes"
        >
          <button
            ref={orderTabRef}
            type="button"
            role="tab"
            id="tab-order"
            tabIndex={activeTab === "order" ? 0 : -1}
            aria-selected={activeTab === "order"}
            aria-controls="panel-order"
            className={styles.tabBtn}
            onClick={() => switchTab("order")}
            onKeyDown={(e) => handleTabKeyDown(e, "order")}
          >
            Word &amp; sound order
          </button>
          <button
            ref={stepperTabRef}
            type="button"
            role="tab"
            id="tab-stepper"
            tabIndex={activeTab === "stepper" ? 0 : -1}
            aria-selected={activeTab === "stepper"}
            aria-controls="panel-stepper"
            className={styles.tabBtn}
            onClick={() => switchTab("stepper")}
            onKeyDown={(e) => handleTabKeyDown(e, "stepper")}
          >
            Carry-forward stepper
          </button>
        </div>
      </div>

      <div className="lab-body">
        <div
          id="panel-order"
          role="tabpanel"
          aria-labelledby="tab-order"
          tabIndex={0}
          hidden={activeTab !== "order"}
          className={styles.labPanel}
        >
          <div className={styles.controlBar}>
            <div className={styles.presetGroup} aria-label="Sentence presets">
              <button
                type="button"
                className={styles.presetBtn}
                aria-pressed={isPresetA}
                onClick={() =>
                  applyPreset(
                    PRESET_DOG_CHASES_CAT,
                    'Preset A: "The dog chased the cat"',
                  )
                }
              >
                The dog chased the cat
              </button>
              <button
                type="button"
                className={styles.presetBtn}
                aria-pressed={isPresetB}
                onClick={() =>
                  applyPreset(
                    PRESET_CAT_CHASES_DOG,
                    'Preset B: "The cat chased the dog"',
                  )
                }
              >
                The cat chased the dog
              </button>
            </div>
            <div className={styles.actionGroup}>
              <button
                type="button"
                className="button small"
                onClick={shuffleWords}
              >
                Shuffle words
              </button>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={resetOrderTab}
              >
                Reset
              </button>
            </div>
          </div>

          <div className={styles.wordStrip} aria-label="Reorder sentence words">
            {words.map((word, index) => (
              <div className={styles.wordTile} key={index}>
                <span className={styles.wordStep}>Step {index + 1}</span>
                <strong className={styles.wordText}>{word}</strong>
                <div className={styles.wordMoveRow}>
                  <button
                    ref={(el) => {
                      leftMoveRefs.current[index] = el;
                    }}
                    type="button"
                    className={styles.moveBtn}
                    aria-label={`Move word ${index + 1} (${word}) left`}
                    disabled={index === 0}
                    onClick={() => moveWord(index, -1)}
                  >
                    ←
                  </button>
                  <button
                    ref={(el) => {
                      rightMoveRefs.current[index] = el;
                    }}
                    type="button"
                    className={styles.moveBtn}
                    aria-label={`Move word ${index + 1} (${word}) right`}
                    disabled={index === words.length - 1}
                    onClick={() => moveWord(index, 1)}
                  >
                    →
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.compareCard}>
              <span className="eyebrow">Bag of words (counts only)</span>
              <p className={styles.cardHint}>
                Ignores step order. These four counts stay identical across
                every arrangement.
              </p>
              <ul className={styles.countList}>
                {bagCounts.map((item) => (
                  <li className={styles.countChip} key={item.word}>
                    <span>{item.word}:</span>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`${styles.compareCard} ${
                arrangement.status === "preset-a"
                  ? styles.cardMatchA
                  : arrangement.status === "preset-b"
                    ? styles.cardMatchB
                    : ""
              }`}
            >
              <span className="eyebrow">Ordered reading</span>
              <p
                className={styles.orderedSentence}
                data-testid="ordered-sentence"
              >
                {words.join(" ")}
              </p>
              <p
                className={styles.meaningSummary}
                data-testid="ordered-summary"
              >
                {arrangement.summary}
              </p>
            </div>
          </div>

          <div className={styles.soundBox}>
            <div className={styles.soundHeader}>
              <span className="eyebrow">Sound order in speech</span>
              <div className={styles.presetGroup} aria-label="Sound order">
                {(["pat", "tap"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={styles.presetBtn}
                    aria-pressed={soundOrder === key}
                    onClick={() => {
                      setSoundOrder(key);
                      setAnnouncement(SOUND_ORDERS[key].note);
                    }}
                  >
                    {SOUND_ORDERS[key].label}
                  </button>
                ))}
              </div>
            </div>
            <div
              className={styles.soundStrip}
              aria-label="Ordered speech sounds"
            >
              {soundData.sounds.map((sound, i) => (
                <span className={styles.soundChip} key={`${sound}-${i}`}>
                  {i + 1}: &ldquo;{sound}&rdquo;
                </span>
              ))}
              <span className={styles.soundArrow} aria-hidden="true">
                →
              </span>
              <strong className={styles.soundResult} data-testid="sound-word">
                &ldquo;{soundData.word}&rdquo;
              </strong>
            </div>
            <p className={styles.cardHint}>{soundData.note}</p>
          </div>
        </div>

        <div
          id="panel-stepper"
          role="tabpanel"
          aria-labelledby="tab-stepper"
          tabIndex={0}
          hidden={activeTab !== "stepper"}
          className={styles.labPanel}
        >
          <p className={styles.toyDisclosure}>
            <strong>Fixed-size toy summary</strong> — illustrative rules, not a
            trained RNN or LLM. At update 2 (&ldquo;dog&rdquo;), the toy clue
            starts at 100% and keeps 75% at each update after that.
          </p>

          <div className={styles.controlBar}>
            <div className={styles.presetGroup} aria-label="Sentence length">
              {(["short", "long"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={styles.presetBtn}
                  aria-pressed={lengthMode === mode}
                  onClick={() => switchLengthMode(mode)}
                >
                  {STEPPER_SENTENCES[mode].label}
                </button>
              ))}
            </div>
            <div className={styles.actionGroup}>
              <button
                type="button"
                className="button small"
                disabled={step >= totalSteps}
                onClick={advanceStep}
              >
                Step forward
              </button>
              <button
                type="button"
                className={styles.presetBtn}
                disabled={step >= totalSteps}
                onClick={runToEnd}
              >
                Run to end
              </button>
              <button
                ref={stepperResetRef}
                type="button"
                className={styles.resetBtn}
                onClick={resetStepper}
              >
                Reset
              </button>
            </div>
          </div>

          <div className={styles.stepChain} aria-label="Sentence step chain">
            {stepperData.words.map((word, idx) => {
              const wordStep = idx + 1;
              const isDone = wordStep < step;
              const isCurrent = wordStep === step;
              const isTarget = wordStep === stepperData.chasedStep;
              return (
                <span
                  key={`${word}-${wordStep}`}
                  className={`${styles.chainChip} ${
                    isCurrent
                      ? styles.chainCurrent
                      : isDone
                        ? styles.chainDone
                        : ""
                  } ${isTarget ? styles.chainTarget : ""}`}
                >
                  <small>{wordStep}</small> {word}
                </span>
              );
            })}
          </div>

          <div className={styles.metricsGrid}>
            <div className={styles.metricCard}>
              <span className="eyebrow">Sequential updates run</span>
              <strong className={styles.metricValue} data-testid="wait-count">
                {step} of {totalSteps}
              </strong>
              <p className={styles.cardHint}>
                {step === 0
                  ? "Start state holds zeros before update 1 runs; update 1 will start the sequential chain."
                  : step === totalSteps
                    ? `All ${totalSteps} updates in this sequence finished one after another.`
                    : `Update ${step + 1} in this sequence waits for update ${step} to pass its hidden state.`}
              </p>
            </div>

            <div className={styles.metricCard}>
              <span className="eyebrow">
                Toy clue strength for &ldquo;dog&rdquo;
              </span>
              <strong
                className={styles.metricValue}
                data-testid="clue-strength"
              >
                {clue === null ? "—" : `${clue}%`}
              </strong>
              <div className="bar" aria-hidden="true">
                <span style={{ width: `${clue ?? 0}%` }} />
              </div>
              <p className={styles.cardHint} data-testid="step-note">
                {stepNote(lengthMode, step)}
              </p>
            </div>
          </div>
        </div>

        <div
          className="visually-hidden"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {announcement}
        </div>
      </div>
    </div>
  );
}
