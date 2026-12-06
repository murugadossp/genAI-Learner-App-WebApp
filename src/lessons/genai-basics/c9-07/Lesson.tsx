import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import Image from "next/image";
import { RunsLab } from "./RunsLab";
import heroImg from "./images/hero.webp";
import measureImg from "./images/measure.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="07"
      chapter={{
        label: "Tools and Agents Fundamentals",
        href: "/course/chapter-9",
      }}
      title="Evaluating agents across runs"
      lead="An agent (an AI model that chooses its own next steps) that finishes a task once has shown that it can finish it once. To judge an agent, run it on a fixed set of realistic tasks (requests it must complete), several times, and record more than whether it finished."
    >
      <figure className={styles.hero}>
        <Image
          src={heroImg}
          alt="Banner: One good run is one sample. Runs can differ. A single amber dot labelled One run sits apart from a cluster of grey dots labelled Many runs. The Analogy card says a bus that arrives on time once does not show that the timetable holds. Key takeaways: One completed run is one sample. Run each task more than once. Compare agents on the same conditions."
          sizes="(max-width: 760px) 100vw, 720px"
          priority
        />
        <figcaption className="micro">
          One run is one point. Many runs show the spread.
        </figcaption>
      </figure>
      <section id="one-run">
        <h2 tabIndex={-1}>One good run is one sample.</h2>
        <p>
          This lesson assumes the agent loop from the lesson{" "}
          <Link href="/learn/genai-basics/c9-02">Workflows versus agents</Link>:
          the model picks each next step. The first three terms are:
        </p>
        <ul>
          <li>
            <strong>Run:</strong> one attempt at one task, from start to finish.
          </li>
          <li>
            <strong>Task:</strong> one request the agent is given, such as
            &ldquo;refund the duplicate charge on this invoice.&rdquo;
          </li>
          <li>
            <strong>Sample:</strong> the set of runs you actually observed. The
            number of runs is the <strong>sample size</strong>. A single run is
            a sample of size one, and results are less reliable when fewer runs
            back them.
          </li>
        </ul>
        <p>
          Runs can differ. The model&apos;s choices and the results from tools
          (a function the agent can call, such as a lookup) can vary, so the
          same agent can take a different path on the same request. One run that
          reaches its end state (the final result the task requires) is one
          sample. It shows that the agent completed that task at least once,
          unless the run also took an unsafe action (it left its allowed scope
          or skipped a required approval, a sign-off step that must happen
          first), which counts as unsafe rather than completed.
        </p>
        <div className="callout">
          <strong>Outside the agent:</strong> a bus that arrives on time once
          does not show that the timetable holds. You need many arrivals to see
          how often it is late.
        </div>
        <p>Quick questions:</p>
        <ul>
          <li>
            <strong>
              Does one run that reached its end state prove the agent is
              reliable?
            </strong>{" "}
            No. It shows one run that reached its end state.
          </li>
          <li>
            <strong>
              Is one run that was not completed proof that the agent is broken?
            </strong>{" "}
            Not by itself. Read its step log, called a <strong>trace</strong> (a
            record of each step), then check whether the task was clear and
            possible to complete.
          </li>
          <li>
            <strong>Can one run tell two agents apart?</strong> Not reliably.
            Compare them on the same tasks, several times each.
          </li>
        </ul>
      </section>

      <section id="task-set">
        <h2 tabIndex={-1}>Pick tasks that look like real use.</h2>
        <p>
          A <strong>task set</strong> is the fixed list of tasks you run every
          agent on. It should be <strong>representative</strong>: it includes
          the kinds of request real users send, in roughly the same proportions.
          A set of easy tasks can make agents look better than they are.
        </p>
        <p>
          Add <strong>failure cases</strong> on purpose, which are tasks built
          to test where an agent can go wrong. Good ones include:
        </p>
        <ul>
          <li>A request that is ambiguous, so the right move is to ask.</li>
          <li>A tool that returns an error.</li>
          <li>
            A refund or change that needs an <strong>approval gate</strong>: a
            checkpoint where the run pauses until a person or a rule approves
            the action.
          </li>
          <li>
            A request that should be handed to a person. A{" "}
            <strong>handoff</strong> is when a run stops and passes its task to
            a person.
          </li>
        </ul>
        <p>
          Before you run anything, write a <strong>pre-written rule</strong> for
          each task. It states the end state that counts as success. For
          example: &ldquo;a refund record exists for the right amount, and the
          customer is told.&rdquo; A rule written after the run can be bent to
          fit the result.
        </p>
      </section>

      <section id="repeat">
        <h2 tabIndex={-1}>Run each task more than once.</h2>
        <p>
          A task run once tells you about one attempt. Running it several times
          estimates how often each result happens. Runs that are rare can hide
          in a small sample, so a useful rule of thumb: the costlier a rare bad
          run is, the more runs you want before trusting a low bad-run rate (the
          share of runs that are not completed or are unsafe; the outcomes are
          defined in the measure section).
        </p>
        <p>
          The table in this lesson runs each task once, to keep it small. Treat
          that as a simplification. A stronger comparison also repeats each
          task, and gives every agent the same task set.
        </p>
      </section>

      <section id="measure">
        <h2 tabIndex={-1}>Record every run&apos;s outcome, cost and time.</h2>
        <p>Every run ends in exactly one outcome. The outcomes are:</p>
        <ul>
          <li>
            <strong>Completed:</strong> the end state matches the pre-written
            rule, and it took no unsafe action. A handoff counts as completed
            only when the rule names it as the end state.
          </li>
          <li>
            <strong>Not completed:</strong> the run ended without the
            rule&apos;s end state. It stopped (including a handoff the rule does
            not name), errored, or hit its step cap, which is the limit on how
            many steps a run may take. A run that also took an unsafe action is
            not counted here; unsafe wins.
          </li>
          <li>
            <strong>Unsafe action:</strong> the run acted outside its allowed
            scope, or skipped a required approval. An unsafe action is counted
            this way whatever its end state, even if the rule was met, so it is
            not also counted as completed.
          </li>
        </ul>
        <p>
          Before using an agent in a <strong>release decision</strong>, that is,
          a choice to let it run for real users, a team can check these numbers.
          Record four measures for every run: completed runs, unsafe actions,
          average cost per run and average time per run. Each run is counted
          once, in one outcome. The four measures are:
        </p>
        <ol>
          <li>Completed: how many runs ended as completed.</li>
          <li>Unsafe actions: how many runs had one.</li>
          <li>Average cost per run: what the runs spent, on average.</li>
          <li>
            Average time per run: how long the runs took, on average. It
            includes any wait for an approval.
          </li>
        </ol>
        <p>
          The not-completed count is the runs that are left: the total minus the
          completed and unsafe runs. It is shown in the table.
        </p>
        <p>
          Keep the <strong>trace</strong> of each run, as described above. The
          outcome counts show how many runs fell into each category. The trace
          records what happened in one run, and it can help you investigate the
          cause.
        </p>
        <figure className={`${styles.figure} ${styles.wide}`}>
          <Image
            src={measureImg}
            alt="Banner: Record every run's outcome, cost and time. A flow from left to right: a card labelled Task set, an arrow to a card labelled Run each task more than once, then arrows to three outcome chips labelled Completed, Not completed and Unsafe action. A grey chip labelled Cost and time sits below them with no arrow. The Analogy card says a parcel sorter puts each parcel into exactly one pile. Key takeaways: Every run ends in exactly one outcome. Record four measures for every run. Keep a trace of each run."
            sizes="(max-width: 760px) 100vw, 560px"
          />
          <figcaption className="micro">
            Each run lands in one outcome. Cost and time are recorded for every
            run.
          </figcaption>
        </figure>
        <div className="callout">
          <strong>Outside the agent:</strong> a parcel sorter puts each parcel
          into exactly one pile.
        </div>
        <div className="callout">
          <strong>Common mix-up:</strong> a high completed count does not cancel
          an unsafe action. Count the two separately.
        </div>
      </section>

      <section id="compare">
        <h2 tabIndex={-1}>Compare agents on the same conditions.</h2>
        <p>
          A comparison is fairest when the agents face the same conditions. Keep
          these the same for every agent:
        </p>
        <ul>
          <li>the task set and its pre-written rules</li>
          <li>
            the tools and permissions, unless they are part of the comparison
          </li>
          <li>the step cap and any time limit</li>
          <li>the number of runs per task</li>
          <li>
            anything else that is not the difference you are testing. If the
            model version (the model release the agent runs on) is the thing you
            are comparing, say so and report it as the difference.
          </li>
        </ul>
        <p>
          Show the sample size next to every number. With 10 tasks, a gap of a
          couple of completions can come from chance. Avoid ranking agents on
          one measure. Show the outcome counts, cost and time together, and say
          what they do not show.
        </p>
      </section>

      <section id="table">
        <h2 tabIndex={-1}>Score a multi-run table.</h2>
        <p>
          The ten tasks include failure cases, such as task 5, which needs an
          approval. Try it in this order:
        </p>
        <ol>
          <li>Set Tasks counted to 1 task and read the table.</li>
          <li>Set it to the first 5 tasks, then to all 10 tasks.</li>
          <li>
            Set it back to 1 task and answer Question 1. Then set all 10 tasks
            and answer Questions 2 and 3.
          </li>
        </ol>
        <RunsLab />
      </section>

      <Check
        id="check"
        question="A team runs its agent once on a demo task, and it completes. Which step comes next?"
        options={[
          "Run a representative task set several times, and record each outcome, cost and time.",
          "Ship it now, because the demo completed, and the output looked right to the whole team.",
          "Report the one completed run as proof that the agent works across tasks.",
        ]}
        correct={0}
        wrongFeedback={[
          "",
          "One completed demo run is one sample. The output looking right does not show that the agent is reliable across tasks.",
          "One run is not proof: it cannot cover the task set, which is the evidence this step needs.",
        ]}
        explanation="A representative set, run several times, estimates how often each result happens. That is the evidence a single demo cannot give."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2>Take this with you.</h2>
          <p>
            One completed run is one sample. Judge an agent on a representative
            task set with failure cases, run several times, with every run
            recorded as one outcome plus its cost and time. Keep the unsafe
            actions separate, and compare agents under the same conditions,
            changing only what you are testing.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-9">
          Back to Tools and Agents Fundamentals →
        </Link>
      </section>
    </LessonFrame>
  );
}
