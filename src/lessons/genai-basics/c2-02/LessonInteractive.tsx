"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { GenerationLab } from "./GenerationLab";
import meta from "./meta.json";
import generationVisual from "./images/one-token-at-a-time.webp";
import styles from "./lesson.module.css";
const sections = meta.sections.map(({ id, title }) => [id, title]);
function Menu({
  close,
  select,
}: {
  close: () => void;
  select: (id: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="menu-dialog"
      aria-labelledby="app-menu-title"
      onClose={close}
    >
      <div className="dialog-heading">
        <h2 id="app-menu-title">Lesson navigation</h2>
        <button
          onClick={() => ref.current?.close()}
          aria-label="Close navigation"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div className="app-menu-links">
        <Link href="/course/chapter-2">← Learning path</Link>
        {sections.map(([id, title]) => (
          <button key={id} onClick={() => select(id)}>
            {title}
          </button>
        ))}
      </div>
    </dialog>
  );
}
export function LessonInteractive() {
  const [menu, setMenu] = useState(false);
  const menuTrigger = useRef<HTMLElement | null>(null);
  function openMenu(e: React.MouseEvent<HTMLButtonElement>) {
    menuTrigger.current = e.currentTarget;
    setMenu(true);
  }
  function closeMenu() {
    setMenu(false);
    requestAnimationFrame(() => menuTrigger.current?.focus());
  }
  function focusSection(id: string) {
    setMenu(false);
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`#${id} h2`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth" });
    });
  }
  return (
    <div className="reading-lesson">
      <LessonFrame
        embedded
        number="02"
        title="One token at a time."
        lead="A language model doesn’t write an answer all at once. It repeatedly predicts what could come next."
        toolbar={
          <div>
            <button onClick={openMenu}>Course contents</button>
            <button onClick={openMenu}>In this lesson ↓</button>
          </div>
        }
      >
        <section id="idea">
          <h2 tabIndex={-1}>A prediction, then another.</h2>
          <p>
            Imagine the model sees <strong>“The sky is”</strong>. It assigns
            probabilities to possible next tokens. “Blue” might receive a high
            probability, but “clear” or “dark” could also fit. The model
            produces scores over its vocabulary; these become a probability
            distribution.
          </p>
          <p>
            A decoding rule chooses a token. That token is added to the context,
            and the model makes a new prediction using the updated sequence.
            This repeated process is called{" "}
            <strong>autoregressive generation</strong>.
          </p>
          <div className="callout">
            <strong>The key distinction:</strong> a probable continuation is
            text that fits the context. It is not necessarily a true statement
            about the world.
          </div>
          <figure className={styles.figure}>
            <Image
              src={generationVisual}
              alt="The context ‘The sky is’ flows through candidate next tokens, selects ‘blue’, appends it, and loops back to predict again."
              sizes="(min-width: 760px) 720px, 100vw"
            />
            <figcaption className="micro">
              The selected token becomes part of the next context.
            </figcaption>
          </figure>
        </section>
        <section id="experiment">
          <h2 tabIndex={-1}>Watch the context grow.</h2>
          <p>
            Step through a tiny illustrative sequence. Notice that each choice
            changes the context for the next prediction.
          </p>
          <GenerationLab returnLabel="Return to lesson" />
        </section>
        <section id="mechanics">
          <h2 tabIndex={-1}>What the loop is doing.</h2>
          <p>
            In a real system, the model outputs scores called <em>logits</em>. A
            softmax operation converts those scores to probabilities. A decoding
            strategy can choose the highest-probability token or sample from the
            distribution.
          </p>
          <pre>
            <code>{`# Illustrative pseudocode — not executable here
context = tokenize(prompt)
for _ in range(max_new_tokens):
    logits = model(context)
    probabilities = softmax(logits[-1])
    token = sample(probabilities)
    if token == end_token:
        break
    context.append(token)`}</code>
          </pre>
          <p>
            The next call includes the new token. Generating a longer answer
            repeats this loop, subject to stopping rules and context limits. The
            example above omits implementation details such as caching.
          </p>
          <div className="callout">
            <strong>Engineering connection:</strong> streaming exposes this
            incremental generation to the user. Seeing text appear early
            improves perceived responsiveness even while the rest of the answer
            is still being generated.
          </div>
        </section>
        <Check
          id="check"
          title="Likely doesn’t mean verified."
          question="A model assigns a high probability to the next token in a factual claim. What can you conclude?"
          options={[
            "The claim has been checked against a trusted source.",
            "That token is a likely continuation given the model and context.",
            "The model is retrieving an exact sentence from its training data.",
          ]}
          correct={1}
          explanation="The probability reflects a likely continuation, not a fact-check. You still need evidence to verify the claim."
          wrongFeedback={[
            "Prediction alone does not check a trusted source.",
            "",
            "A prediction does not prove that an exact sentence was retrieved from training data.",
          ]}
        />
        <section id="takeaway">
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            Generation is a loop:{" "}
            <strong>predict → choose → append → repeat</strong>. The
            distribution describes possible continuations, and the decoding
            strategy selects among them. Neither step alone verifies a claim.
          </p>
        </section>
      </LessonFrame>
      <nav className="mobile-lesson-bar" aria-label="Lesson sections">
        <button onClick={openMenu}>
          <span aria-hidden="true">☷</span> Contents
        </button>
        <button onClick={openMenu}>
          <span aria-hidden="true">≡</span> Sections
        </button>
        <button
          onClick={() => {
            const next = sections.find(([id]) => {
              const top = document
                .getElementById(id)
                ?.getBoundingClientRect().top;
              return top !== undefined && top > 100;
            });
            if (next) focusSection(next[0]);
          }}
        >
          Next section ↓
        </button>
      </nav>
      {menu && <Menu close={closeMenu} select={focusSection} />}
    </div>
  );
}
