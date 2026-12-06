import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import agentLoopImg from "./images/agent-loop.webp";
import styles from "./lesson.module.css";
import { LoopLab } from "./LoopLab";

export default function Lesson() {
  return (
    <LessonFrame
      number="03"
      chapter={{
        label: "Tools and Agents Fundamentals",
        href: "/course/chapter-9",
      }}
      title="The agent loop: goals, observations and actions"
      lead="An agent often works in several steps toward a goal. It acts, reads what came back, and decides again. Each result can change the next decision."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Five parts of one loop.</h2>
        <p>
          This lesson uses five terms. Each one is defined here and used the
          same way throughout.
        </p>
        <ul>
          <li>
            <strong>Goal:</strong> the result the user asked for, with
            conditions that say when it is met.
          </li>
          <li>
            <strong>Action:</strong> one thing the system does, such as running
            a <strong>tool</strong>. A tool is a function the system runs on the
            model&apos;s behalf.
          </li>
          <li>
            <strong>Observation:</strong> information the system receives after
            an action, such as a search result or a booking failure message. It
            can be out of date by the time the next decision uses it.
          </li>
          <li>
            <strong>Decision:</strong> the model&apos;s choice of the next
            action.
          </li>
          <li>
            <strong>Stop:</strong> the point where the loop ends. In this
            lesson, that is when the goal is met or a builder&apos;s limit is
            reached.
          </li>
        </ul>
        <p>Each round of the loop runs in this order:</p>
        <ol className={styles.loop} role="list">
          <li>Decide the next action.</li>
          <li>
            Act: carry out the chosen action. In this example, each action is a
            tool call.
          </li>
          <li>Observe the result.</li>
          <li>
            Run the <strong>goal check</strong>: test whether every goal
            condition holds. If the goal is met, or a limit set by the builder
            is reached, the loop stops. Otherwise go back to step 1.
          </li>
        </ol>
        <figure className={styles.figure}>
          <Image
            src={agentLoopImg}
            alt="Diagram titled The agent loop: Check the goal after every result. A soft-blue Goal card reads Book a room for 4 people, 2 to 3 pm, with a screen. Four stage cards run left to right: 1. Decide, 2. Act with search_rooms, 3. Observe with Room 3 free, and 4. Goal check with check and hourglass icons. A No arrow returns from Goal check to Decide. A Yes arrow leads to a green Stop card. Bottom cards: Analogy, a route app reroutes as traffic reports arrive, and stops at the destination; and Key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            One round of the loop: the agent decides, acts, observes, then
            checks the goal. The hourglass stands for the builder&apos;s limit,
            which can also stop the loop.
          </figcaption>
        </figure>
        <p>
          The last lesson showed that a model can choose the next step while a
          system runs. This lesson looks inside that loop, one round at a time.
        </p>
      </section>

      <section id="goal">
        <h2 tabIndex={-1}>Start with a goal you can check.</h2>
        <p>
          Take one request: &ldquo;Book a meeting room for 4 people from 2:00 to
          3:00 pm, with a screen.&rdquo; The goal has three conditions:
        </p>
        <ul>
          <li>The room has at least 4 seats.</li>
          <li>The room has a screen.</li>
          <li>The booking runs from 2:00 to 3:00 pm.</li>
        </ul>
        <p>
          The loop uses two tools in this example: <code>search_rooms</code>{" "}
          lists rooms with at least the requested seats, and reports for each
          room whether it has a screen and whether it is free from 2 to 3 pm,
          and <code>book_room</code> books one room. The goal check asks whether
          a confirmed booking meets all three conditions. A free room is only a
          candidate, checked before booking. The goal is complete when a
          confirmed booking covers 2 to 3 pm in a room with at least 4 seats and
          a screen. A goal such as &ldquo;find a good room&rdquo; leaves the
          success criteria unclear, so the loop cannot reliably tell whether it
          has found a room that meets the user's needs.
        </p>
        <div className="callout">
          <strong>Outside the room:</strong> a packing list works the same way.
          You are done when every item on the list is in the bag, not when the
          bag feels full.
        </div>
      </section>

      <section id="observe">
        <h2 tabIndex={-1}>Each action returns an observation.</h2>
        <p>
          Before its first search, the agent has no room results. It has not
          looked at any room, so any booking it makes now would be a guess. The
          first action is a search, <code>search_rooms</code>, for rooms with at
          least 4 seats. Its result is an observation:
        </p>
        <ul>
          <li>Room 1: 4 seats, screen, booked 2 to 3 pm.</li>
          <li>Room 2: 4 seats, no screen, free.</li>
          <li>Room 3: 8 seats, screen, free 2 to 3 pm.</li>
          <li>Room 5: 6 seats, screen, booked 2 to 3 pm.</li>
        </ul>
        <p>
          An observation is a result the loop can read. It does not have to be
          good news. The booking failure message is also an observation.
        </p>
      </section>

      <section id="decide">
        <h2 tabIndex={-1}>The next action uses the newest result.</h2>
        <p>
          The decision is the model&apos;s choice of the next action. It should
          take the newest observation into account. An older result can still
          matter, so the decision can use earlier results too. From the search
          above, Room 3 is the only room that appears to fit: enough seats, a
          screen, and free for the hour. So booking Room 3 is the next action.
          If the booking is confirmed for 2 to 3 pm, Room 3 would satisfy all
          three goal conditions.
        </p>
        <p>
          Some agent designs write a plan before they act. In the loop shown
          here, the goal check tests whether the goal is met. If the loop
          continues, the model can use the result to revise its plan. Designs
          differ, and this is one common shape rather than the only one.
        </p>
      </section>

      <section id="revise">
        <h2 tabIndex={-1}>A new observation can change the plan.</h2>
        <p>
          Other people can book or cancel rooms while the agent works. The agent
          tries to book Room 3. The result comes back: &ldquo;Booking failed:
          Room 3 was taken for 2 to 3 pm a moment ago.&rdquo; The world changed
          between two steps. The plan &ldquo;book Room 3&rdquo; no longer fits,
          so the next decision must use the failed booking.
        </p>
        <p>
          The useful next action is to search again. The new search shows what
          is free now. A plan that only says &ldquo;book Room 3&rdquo; gives no
          guidance after the booking fails. This loop uses the failure to search
          again. A loop checks each result. If the loop can continue, a result
          that disagrees with the plan can change the next action.
        </p>
        <p>Quick questions:</p>
        <ul>
          <li>
            <strong>Must the loop keep its first plan?</strong> No. The next
            decision uses the newest observation.
          </li>
          <li>
            <strong>Is the failure message an observation?</strong> Yes. The
            failure is a tool result the loop can read. It says Room 3 is taken,
            so the loop searches again.
          </li>
          <li>
            <strong>Is repeating a failed action a revision?</strong> Not on its
            own. A revision changes the decision because of what the result
            says. In this example, repeating the same action with no new
            information ignores the result. A fresh search can show another
            candidate.
          </li>
        </ul>
      </section>

      <section id="stop">
        <h2 tabIndex={-1}>Stop when the goal is met or a limit is reached.</h2>
        <p>This lesson focuses on two stopping conditions:</p>
        <ul>
          <li>The goal check passes. The conditions are met.</li>
          <li>
            A limit set by the builder is reached, such as a maximum number of
            rounds. The lab has no round limit. It stops when the goal check
            passes.
          </li>
        </ul>
        <p>
          Simplified everyday example: a navigation app plans a route, reads
          traffic reports as they arrive, and reroutes. It stops when you reach
          the destination. The reports shape each new route. The goal check asks
          whether you have reached the destination.
        </p>
        <p>
          A builder can also set a limit, such as a maximum number of rounds of
          the loop. Without one, a loop that never meets its goal can keep
          going. How to choose a limit is a later topic. A loop can also end for
          other reasons, such as a missing tool, which this lesson does not
          cover.
        </p>
      </section>

      <section id="try-it">
        <h2 tabIndex={-1}>Advance one loop step at a time.</h2>
        <p>
          In this lab, you make the model&apos;s choice for it. Try it in this
          order:
        </p>
        <ol>
          <li>Read the goal and what the agent knows at this step.</li>
          <li>
            Choose the next action. Only one choice is right at each step.
          </li>
          <li>
            Run the action. A wrong choice is not run: its feedback shows why,
            and the run stays where it was.
          </li>
          <li>
            Read the new observation, then choose again until the goal is met.
          </li>
        </ol>
        <LoopLab />
      </section>

      <Check
        id="check"
        question="Imagine a print job whose plan was to send two copies to Printer 2. That job did not print and was cleared from the queue. The newest observation says Printer 2 is out of paper and Printer 1 is ready. The goal is two copies on any ready printer. No limit has been reached, so the loop can take another step. What fits the loop?"
        options={[
          "Send the two copies to Printer 2 again, because the plan named it.",
          "Send the two copies to Printer 1.",
          "Stop and report the job as failed.",
        ]}
        correct={1}
        wrongFeedback={[
          "The newest observation says Printer 2 is out of paper. Sending to it again ignores that result.",
          "",
          "Printer 1 is ready, and the goal allows any ready printer. The goal is still unmet, so stopping gives up too early.",
        ]}
        explanation="The out-of-paper message is a new observation. The loop picks the ready printer the goal allows, then checks the print result to see whether both copies printed."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2>Take this with you.</h2>
          <p>
            After every result, check the goal. If the goal is unmet and the
            loop can continue, decide the next action from the newest
            observation, together with any earlier results that still matter. A
            plan can use earlier results. If the loop can continue, a new result
            that disagrees with the plan can change the next action. The lab
            ends when a booking meets the goal. A builder can also set a round
            limit. If it is reached while the goal is still unmet, the loop
            stops.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-9">
          Back to Tools and Agents Fundamentals →
        </Link>
      </section>
    </LessonFrame>
  );
}
