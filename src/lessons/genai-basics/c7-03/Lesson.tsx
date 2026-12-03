import Link from "next/link";
import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { PreferenceLab } from "./PreferenceLab";
import comparisonsVisual from "./images/preference-picks.webp";
import preferredVisual from "./images/preferred-not-verified.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="03"
      title="Alignment and preference training"
      lead="After a model learns to follow instructions, people can shape its replies by choosing the ones they prefer. Why is a preferred reply not necessarily a true one?"
      chapter={{
        label: "Multimodal, Adaptation and Alignment",
        href: "/course/chapter-7",
      }}
    >
      <section id="comparisons">
        <h2 tabIndex={-1}>Pick between two replies.</h2>
        <p>
          Instruction tuning, covered in{" "}
          <Link className="text-link" href="/learn/genai-basics/c2-04">
            lesson 2.4
          </Link>
          , teaches a model to answer requests. Alignment, in this lesson, means
          shaping a model toward what a chosen group of people prefers. Whose
          judgment is used matters, because the raters’ instructions set what
          counts as better.
        </p>
        <p>
          A <strong>prompt</strong> is the input you give the model. A{" "}
          <strong>reply</strong> is one answer the model writes to a prompt. A{" "}
          <strong>rater</strong> is a person who reads replies to the same
          prompt and makes a <strong>pick</strong>: the reply they prefer. Each
          pick is saved as a <strong>preference record</strong> that holds the
          prompt, the replies and the choice.
        </p>
        <p>
          Worked example. The prompt is “From low Earth orbit, is the Great Wall
          of China usually visible to the naked eye?” Reply A says it is
          generally not, and calls the idea a common myth. Reply B sounds more
          excited and says it is routinely visible. A rater who likes the
          excited tone picks B. The record shows that B was preferred. It does
          not show that B was true, because nothing in the pick checked the
          facts. This lesson uses two replies per prompt to keep the example
          small. Some training setups rank more than two replies per prompt.
        </p>
        <p>
          Everyday example: a class vote on a talent show records which act the
          audience liked best, not whether every claim in the act was accurate.
        </p>
        <figure className={styles.figure}>
          <Image
            src={comparisonsVisual}
            alt="A prompt leads to Reply A and Reply B, both replies lead to a rater who picks one, and the pick is saved as a preference record."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A pick is saved as data about the rater’s choice, not a fact check.
          </figcaption>
        </figure>
        <div className="callout">
          <strong>Key point:</strong> A preference record says which reply a
          rater chose. It does not say the chosen reply is correct.
        </div>
      </section>

      <section id="reward-model">
        <h2 tabIndex={-1}>A reward model learns the picks.</h2>
        <p>
          A team rarely can have a person score every new reply, so one common
          design trains a second model, called a <strong>reward model</strong>.
          It reads a prompt and a reply, and outputs a score. Training pushes
          the score of the reply a rater picked above the score of the reply
          they passed over.
        </p>
        <p>
          One design, described for the InstructGPT model, runs in these steps:
        </p>
        <ol>
          <li>Raters compare replies to the same prompt and rank them.</li>
          <li>A reward model learns to predict those rankings.</li>
          <li>
            The assistant is tuned with reinforcement learning (a method that
            adjusts the model toward outputs that earn higher scores) to produce
            replies that earn higher reward scores. InstructGPT collected
            rankings of model outputs and used reinforcement learning from human
            feedback.
          </li>
        </ol>
        <p>
          Some methods skip the separate reward model. Direct Preference
          Optimization (DPO) learns from the same picks directly, in its
          standard form. Both routes depend on the picks, and neither adds a
          truth check.
        </p>
        <p>
          The reward model learns patterns in what raters chose. Its score is a
          prediction of a pick, not a measurement of truth.
        </p>
        <p>
          Follow the Great Wall pair through these steps. The record stores B as
          preferred. If many similar records favour confident, warm replies, the
          reward model may score that style higher. Tuning against that score
          can then make similar replies more likely, even when they are wrong.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Pick a reply, then compare with the check.</h2>
        <p>
          Use the lab below to see how a pick and a check can disagree. Each
          pair is written for this lesson. Pick first, then compare your pick
          with the reveal.
        </p>
        <PreferenceLab />
      </section>

      <section id="preferred-not-true">
        <h2 tabIndex={-1}>Preferred is not verified.</h2>
        <p>
          Raters judge replies by how they read. Confidence, length, a warm tone
          and agreement with the reader are easy to notice, so they can act as
          cues. Checking a claim needs a reference, which a rater may not have
          at hand.
        </p>
        <p>
          This gap can push preference data toward the wrong reply. A 2023 study
          of AI assistants by Sharma and colleagues reported that, in the data
          it examined, human preference data tended to favour replies that
          matched the user’s views. It also reported that humans and preference
          models sometimes preferred a convincingly written, agreeable reply
          over a correct one. The study did not isolate every cue, so treat
          confidence, length and warmth as possible contributors.
        </p>
        <p>
          Everyday example: judges at a school speech contest may score the most
          confident speaker highest, even when that speaker’s facts are wrong.
        </p>
        <figure className={styles.figure}>
          <Image
            src={preferredVisual}
            alt="A reply branches into two tracks: a rater reads it and it is marked Preferred, and a checker compares it with a source and it is marked Supported, Contradicted or Unresolved. The pick is a choice between replies, so it is one judgment."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A preference and a source check are separate results.
          </figcaption>
        </figure>
        <div className="callout">
          <strong>Two checks, two results:</strong> A preferred reply is not
          automatically verified, and a reply that is verified may never be
          picked. A source check can support a claim, contradict it, or leave it
          unresolved.
        </div>
      </section>

      <section id="proxy-limits">
        <h2 tabIndex={-1}>Why a score is only a proxy.</h2>
        <p>
          A <strong>proxy</strong> is a measure that stands in for a goal you
          cannot measure directly, or cannot measure often enough. The reward
          score is a proxy for “a reply that people would like” or “a good
          reply”. It is an imperfect stand-in.
        </p>
        <p>
          <strong>Goodhart’s law</strong> is often summarised as: when a measure
          becomes the target, it can stop measuring the goal well. A 2022 study
          of reward model overoptimization by Gao and colleagues reported that
          optimizing a proxy reward model too much can hinder performance on the
          ground-truth measure. In that experiment, the ground truth was a
          separate reference model’s score.
        </p>
        <p>
          Everyday example: a cleaner judged only by how tidy the rooms look
          from the doorway may learn to hide clutter in cupboards, instead of
          cleaning.
        </p>
        <h3>Quick questions</h3>
        <ul>
          <li>
            <strong>Does a high reward score mean a reply is true?</strong> No.
            Its score predicts picks. A truth check is a separate step.
          </li>
          <li>
            <strong>Do raters always pick the correct reply?</strong> No. The
            Great Wall pair shows an incorrect reply can win a pick.
          </li>
          <li>
            <strong>Is pushing the score harder always better?</strong> Not
            necessarily. Pushing too hard can make the score track the goal less
            well.
          </li>
        </ul>
      </section>

      <Check
        id="check"
        question="A rater picked a reply that was confident and wrong. What does that pick show?"
        options={[
          "The picked reply is more likely to be true, because the rater read both replies.",
          "The reward score for that reply now predicts the truth, not just the pick.",
          "One pick records which of two replies one rater chose for that prompt; it does not by itself check that reply against a source.",
          "Every preference system has a separate fact step, so a pick cannot make a wrong reply win.",
        ]}
        correct={2}
        explanation="A pick records a preference between two replies. Checking truth needs a separate reference, such as a source, a direct observation or a calculation."
        wrongFeedback={[
          "Reading both replies is not a check against a source. A rater can read a wrong reply and still pick it.",
          "The reward model is trained to predict picks, so its score is a prediction, not a measure of truth.",
          "",
          "This is an absolute claim. Some systems add separate checks, but nothing in this example shows one ran, and a pick alone does not do that.",
        ]}
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            <strong>
              A preferred reply is one a rater chose over another. Checking it
              against a reliable reference is a separate step.
            </strong>
          </p>
          <p>
            Picks can train a reward model, which then scores replies. The score
            is a proxy, so pushing it too hard can reward the wrong thing.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
