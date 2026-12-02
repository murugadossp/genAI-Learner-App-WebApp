import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { SettingPractice } from "./SettingPractice";
import { TrainingSettingsLab } from "./TrainingSettingsLab";
import batchSizeImage from "./images/batch-size.webp";
import epochsPassesImage from "./images/epochs-passes.webp";
import learningRateStepsImage from "./images/learning-rate-steps.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="05"
      chapter={{
        label: "Neural Networks and Deep Learning",
        href: "/course/chapter-6",
      }}
      title="Training settings: batches, epochs, learning rate"
      lead="Three settings chosen for a run shape how many times a model adjusts and how far each step moves. Follow one small delivery-time toy, then adjust all three dials together."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Three dials shape a training run.</h2>
        <p>
          In this run, <strong>training settings</strong> (often called{" "}
          <strong>hyperparameters</strong>) are choices set before training
          begins, though some real runs adjust settings such as the learning
          rate mid-run using schedules. They differ from{" "}
          <strong>learned weights</strong>, the adjustable numbers inside a
          model that training changes from examples.
        </p>
        <p>
          Here, an <strong>update</strong> is one calculated change to an
          adjustable number. This lesson introduces six terms in order:{" "}
          <strong>training set</strong>, <strong>batch</strong>,{" "}
          <strong>batch size</strong>, <strong>update</strong>,{" "}
          <strong>epoch</strong>, and <strong>learning rate</strong>.
        </p>
        <p>
          Follow one invented delivery-time toy across the whole lesson. A tiny
          model predicts delivery time in minutes using a single adjustable
          number, <var>w</var>, starting at <var>w</var> = 8 minutes on 12
          orders indexed <var>i</var> = 1 to 12, where <var>y_i</var> is the
          recorded delivery time for order <var>i</var>: 12, 24, 16, 20, 28, 18,
          24, 18, 14, 26, 22, and 18 minutes (mean 20.0 minutes).
        </p>
        <p>
          Each order <var>i</var> uses the squared-error score from Lesson 6.3,{" "}
          <var>L_i(w) = ½(w − y_i)²</var>, whose slope (called the{" "}
          <strong>gradient</strong> in this toy) is <var>w − y_i</var>. The{" "}
          <strong>learning rate</strong> multiplies that slope to scale each
          change to <var>w</var>.
        </p>
        <p>
          Averaged across all 12 orders, the full-set loss starts at 83.00 at{" "}
          <var>w</var> = 8 and reaches its lowest possible value, 11.00, at{" "}
          <var>w</var> = 20. Our toy follows one fixed convention: each batch
          averages its per-example gradients, applies one update per batch,
          visits every example once per epoch, and uses one fixed learning rate.
        </p>
        <div className="callout">
          <strong>What this toy simplifies:</strong> it keeps the 12 orders in a
          fixed sequence instead of shuffling between passes, uses a count (12)
          that divides evenly by 1, 4, and 12, and uses a single constant
          prediction <var>w</var> for every order. Because <var>w</var> fits
          only one number, its fitted mean (20) can still reflect quirks of just
          these 12 training orders, and this toy has no separate test or
          validation orders to check performance on new data.
        </div>
      </section>

      <section id="batches">
        <h2 tabIndex={-1}>
          Batch size sets how many examples guide one update.
        </h2>
        <p>
          The <strong>training set</strong> is the full collection of examples
          used to fit the model (here, all 12 orders). A <strong>batch</strong>{" "}
          is a group of examples evaluated together before changing the weights,
          and <strong>batch size</strong> sets how many examples sit in each
          batch.
        </p>
        <p>
          After measuring a batch, the run makes one <strong>update</strong>.
          Tasting a stirred ladle of soup gives a steadier read than tasting one
          drop, though unlike soup in a pot, a real dataset’s batches can still
          differ from one another in what cases they contain.
        </p>
        <p>
          Bridge this directly from Lesson 6.3 on Batch 1 (12, 24, 16, 20) at{" "}
          <var>w</var> = 8. Each example’s slope is <var>w − y_i</var>, giving
          slopes −4, −16, −8, and −12, whose average is −10. Subtracting the
          unscaled average slope (8 − 1 × (−10) = 18, learning rate 1) would
          jump straight to 18, while multiplying by learning rate 0.3 moves part
          of the way to 8 − 0.3 × (−10) = 11.0.
        </p>
        <p>
          Here, moving <var>w</var> partway toward Batch 1’s mean (18) happens
          because this toy averages squared-error slopes for one number. That
          shortcut is specific to this toy loss; multi-parameter models do not
          reduce to chasing one batch average.
        </p>
        <p>
          Because different batches hold different orders, a batch’s average
          slope can differ from the full training set’s average slope at the
          same <var>w</var>—a variation called <strong>gradient noise</strong>.
          Smaller batches trigger more updates per pass: batch size 1 makes 12
          noisy updates per pass, batch size 4 makes 3 updates per pass (using
          batch means 18, 22, and 20), and batch size 12 makes 1 update per pass
          using the full-set mean (20).
        </p>
        <div className={styles.exampleBox}>
          <strong>Everyday example: café pastry orders</strong>
          <p>
            A café baker who adjusts tomorrow’s pastry batch after every single
            receipt reacts to random rush orders. Grouping four receipts at a
            time smooths out single-order noise without waiting until closing
            time.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={batchSizeImage}
            alt="Batch size. How many examples guide each update. 12 orders splits left to right into Batch 1 (4) to Update 1, Batch 2 (4) to Update 2, and Batch 3 (4) to Update 3. Analogy: Tasting a ladle of soup instead of one drop. Key takeaways: Each batch drives one update. Larger batches can reduce gradient noise."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            With 12 orders and batch size 4, one full pass splits into three
            batches and three updates.
          </figcaption>
        </figure>
      </section>

      <section id="epochs">
        <h2 tabIndex={-1}>
          Epochs count full passes through the training set.
        </h2>
        <p>
          An <strong>epoch</strong> is a full pass through the training set (in
          runs like ours that visit every example each pass; real pipelines may
          drop an uneven final batch). Going through a full deck of flashcards
          three times reinforces earlier misses across repeated passes, though
          unlike human memory, a model changes only when gradient updates are
          applied.
        </p>
        <p>
          For these 12 orders, the training-set mean of 20 minutes is the{" "}
          <strong>target average</strong> (Target avg: 20)—the constant
          prediction that minimizes full-set average loss at 11.00. With batch
          size 4 and learning rate 0.3, 1 epoch runs 3 updates and moves{" "}
          <var>w</var> from 8.00 to 16.01, cutting full-set average loss from
          83.00 to 18.96; 3 epochs (9 updates total) bring <var>w</var> to 19.70
          and loss to 11.05.
        </p>
        <p>
          Too few epochs can leave a model undertrained before its weights
          settle. Extra epochs add compute cost and, in models with many
          weights, can increase the risk of <strong>overfitting</strong>—fitting
          training examples more closely while doing worse on new, unseen
          examples, so error on new examples can rise even as training loss
          falls.
        </p>
        <div className={styles.exampleBox}>
          <strong>Everyday example: 12-song setlist rehearsal</strong>
          <p>
            A band rehearsing a 12-song setlist three full times before a show
            completes three epochs. Playing through every song again gives weak
            transitions extra practice across each pass.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={epochsPassesImage}
            alt="Epochs. Full passes through the training set. Start: w = 8 flows left to right through Epoch 1 (3 updates, w = 16.0), Epoch 2 (3 updates, w = 18.8), and Epoch 3 (3 updates, w = 19.7), with separate reference badge Target avg: 20. Analogy: Going through a full flashcard deck three times. Key takeaways: In this run, each epoch sees all 12 orders. Extra passes repeat updates across the set."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Three full passes at batch size 4 and learning rate 0.3 starting
            from <var>w</var> = 8 nudge <var>w</var> closer to the 20-minute
            target average.
          </figcaption>
        </figure>
      </section>

      <section id="learning-rate">
        <h2 tabIndex={-1}>Learning rate scales each update in this toy.</h2>
        <p>
          In this toy’s convention (averaging per-example slopes once per batch
          with a fixed step multiplier), the <strong>learning rate</strong>{" "}
          scales how big a step each update takes opposite the batch average
          gradient. Turning a shower dial a hair barely shifts the temperature,
          a steady turn reaches comfort, and yanking it too far swings past
          comfortable—though unlike plumbing delay, this multiplier scales the
          current batch gradient right away.
        </p>
        <div className={styles.updateRule}>
          <strong>
            New <var>w</var> = current <var>w</var> − learning rate × batch
            average gradient
          </strong>
          <span>
            Each 3-epoch run below uses batch size 4, starting on Batch 1 (mean
            18, average slope −10 at <var>w</var> = 8) and cycling through all
            three batches each epoch (means 18, 22, and 20).
          </span>
        </div>
        <p>
          At learning rate 0.05, step 1 moves slowly to <var>w</var> = 8.5, and
          after 3 epochs (9 updates) <var>w</var> reaches only 12.45 with
          full-set average loss 39.51. At learning rate 0.3, step 1 moves to{" "}
          <var>w</var> = 11.0 and 3 epochs reach <var>w</var> = 19.70 (loss
          11.05).
        </p>
        <p>
          At learning rate 2.1, step 1 jumps to 8 − 2.1 × (−10) = 29.0. Batch
          1’s own average loss rises from 60.00 to 70.50 because 29 is farther
          from Batch 1’s mean (18) than 8 was, while full-set average loss
          initially dips from 83.00 to 51.50 because 29 happens to sit closer to
          the full-set mean (20) than 8 did.
        </p>
        <p>
          On later batches at learning rate 2.1, steps swing wider across the
          target average: Epoch 1 ends at 26.27, Epoch 2 swings down to 1.95
          (avg loss 173.85), and Epoch 3 rebounds to 34.32, ending at full-set
          average loss 113.52—above the starting loss of 83.00.
        </p>
        <p>
          All three dials interact in practice. With learning rate 0.05 across 6
          epochs, batch size 1 runs 72 updates and approaches 20 with small
          up-and-down steps (<var>w</var> = 19.82, loss 11.02), whereas batch
          size 12 runs only 6 updates and makes less progress in six epochs (
          <var>w</var> = 11.18, loss 49.91).
        </p>
        <div className={styles.exampleBox}>
          <strong>Everyday example: steering a bicycle on gravel</strong>
          <p>
            Gentle, measured turns keep a bicycle tracking straight down a
            gravel path. Tiny nudges leave you drifting off-line too long, while
            sharp yanks throw the wheel past center toward the opposite ditch.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={learningRateStepsImage}
            alt="Learning rate. How big a step each update takes. Start: w = 8 with reference Batch 1 avg: 18 branches left to right into Rate 0.05 to w = 8.5 (Slow), Rate 0.3 to w = 11.0 (Steady), and Rate 2.1 to w = 29.0 (Overshoots). Analogy: Turning a shower dial: tiny, steady, or too far. Key takeaways: Learning rate scales the batch gradient. Too small is slow; too large overshoots."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            The same Batch 1 gradient (−10 at <var>w</var> = 8) yields three
            very different first updates depending on the learning rate.
          </figcaption>
        </figure>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Tweak a small run.</h2>
        <p>
          Change batch size, epochs, and learning rate below to watch both the
          total number of updates and the end prediction and loss respond.
        </p>
        <ol className={styles.trySteps}>
          <li>
            Start at the default run (batch size 4, 3 epochs, learning rate 0.3)
            and note its 9 total updates, final <var>w</var> (19.70), and end
            loss (11.05).
          </li>
          <li>
            Switch to batch size 12, 6 epochs, learning rate 0.05 (6 updates,
            loss 49.91), then change batch size to 1 (72 updates, loss 11.02)
            and compare total updates and end loss.
          </li>
          <li>
            Switch to batch size 4, 3 epochs, learning rate 2.1 to see how a
            large step multiplier swings past 20 and raises end loss to 113.52.
          </li>
          <li>
            Try batch size 1, 6 epochs, learning rate 2.1 to watch the y-axis
            rescale for diverging updates (predictions swinging farther from the
            target), then click Reset.
          </li>
        </ol>
        <TrainingSettingsLab />
      </section>

      <section id="practice">
        <h2 tabIndex={-1}>Match each control to its job.</h2>
        <p>
          For each situation below, pick the one training setting that directly
          controls the change described.
        </p>
        <SettingPractice />
      </section>

      <section id="limits">
        <h2 tabIndex={-1}>Why one setting does not fit all.</h2>
        <p>
          A common misconception is that one favorite batch size, epoch count,
          and learning rate fits all training jobs. In practice, three factors
          break that idea:
        </p>
        <ul>
          <li>
            <strong>Settings interact:</strong> changing batch size changes how
            many updates occur per epoch, so the same epoch count and learning
            rate produce different update budgets and noise levels.
          </li>
          <li>
            <strong>Datasets, models, and memory differ:</strong> hardware
            memory limits how large a batch fits at once, and complex loss
            landscapes need learning rates tuned to the task.
          </li>
          <li>
            <strong>Real runs add extra controls:</strong> typical pipelines
            shuffle data every epoch, handle partial or dropped final batches,
            check validation loss on separate new examples kept out of training,
            and use learning-rate schedules or adaptive optimizers rather than
            one fixed multiplier.
          </li>
        </ul>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <div>
              <dt>Does a smaller learning rate guarantee a better result?</dt>
              <dd>
                No. Too small a rate can move so slowly that training barely
                progresses within your epoch budget.
              </dd>
            </div>
            <div>
              <dt>
                If batch size increases, does the model see fewer examples per
                epoch?
              </dt>
              <dd>
                Not when the full set is used: each epoch still visits all
                examples, just grouped into fewer, larger updates.
              </dd>
            </div>
            <div>
              <dt>Do more epochs usually keep lowering real-world error?</dt>
              <dd>
                Not indefinitely. Beyond a point, extra passes waste compute and
                can fit training noise instead of generalizing to separate new
                examples kept out of training.
              </dd>
            </div>
          </dl>
        </div>
        <p className="micro">
          For standard optimization foundations covering mini-batches and
          learning rates, see Goodfellow, Bengio and Courville,{" "}
          <em>Deep Learning</em>,{" "}
          <a href="https://www.deeplearningbook.org/contents/optimization.html">
            Chapter 8: Optimization for Training Deep Models
          </a>
          .{" "}
          <span className="micro">
            Explore further (optional): experiment interactively with batch
            size, learning rate, and epochs in{" "}
            <a href="https://playground.tensorflow.org/">
              TensorFlow Playground
            </a>
            .
          </span>
        </p>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="A team trains a model on 20 examples using batch size 4, 2 epochs, and learning rate 0.3. Both runs visit every example once per epoch, take one update per batch, and use the same starting setting. Next, they keep the same 20 examples, 2 epochs, and learning rate 0.3, but switch to batch size 20 (the whole set at once). Based on what batch size and epochs control, what changed?"
        options={[
          "The model still makes 10 updates in total because the number of epochs did not change.",
          "The model now makes 1 update per epoch (2 updates total instead of 10).",
          "The learning rate automatically scales up by 5 to match the larger batch, so the run finishes in the exact same state.",
          "The model now sees each example 5 times more often per epoch because each batch is 5 times larger.",
        ]}
        correct={1}
        wrongFeedback={[
          "Epochs count full passes, not individual updates. With batch size 20 on 20 examples, there is 1 batch per epoch instead of 5, so total updates drop from 10 to 2.",
          "",
          "Changing batch size does not scale the learning rate automatically—the learning rate stays fixed at 0.3, while total updates drop from 10 to 2.",
          "Increasing batch size groups more examples into each update (moving from 5 updates of 4 examples to 1 update of 20 examples per epoch); it does not repeat examples within an epoch.",
        ]}
        explanation="With 20 examples and batch size 4, there are 20 / 4 = 5 updates per epoch (10 updates across 2 epochs). Switching to batch size 20 with one update per batch and every example visited once per epoch means 20 / 20 = 1 update per epoch (2 updates total), while the learning rate remains fixed at 0.3."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Three dials that work together.</h2>
          <p>
            In this toy’s fixed-step setup, batch size sets how many examples
            guide each update, epochs count full passes through the training
            set, and the learning rate scales how far each update moves.
            Together they shape both how many steps training takes and how
            steadily the loss changes.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-6">
          Chapter 6 contents →
        </Link>
      </section>
    </LessonFrame>
  );
}
