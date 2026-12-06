import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { ProbeLab } from "./ProbeLab";
import interpretabilityImg from "./images/interpretability.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="06"
      chapter={{
        label: "Multimodal, Adaptation and Alignment",
        href: "/course/chapter-7",
      }}
      title="Interpretability: what we can and cannot see"
      lead="Interpretability is the study of what happens inside a system that learns to answer questions. The system can also write an explanation of its answer, but that text is not a direct view of the calculation that produced the answer."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Asking why is not the same as looking inside.</h2>
        <p>
          There are two ways to get an account of an answer. You can ask the
          system to explain itself, or you can look at the numbers it computed
          on the way.
        </p>
        <p>Both can be useful, and neither gives a complete picture.</p>
        <p>This lesson defines these terms in order:</p>
        <ol>
          <li>
            <strong>input</strong> and <strong>output</strong>: what goes into a
            calculation and what comes out of it;
          </li>
          <li>
            <strong>model</strong>: a learned calculation that turns an input
            into an output;
          </li>
          <li>
            <strong>internal signal</strong>: a number computed inside the model
            while it works;
          </li>
          <li>
            <strong>written explanation</strong>: text the model generates as an
            output, describing its own answer;
          </li>
          <li>
            <strong>interpretability</strong>: the study of what happens inside
            a model;
          </li>
          <li>
            <strong>probe</strong>: a rule that tries to read a property from
            internal signals (in this lesson, a simple one);
          </li>
          <li>
            <strong>test</strong>: changing one internal signal and watching
            whether the output changes;
          </li>
          <li>
            <strong>mechanism</strong>: the calculation that actually produced
            the answer.
          </li>
        </ol>
        <p>
          The model in this lesson is not a real system. It is a small invented
          toy, so you can check every rule in it.
        </p>
      </section>

      <section id="idea">
        <h2 tabIndex={-1}>A model&rsquo;s internals are numbers in between.</h2>
        <p>
          A model takes an <strong>input</strong>, such as a short message, and
          returns an <strong>output</strong>, such as a yes or no. On the way,
          it computes many <strong>internal signals</strong>. These are numbers
          that no one typed in as the answer; they appear during the
          calculation.
        </p>
        <p>
          The <strong>mechanism</strong> means the calculation that actually
          produced the answer.
        </p>
        <div className={styles.analogy}>
          <h3>A car&rsquo;s sensor log</h3>
          <p>
            A driver can tell you why they braked. The car also keeps a sensor
            log of speed, pressure and distance. The two records of one drive
            can differ, and the log covers only the installed sensors.
          </p>
        </div>
        <p>
          The picture below shows the model, the written explanation and the
          internal signals side by side. The written explanation is an output.
        </p>
        <p>The internal signals are numbers inside the model.</p>
        <p>A probe is one way to read them.</p>
        <figure className={styles.figure}>
          <Image
            src={interpretabilityImg}
            alt="Infographic titled Explanation or mechanism? with the subtitle A written explanation may not match what happened inside. An Input chip flows into a Model block. A dashed arrow tagged May not match leads to Written explanation. A solid arrow leads to Internal signals, examined by a Probe magnifying glass. An Analogy card reads Like a driver's account versus the car's sensor log. A Key takeaways card lists three points: Written explanations may not match the mechanism. Probes can read some internal signals. Looking inside is still only partial."
            width={1200}
            height={800}
            sizes="(max-width: 600px) 100vw, (max-width: 1100px) 90vw, 800px"
          />
          <figcaption className="micro">
            One model, two places to look. The written explanation is an output
            the model writes. The internal signals are numbers inside the model.
            The solid arrow shows what the probe examines, not a separate
            answer.
          </figcaption>
        </figure>
      </section>

      <section id="explanation">
        <h2 tabIndex={-1}>A written explanation is one more output.</h2>
        <p>
          A <strong>written explanation</strong> is text the model generates,
          just like its answer. It is produced by the same kind of calculation,
          and it is shaped to read well as a reason. A fluent reason therefore
          does not prove that the reason caused the answer.
        </p>
        <p>Researchers have tested this directly.</p>
        <p>
          In a 2023 study, Turpin and colleagues changed the input in ways that
          did not change the task, and found that the models&rsquo; step-by-step
          reasoning, written before the answer, often did not mention the change
          that had shifted their answers.
        </p>
        <p>
          Their abstract reports that such explanations can systematically
          misrepresent the true reason for a prediction. That result is for the
          models and tasks they tested. It does not show that every written
          explanation is wrong.
        </p>
        <p>
          Everyday example: a friend says &ldquo;I chose the blue shirt because
          it suits me.&rdquo; That may be true, but the friend may also have
          chosen it because it was on top of the pile.
        </p>
        <p>Either way, the reason sounds reasonable.</p>
      </section>

      <section id="probe">
        <h2 tabIndex={-1}>A probe reads a signal; reading is not using.</h2>
        <p>
          In this lesson, a <strong>probe</strong> is a simple rule. It reads a
          signal, called S1 in the toy below, and says rain when S1 is above
          0.5; that cutoff is fixed by the lesson. Some published probes have
          numbers chosen by fitting them to examples, adjusting them so their
          predictions match the examples as closely as they can, which can leave
          some examples wrong. A probe tries to read a property, such as whether
          a message is about rain, from the signals.
        </p>
        <p>
          A probe is a way to look inside, but it reads only the signals it is
          given.
        </p>
        <p>
          A probe that succeeds on the examples tested shows that the property
          can be predicted from those signals. It does not show why the
          prediction works.
        </p>
        <p>
          It does not show that the model uses that signal to decide its answer.
          Those are two different questions, and a test, or other evidence, is
          needed for the second one.
        </p>
        <p>
          Everyday example: a dark sky can predict rain, and so can a barometer,
          which measures air pressure and often falls before rain. The barometer
          does not make it rain. A reading can predict an outcome on the
          examples tested without showing what it measures or whether a decision
          uses it. A switch-off test can show that a decision depends on a
          signal when the answer changes. If the answer stays the same, the test
          does not settle it, because another signal may give the same answer. A
          written rule for the decision, or other evidence, is needed for the
          second question.
        </p>
        <p>
          The toy below has two internal signals, S1 and S2. A probe reads S1.
        </p>
        <p>
          Work through the steps in the lab, then compare what the probe says
          with what the test shows.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Try the toy in this order.</h2>
        <p>
          The toy answers one question: should you bring an umbrella? It answers
          YES or NO. The <strong>normal run</strong> is the toy with no signal
          switched off.
        </p>
        <ol>
          <li>Choose a rainy message first, such as Rain all afternoon.</li>
          <li>
            Read the probe on S1, then compare it with the written explanation.
            In this toy the explanation follows whether the message really
            mentions rain, and the four messages happen to agree with the probe.
          </li>
          <li>Note the model answer in the normal run.</li>
          <li>
            Switch off S1 and note whether the answer changes. Then switch S1
            back on.
          </li>
          <li>
            Switch off S2, with S1 on, and note whether the answer changes.
          </li>
        </ol>
        <ProbeLab />
      </section>

      <section id="limits">
        <h2 tabIndex={-1}>What these tools cannot show.</h2>
        <ul>
          <li>
            A probe that succeeds shows that a property can be predicted from
            the signals it reads, on the examples tested. It does not show that
            the model uses them.
          </li>
          <li>
            A test shows only whether the answer changed when one signal was set
            to 0, for one input. It does not settle every way that signal might
            contribute.
          </li>
          <li>
            A written explanation is an output. It can guide your reading of the
            model, but it cannot serve as the ground truth (the record of what
            really happened inside).
          </li>
          <li>
            A real model has very many internal signals, and a probe or a test
            in this lesson covers only a few of them at a time.
          </li>
        </ul>
        <p>
          Interpretability research is active, and its methods are still being
          developed.
        </p>
        <p>
          The views they give are partial, and researchers debate how far to
          trust them.
        </p>
        <p>This lesson does not survey the current state of that research.</p>
        <p>
          For the other lessons in this chapter, see{" "}
          <Link href="/course/chapter-7">the chapter 7 course page</Link>, which
          lists them.
        </p>
      </section>

      <Check
        id="check"
        question="In the toy, a probe on S1 says rain for every rainy message. When S1 is switched off, the answer for a rainy message stays YES. What does this show?"
        options={[
          "S1 is used to make the answer, because the probe finds rain in it.",
          "Any signal a probe can read is the one the model uses for its answer.",
          "The probe can read rain from S1, and switching S1 off left the answer unchanged.",
          "The written explanation is wrong, so no model can ever be explained.",
        ]}
        correct={2}
        explanation="The probe predicts rain from S1 on these examples. The switch-off test left the answer YES, and in this toy the answer rule reads only S2."
        wrongFeedback={[
          "A probe that predicts rain from S1 shows that S1 can be read for rain on these examples, not that the answer uses it. On a rainy message in the lab, switching S1 off left the answer unchanged, so this test gives no sign that the answer uses S1.",
          "Reading a signal does not show that the answer uses it. That needs a test, like switching the signal off, or other evidence.",
          "",
          "The lab lets you compare a written explanation with the probe and the switch tests. It does not show that no model can be explained.",
        ]}
      />
      <div className={styles.quick}>
        <h3>Quick questions</h3>
        <ul>
          <li>
            <strong>Does a written explanation show the mechanism?</strong> Not
            on its own; it is an output and needs other evidence.
          </li>
          <li>
            <strong>
              Does a successful probe prove the model uses a signal?
            </strong>{" "}
            No. On the examples tested, it shows predictability; a test, or
            other evidence, is needed to show use.
          </li>
        </ul>
      </div>

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Keep the limits in view.</h2>
        <ul>
          <li>Written explanations may not match the mechanism.</li>
          <li>Probes can read some internal signals.</li>
          <li>Looking inside is still only partial.</li>
        </ul>
      </section>
    </LessonFrame>
  );
}
