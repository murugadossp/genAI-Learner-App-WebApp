import Link from "next/link";
import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import styles from "./lesson.module.css";
import { SortLab } from "./SortLab";
import memoryImg from "./images/memory-lifetimes.webp";
import planImg from "./images/plan-revision.webp";

export default function Lesson() {
  return (
    <LessonFrame
      number="04"
      chapter={{
        label: "Tools and Agents Fundamentals",
        href: "/course/chapter-9",
      }}
      title="Agent state, memory and planning"
      lead="An agent run holds information in several places. Some of it lasts only as long as the run. Some of it is kept across a pause or crash, or after the run ends. The model's own numbers change through training, not because a run wrote something down."
    >
      <section id="vocabulary">
        <h2 tabIndex={-1}>Who holds what?</h2>
        <p>
          This lesson uses a few terms. Each term is defined here, and it is
          used the same way below.
        </p>
        <ul>
          <li>
            <strong>Agent:</strong> a system in which a model chooses the next
            step while the system runs it.
          </li>
          <li>
            <strong>Run:</strong> one time the system works on a goal, from
            start to stop.
          </li>
          <li>
            <strong>Step:</strong> one action the system runs for the agent.
          </li>
          <li>
            <strong>Result:</strong> what a step returns to the system.
          </li>
        </ul>
        <p>
          Some words used below: a <strong>model</strong> is the trained AI
          system. A <strong>store</strong> is a place outside the run where
          information is kept. <strong>Working data</strong> is what a run holds
          while it works. A <strong>checkpoint</strong> is a saved snapshot of a
          run&apos;s working data, so the same run can resume.
        </p>
        <p>
          In this lesson, information is sorted into one of four roles. The
          fourth, weights, sits in the model, not in a run's working data:
        </p>
        <ul>
          <li>
            <strong>State:</strong> facts and results the run holds in its
            working data.
          </li>
          <li>
            <strong>Plan:</strong> what the run intends to do next.
          </li>
          <li>
            <strong>Memory:</strong> information saved outside working data. It
            can be a checkpoint for the same run, or a store that later runs
            read.
          </li>
          <li>
            <strong>Weights:</strong> the model&apos;s own numbers.
          </li>
        </ul>
        <p>
          Two questions sort most cases. What kind of information is it? And how
          long does it last? A kitchen gives a rough picture. The ingredients
          set out for one meal are like state: they are used up by the end of
          it. A recipe note kept in a drawer is like memory in a store: it is
          often still there next week. The analogy stops there. Writing a recipe
          note is not the cook&apos;s training, and it does not cover the
          model&apos;s weights.
        </p>
      </section>

      <section id="state">
        <h2 tabIndex={-1}>State: what a run holds while it works.</h2>
        <p>
          Take one contract review run. The goal is to review an uploaded
          contract and produce a decision. The first step extracts the clauses.
          The run then holds that clause list in its working data while it
          works.
        </p>
        <p>
          State is the facts and results held in working data: the clause list
          and the results so far. It is not saved outside the run, unless a
          checkpoint copies it or the run writes it to a store. Without that, it
          ends when the run ends. An everyday example: a shopping list you write
          for one trip and throw away when you get home.
        </p>
      </section>

      <section id="memory">
        <h2 tabIndex={-1}>Memory: information kept outside working data.</h2>
        <p>
          Memory is saved outside working data. It has two lifetimes, and the
          difference matters.
        </p>
        <ul>
          <li>
            <strong>A checkpoint</strong> is a snapshot of working data, often
            saved after each step. If the run pauses to wait for a reviewer, or
            crashes, the same run can resume from the snapshot. A checkpoint is
            normally used by that same run.
          </li>
          <li>
            <strong>A store entry</strong> can carry information to later runs.
            For example, a note &ldquo;this client prefers 30-day payment
            terms&rdquo; can be read by every future review.
          </li>
        </ul>
        <figure className={`${styles.figure} ${styles.wide}`}>
          <Image
            src={memoryImg}
            alt="Diagram titled Agent memory: A checkpoint serves the same run. A store serves later runs. A Run card holds Working data. An orange arrow goes down to Checkpoint (Same run resumes). A green arrow goes down to Store (Later runs read it), and a blue arrow goes from Store to Later run. A dashed arrow labelled Copy in goes from Store back into Working data. Bottom cards: Analogy, a contact saved in your phone stays after you hang up; and Key takeaways."
            sizes="(max-width: 760px) 100vw, 560px"
          />
          <figcaption className="micro">
            A checkpoint serves the same run. A store serves later runs.
          </figcaption>
        </figure>
        <p>
          How long a store keeps an entry depends on the system. A person or the
          system may delete an entry, and the rules vary. Which products store
          memory, and how, varies, and this lesson does not check any particular
          product.
        </p>
        <p>
          A run that reads a stored value can copy it into its working data. The
          copy is state while the run holds it, and it ends with the run. The
          stored entry stays until it is deleted or expires, depending on the
          system.
        </p>
        <div className="callout">
          <strong>Everyday example:</strong> a contact saved in your phone stays
          after you hang up, and a sticky note on your desk stays until you
          throw it away.
        </div>
      </section>

      <section id="plan">
        <h2 tabIndex={-1}>
          A plan: the next steps, revised when results arrive.
        </h2>
        <p>
          Once the clauses are extracted, the run makes a plan: check liability,
          then draft the summary. A plan is the list of steps the run intends to
          take next. It is usually held in working data. Ask: is it what the run
          will do next (a plan), or what the run knows (state)? A list of next
          steps is a plan, even though it sits in working data.
        </p>
        <p>
          Then the run finds that a signature page is missing. That result
          changes the plan: the run&apos;s plan becomes &ldquo;ask for missing
          page&rdquo;. The plan changed because a new result arrived, not
          because the model was retrained.
        </p>
        <figure className={`${styles.figure} ${styles.wide}`}>
          <Image
            src={planImg}
            alt="Diagram titled A plan changes when a result arrives: The next steps change. The model is not retrained. Plan 1 (check liability, then draft summary) leads through a New result arrow to Result (signature page missing), then an arrow leads to Plan 2 (ask for missing page). Bottom cards: Analogy, a cancelled train, you take the next route instead; and Key takeaways."
            sizes="(max-width: 760px) 100vw, 560px"
          />
          <figcaption className="micro">
            A new result can change the plan. The next steps change, and the new
            result is added to what the run holds.
          </figcaption>
        </figure>
        <p>
          A plan can be wrong, and a revised plan can be wrong too. The image
          shows the change only. It does not show that the revision is right.
        </p>
        <div className="callout">
          <strong>Everyday example:</strong> a train is cancelled, so you change
          your itinerary to a bus. Your plan changed. Your knowledge of the city
          did not.
        </div>
      </section>

      <section id="weights">
        <h2 tabIndex={-1}>
          Weights: the model&apos;s numbers, changed by training.
        </h2>
        <p>
          The contract run reads the saved payment-terms note, and it does not
          change the model. The model&apos;s weights are the same before the
          review and after it. A separate training process is what changes them.
        </p>
        <p>
          A store note is not a weight change, even when it changes what a later
          run does. Its effect comes from the information the run reads. An
          everyday example: a spreadsheet&apos;s cell edits do not change the
          spreadsheet program&apos;s code.
        </p>
        <div className="callout">
          <strong>Common mix-up:</strong> &ldquo;the agent remembered this, so
          the model learned it&rdquo; mixes up memory with weights. Memory can
          change what a run reads. Training is what changes weights.
        </div>
      </section>

      <section id="try-it">
        <h2 tabIndex={-1}>Sort five items.</h2>
        <p>Try it in this order:</p>
        <ol>
          <li>
            Read the item and ask: is this a state, a plan, a memory or a
            weight?
          </li>
          <li>Ask: how long does it last?</li>
          <li>
            Choose one answer for each question. You can change any answer.
          </li>
        </ol>
        <SortLab />
      </section>

      <Check
        id="check"
        question="An agent remembers a team's notes between runs. Which statement is right?"
        options={[
          "Remembering the notes means the model was changed during the run.",
          "The note is a new plan, so the model was retrained after the run.",
          "The note is kept in a store; weights change only in training.",
          "The note is a checkpoint, so the model keeps it for the next run.",
        ]}
        correct={2}
        wrongFeedback={[
          "Remembering something is a different thing from changing the model.",
          "Writing a plan is a step in a run. It is not a training step.",
          "",
          "A snapshot lets the same run resume. It does not train the model.",
        ]}
        explanation="The note is kept in a store, so later runs can read it. The model's numbers stay the same unless a separate training process changes them."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2>Take this with you.</h2>
          <p>
            Ask where information is held and how long it lasts. State ends with
            the run unless it is copied out. A copy saved in a checkpoint or a
            store is memory. A plan is the next steps, and it can change when a
            result arrives. Memory is kept outside working data. A checkpoint
            survives a pause or crash of its run, and a store can outlive the
            run. The model&apos;s weights change through training.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-9">
          Back to Chapter 9: Tools and Agents Fundamentals →
        </Link>
      </section>
    </LessonFrame>
  );
}
