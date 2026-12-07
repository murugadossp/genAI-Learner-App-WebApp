import Image from "next/image";
import three_levers_img from "./images/three-levers.webp";
import gap_img from "./images/gap.webp";
import retrieval_img from "./images/retrieval.webp";
import finetune_img from "./images/finetune.webp";
import combine_img from "./images/combine.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { ScenarioLab } from "./ScenarioLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="10.3"
      chapter={{ label: "Designing AI Features", href: "/course/chapter-10" }}
      title="Prompting, retrieval and fine-tuning"
      lead="When a model gets something wrong, the fix depends on the gap. Some gaps need better instructions, some need current facts, and some need the model to learn a behaviour."
    >
      <section id="three-levers">
        <h2 tabIndex={-1}>Three levers change what a model does.</h2>
        <figure className={styles.figure}>
          <Image
            src={three_levers_img}
            alt="Three cards: prompting with instructions and examples, retrieval that finds relevant text, and fine-tuning trained on example answers."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            The three levers, each with what it changes.
          </figcaption>
        </figure>
        <ul>
          <li>
            <strong>Prompting:</strong> you change the instructions and examples
            sent with each request. Nothing is trained.
          </li>
          <li>
            <strong>Retrieval:</strong> the system finds relevant text when the
            question arrives and adds it to the request. The model is not
            trained.
          </li>
          <li>
            <strong>Fine-tuning:</strong> the model is trained further on
            example answers, so its behaviour changes.
          </li>
        </ul>
        <p>
          Think of a new employee. A briefing tells them what to do. A binder
          gives them the right page for each question. Months of training build
          a skill. The analogy is loose: training a model is not like a person
          learning, and fine-tuning is not always slow.
        </p>
      </section>

      <section id="gap">
        <h2 tabIndex={-1}>Find which gap you have.</h2>
        <figure className={styles.figure}>
          <Image
            src={gap_img}
            alt="A failing answer splits into a knowledge gap for wrong or changing facts, which leads to use retrieval when facts change, and a behaviour gap for facts already given with wrong format, tone or use, which leads to start with the prompt."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Changing or too-long facts point to retrieval; facts already given,
            with a wrong format, point to the prompt.
          </figcaption>
        </figure>
        <p>
          The running example is a shop policy assistant. It answers questions
          about the shop&apos;s return policy. The old policy text said:
          non-sale items can be returned within the return window on the order,
          if they are unused; sale items cannot be returned. The current text
          changes only the window, so an answer that quotes the old window is a
          knowledge gap.
        </p>
        <p>Sort each failure into one of two gaps:</p>
        <ul>
          <li>
            <strong>Knowledge gap:</strong> the answer has wrong or missing
            facts, or the facts change. Use retrieval when facts change or are
            too long to put in the prompt.
          </li>
          <li>
            <strong>Behaviour gap:</strong> the facts are right, but the format,
            tone or steps are wrong. Start with the prompt, then consider
            fine-tuning.
          </li>
        </ul>
        <p>
          If the right facts were already in the request and the model still
          misapplied them, that is a behaviour gap. A mix of both points to a
          combination. Everyday example: a new employee who asks for this
          week&apos;s work schedule needs a current document. One who must write
          in the company&apos;s house style needs practice in that style.
        </p>
      </section>

      <section id="prompt-first">
        <h2 tabIndex={-1}>Start with the prompt and keep it for comparison.</h2>
        <p>
          Prompt edits are quick to try and easy to undo. Longer prompts can
          also cost more, when you are billed for the text you send. Add a clear
          instruction and a few example answers. Keep the prompt-only version as
          the starting version for comparison, scored on the same test set
          (representative questions, scored by the same rules), so you can tell
          whether a later change actually helped.
        </p>
      </section>

      <section id="retrieval">
        <h2 tabIndex={-1}>Retrieval supplies changing facts and a source.</h2>
        <figure className={styles.figure}>
          <Image
            src={retrieval_img}
            alt="Four steps: a customer asks a question, the system searches current policy text, matching lines are added to the request, and the answer cites the line used."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            The four retrieval steps, from question to cited answer.
          </figcaption>
        </figure>
        <p>The steps for the policy assistant:</p>
        <ol>
          <li>The customer asks a question.</li>
          <li>
            The system searches the current policy text for matching lines.
          </li>
          <li>Those lines are added to the request.</li>
          <li>
            The model answers from them, and the answer can point to the line it
            used.
          </li>
        </ol>
        <p>
          Retrieval only helps if the right text is found and the source text is
          current. If the search misses the policy line, the model cannot use
          it.
        </p>
      </section>

      <section id="finetune">
        <h2 tabIndex={-1}>Fine-tuning changes behaviour more than facts.</h2>
        <figure className={styles.figure}>
          <Image
            src={finetune_img}
            alt="Example answers go into further training, which changes behaviour such as format, tone and steps. A warning notes that facts are hard to control and update."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Fine-tuning changes behaviour; facts are hard to control and update.
          </figcaption>
        </figure>
        <p>
          Fine-tuning needs example data. OpenAI&apos;s optimisation guide
          suggests starting with 50 or more good examples and a test set.
          Training takes time, and whether it saves money at your volume must be
          measured.
        </p>
        <p>
          Fine-tuning can teach some facts, but it is hard to control which
          facts are learned and to update them later. Retrieval is usually
          easier to keep current. Research on this is narrow, so treat it as a
          direction, not a law.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Match the gap to the lever.</h2>
        <p>
          Pick a scenario. Read the situation, then the best-fit lever and why.
        </p>
        <ScenarioLab />
      </section>

      <section id="combine">
        <h2 tabIndex={-1}>The levers can be combined.</h2>
        <figure className={styles.figure}>
          <Image
            src={combine_img}
            alt="A clear prompt and retrieval feed the replies. A decision asks whether tone or format is still wrong, and a yes branch leads to consider fine-tuning."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Prompt and retrieval first; fine-tuning only if tone or format is
            still wrong.
          </figcaption>
        </figure>
        <p>
          The shop assistant can use a clear prompt and retrieval together. For
          the shop assistant, consider fine-tuning if replies still miss the
          required tone or format after that.
        </p>
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>Does fine-tuning teach the model the new return window?</dt>
          <dd>
            Not reliably. Retrieval can supply the new window when the policy
            text is up to date and the search finds the right passage.
          </dd>
          <dt>Is a prompt with example answers prompting or fine-tuning?</dt>
          <dd>It is prompting, because nothing is trained.</dd>
          <dt>What should I measure first?</dt>
          <dd>
            The prompt-only version, on a test set, so you know what each lever
            adds.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="The new return window takes effect the day it is announced, and answers must use it at once. Retraining takes several days per run. Which lever keeps the answers current?"
        options={[
          "Fine-tune the model again every time the policy changes",
          "Retrieve the current policy text for each question",
          "Write the policy into the prompt once and leave it",
          "Raise the model's temperature (randomness) so answers vary more",
        ]}
        correct={1}
        explanation="The new text takes effect at once, so retrieval supplies the current policy text with each question. Fine-tuning needs a new training run, which takes days. A policy pasted into the prompt goes stale until someone edits it, and temperature controls randomness, not access to facts."
        wrongFeedback={[
          "Fine-tuning learns from its training data, and each update needs a new training run that takes days. It cannot keep up with a change that takes effect at once.",
          "",
          "A policy pasted into the prompt goes stale at the next change, until someone edits it.",
          "Temperature controls how random the output is. It gives the model no access to the current policy.",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <ul>
          <li>
            Prompting sets instructions; retrieval supplies changing facts;
            fine-tuning changes behaviour.
          </li>
          <li>Sort each failure into a knowledge gap or a behaviour gap.</li>
          <li>Start with the prompt, and keep it for comparison.</li>
          <li>
            Retrieval gives the model a passage it can point to; without a
            passage in the request, there is no source text to cite.
          </li>
        </ul>
      </section>
    </LessonFrame>
  );
}
