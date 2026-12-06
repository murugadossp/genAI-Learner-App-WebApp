import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { ScaleLab } from "./ScaleLab";
import scalingImg from "./images/scaling.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="05"
      chapter={{
        label: "Multimodal, Adaptation and Alignment",
        href: "/course/chapter-7",
      }}
      title="Scaling: why bigger helped and its limits"
      lead="Bigger models often did better, but some reports suggest each extra step of growth buys less. What does scaling mean, why did it often help, and where do the gains slow down?"
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>
          Some reports say bigger helped when size, data and compute grew
          together.
        </h2>
        <p>
          Over recent years, many teams made models larger and trained them on
          more data with more computing power. Some teams reported that results
          improved, and making models larger with more data and computing power
          has become a common way for teams building artificial intelligence
          (AI) to plan. This lesson covers, in order: scaling, data, compute,
          parameters, diminishing returns, other levers, and trade-offs. Each is
          explained in the section where it is used.
        </p>
      </section>
      <section id="inputs">
        <h2 tabIndex={-1}>
          Scaling often means growing three things together.
        </h2>
        <p>
          <strong>Scaling</strong> means growing a model&apos;s size (its
          parameter count, defined in the list below), its training data (the
          amount of material it learns from, such as text or images), or its
          training compute (the arithmetic done during training), on purpose.
          Often all three grow together. The lab below changes only training
          compute, to show the shape of the improvements. Scaling is a plan, not
          a single setting.
        </p>
        <ul className={styles.terms}>
          <li>
            <strong>Data</strong> is the material a model is trained on, such as
            text or images. Its amount and kind both matter.
          </li>
          <li>
            <strong>Compute</strong> is the arithmetic done during training. It
            can take a long time, often on specialised computer chips.
          </li>
          <li>
            <strong>Parameters</strong> are the adjustable numbers a model
            learns during training. The parameters lesson (c2-05) covers them in
            more detail.
          </li>
        </ul>
        <p>For this lesson, model size means the parameter count.</p>
        <div className={styles.analogy}>
          <h3>A loose picture</h3>
          <p>
            Picture a school that grows by adding students, teaching hours and
            classrooms at the same time. More of each can help, and growing all
            three together is one common plan. This is only a picture: a model
            is not a school.
          </p>
        </div>
      </section>
      <section id="curve">
        <h2 tabIndex={-1}>An illustrative curve shows where the gains slow.</h2>
        <p>
          Some published experiments have reported that making a model larger,
          with more data and compute, improved the authors&apos; own measures of
          performance. Here, the curve uses an invented score instead. In this
          lesson, <strong>quality</strong> is an illustrative score for how well
          a model does a set of tasks. It is not one standard measure. Published
          studies often measure narrower things, such as loss, a score that is
          lower when a model fits test examples (examples kept aside to check
          it) better. For many text models, loss measures how well the next
          token is predicted. A token is a unit of text: a whole word, part of a
          word or a punctuation mark. Do not compare those studies with this
          curve.
        </p>
        <p>
          In broad terms, more parameters give a model more room to fit patterns
          (see c2-05), and more data usually gives it more examples to learn
          those patterns from. More compute gives more training effort, which
          can also help. This is a general idea, not a measured result.
        </p>
        <figure className={styles.figure}>
          <Image
            src={scalingImg}
            alt="Illustrative chart with the labels Scaling: diminishing gains, Quality on the vertical axis and Scale (compute, data, parameters) on the horizontal axis. A purple curve rises and flattens, with a shaded section labelled Gains slow down and the caption Illustrative curve. Below it, an Analogy card shows a watering can and plant, with the point that more water helps, then extra adds little. Key takeaways lists three points."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Illustrative curve, not measured data. Scale stands in for compute,
            data and parameters growing together.
          </figcaption>
        </figure>
        <p>
          Some published studies report how their measures change with size,
          data and compute under specific training setups. This lesson does not
          check those studies or quote their results. Treat any trend in them as
          unverified here, and read the original work before relying on it.
        </p>
      </section>
      <section id="lab">
        <h2 tabIndex={-1}>
          In the lab&apos;s toy curve, each extra step buys less.
        </h2>
        <p>
          A <strong>gain</strong> is the rise in quality from one step to the
          next. <strong>Diminishing returns</strong> means each further equal
          step in an input gives a smaller gain than the one before. Here, an
          equal step multiplies the input by the same factor. In this toy, the
          input we track is training compute, and each step is a doubling. Each
          doubling adds more compute than the one before, yet it gives a smaller
          gain.
        </p>
        <p>
          Running example: a team is training its support-email model with more
          compute, one step at a time. Its training budget is fixed, so it can
          afford only some steps. Each step is one training run with the total
          compute shown in the compute bar. The team tracks one error: the model
          keeps mixing up refund dates in its replies. Try the lab in this
          order:
        </p>
        <ol className={styles.flow}>
          <li>Move the slider from step 1 to step 2 and read the gain.</li>
          <li>Move it on to step 5, one step at a time.</li>
          <li>
            Watch the dot on the curve, the gain sentence and the compute bar.
            The bar shows total training compute at this step, and the gain is
            measured from the step before.
          </li>
          <li>Press Reset to step 1 to start again.</li>
        </ol>
        <ScaleLab />
        <p>
          The team can run the next step while its expected gain still justifies
          that run&apos;s cost within its budget, and may stop once it no longer
          does. The lab does not decide that for them. A small overall gain
          could still matter more than a large one if it reduces the refund-date
          mistakes.
        </p>
      </section>
      <section id="flattening">
        <h2 tabIndex={-1}>Why the curve may flatten in real training.</h2>
        <p>
          One idea that researchers discuss: common patterns in data are learned
          first, and rarer patterns may need much more data and compute to
          learn. If that holds, each extra step mostly reaches rarer cases,
          which may move an overall average less. This is a hypothesis, not a
          proven law, and this lesson does not test it.
        </p>
        <p>
          For the team in the running example, overall quality may keep rising
          while one specific mistake stays. More training compute is not
          guaranteed to fix that mistake.
        </p>
      </section>
      <section id="levers">
        <h2 tabIndex={-1}>Scaling is not the only lever.</h2>
        <p>
          A <strong>lever</strong> is anything a team can change to improve a
          model. Scaling is one lever. Others include:
        </p>
        <ul className={styles.terms}>
          <li>
            Better data: cleaner, more relevant or more varied material, such as
            text or images.
          </li>
          <li>
            Better training methods: ways to get more from the same compute.
          </li>
          <li>
            <strong>Tuning</strong>: adjusting a trained model for a task.
          </li>
          <li>
            A smaller model, trained well, instead of only making the model
            larger.
          </li>
        </ul>
        <p>
          A <strong>trade-off</strong> is a gain in one thing that costs
          something else. Bigger models can need more memory, more time and
          energy to run, and more money to train. How much depends on the design
          and the setup. A bigger model is a choice with costs, not a free
          upgrade.
        </p>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <div>
              <dt>Does a bigger model always do better?</dt>
              <dd>
                No. Bigger often helped, but a bigger model is not guaranteed to
                be better on every task, and data, training and the task also
                matter.
              </dd>
            </div>
            <div>
              <dt>Is the curve in this lesson measured data?</dt>
              <dd>
                No. It is an illustrative curve, drawn to show the shape of the
                idea.
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <Check
        id="check"
        question="A team's model is larger than before and its overall quality improved, but it still makes one kind of mistake on its task. What is the best reading?"
        options={[
          "Overall quality improved, so every kind of mistake must have improved too, and the team can stop checking.",
          "The overall improvement does not show what caused the remaining mistake, so the team should also check the data and the training.",
          "The mistake proves the model has too few parameters, so the team should add parameters.",
        ]}
        correct={1}
        wrongFeedback={[
          "Overall quality can rise while one kind of mistake still happens. An overall score can hide specific errors, so the team should check them directly.",
          "",
          "The remaining mistake does not show what caused it. It could come from the training data or the training methods.",
        ]}
        explanation="The scenario shows that overall quality improved and one kind of mistake remained. It does not show the cause, so the team should check the data and the training."
      />
      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            Scaling often means growing the model, its data and its compute
            together. Growing all three often helped, but some reports suggest
            that each further step up in size, data and compute together buys
            less on the measures they track, and gains can come with trade-offs.
            Treat bigger as one lever among several, not as the answer to every
            problem.
          </p>
        </div>
        <Link className="text-link" href="/learn/genai-basics/c2-05">
          Review: Parameters and model size →
        </Link>
      </section>
    </LessonFrame>
  );
}
