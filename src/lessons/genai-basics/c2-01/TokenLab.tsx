"use client";
import { useState } from "react";
import { loadTokenizer, type Token, type Tokenize } from "./tokenizer";
import styles from "./lesson.module.css";

// Real o200k_base output, saved so the lab works before the tokenizer loads.
const START_TEXT = "A playful model learns patterns.";
const START_TOKENS: Token[] = [
  { id: 32, text: "A" },
  { id: 80348, text: " playful" },
  { id: 2359, text: " model" },
  { id: 72262, text: " learns" },
  { id: 18587, text: " patterns" },
  { id: 13, text: "." },
];

const MARKS: Record<string, string> = { " ": "·", "\n": "↵", "\t": "→" };

// Makes the spaces, new lines and tabs in a token visible, and labels tokens
// that hold only part of a character.
function TokenText({ text }: { text: string }) {
  if (text.includes("\uFFFD")) return <span className={styles.mark}>byte</span>;
  return text.split(/([ \n\t])/).map((part, i) =>
    MARKS[part] ? (
      <span className={styles.mark} key={i}>
        {MARKS[part]}
      </span>
    ) : (
      part
    ),
  );
}

export function TokenLab() {
  const [text, setText] = useState(START_TEXT);
  const [tokenize, setTokenize] = useState<Tokenize | null>(null);
  const [failed, setFailed] = useState(false);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const tokens =
    text === ""
      ? []
      : text === START_TEXT
        ? START_TOKENS
        : tokenize
          ? tokenize(text)
          : null;

  const load = () => {
    if (tokenize) return;
    setFailed(false);
    loadTokenizer().then(
      (ready) => setTokenize(() => ready),
      () => setFailed(true),
    );
  };

  return (
    <div className="lab">
      <div className="lab-head">
        <strong>01 / A real tokenizer</strong>
        <span className="pill">o200k_base</span>
      </div>
      <div className="lab-body">
        <label htmlFor="token-input">
          <strong>Your text</strong>
        </label>
        <textarea
          id="token-input"
          className="lab-input"
          maxLength={240}
          value={text}
          onFocus={load}
          onChange={(e) => {
            setText(e.target.value);
            load();
          }}
          rows={3}
        />
        <div className="lab-counts">
          <span>
            <strong>{words}</strong> whitespace-separated words
          </span>
          <span>
            <strong>{tokens ? tokens.length : "…"}</strong> tokens
          </span>
        </div>
        <div className="token-pieces">
          {tokens?.length ? (
            tokens.map((token, i) => (
              <span className={`token-piece ${styles.token}`} key={i}>
                <span>
                  <TokenText text={token.text} />
                </span>
                <small>{token.id}</small>
              </span>
            ))
          ) : (
            <span className="muted">
              {tokens
                ? "Enter text to see tokens."
                : failed
                  ? "The tokenizer didn’t load. Check your connection and keep typing to retry."
                  : "Loading the tokenizer…"}
            </span>
          )}
        </div>
        <p className="micro lab-disclosure">
          Real output from o200k_base, the tokenizer behind OpenAI models such
          as GPT-4o. The number under each token is its ID, “·” marks a space,
          “↵” a new line and “→” a tab, and “byte” marks a token that holds only
          part of a character. Other models use other tokenizers and split
          differently.
        </p>
      </div>
    </div>
  );
}
