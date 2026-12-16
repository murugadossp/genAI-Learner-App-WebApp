import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { OptimisationLab } from "./OptimisationLab";
import learningRateStepsImage from "./learning-rate-steps.webp";
import regularisationBalanceImage from "./regularisation-balance.webp";
import l2WeightDecayImage from "./l2-weight-decay.webp";
import tuningValidationCurveImage from "./tuning-validation-curve.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
      number="M8.1"
      title="Optimisation and regularisation"
      lead="Learn how gradient descent uses a learning rate to lower loss, how regularisation limits overfitting by penalising large weights or stopping early, and how validation error guides both dials."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>
          Optimisation and regularisation: Two dials that guide training.
        </h2>
        <p>
          In{" "}
          <Link href="/learn/mathematics-for-ai/math-04">
            Lesson M4.1 (Derivatives and gradients)
          </Link>
          , you saw that a gradient points uphill on a loss curve. Training an
          AI model means stepping downhill to lower that loss — while keeping
          the model simple enough to work on new data.
        </p>
        <p>
          This lesson pairs with{" "}
          <Link href="/learn/genai-basics/c5-07">
            Lesson 5.7 (Overfitting and underfitting)
          </Link>
          . Before we touch any formulas, here are the core ideas in order:
        </p>
        <ol>
          <li>
            <strong>Optimisation and learning rate (η &gt; 0):</strong> Updating
            weights step by step in the opposite direction of the gradient; the
            learning rate <code>η</code> sets how big each step is.
          </li>
          <li>
            <strong>Overfitting and underfitting:</strong>{" "}
            <strong>Overfitting</strong> means fitting random quirks in training
            data so error on new data is high; <strong>underfitting</strong>{" "}
            means missing the main pattern so error is high on both training and
            new data.
          </li>
          <li>
            <strong>Regularisation and L2 strength (λ ≥ 0):</strong> Any
            technique intended to improve performance on unseen data by limiting
            overfitting, even if training error rises.{" "}
            <strong>Explicit regularisation</strong> adds a weight penalty
            scaled by <code>λ</code> directly to the loss;{" "}
            <strong>implicit regularisation</strong> (such as early stopping)
            limits overfitting by stopping training before it memorises noise.
          </li>
          <li>
            <strong>Validation set:</strong> Held-out examples used to compare
            settings like <code>η</code>, <code>λ</code>, and stopping step. In
            a real project, a separate untouched <strong>test set</strong> is
            also kept for final evaluation; our compact teaching example omits
            that extra test set.
          </li>
        </ol>

        <div className={styles.exampleBox}>
          <h3>Running example: Delivery scooter battery drain</h3>
          <p className={styles.exampleSetup}>
            Predict a scooter&apos;s battery drain <code>ŷ</code> (percentage
            points) from trip distance <code>x</code> (km) using one weight{" "}
            <code>w</code> across four 1 km trips on the same city route.
          </p>
          <div className={styles.ruleGrid}>
            <div className={styles.ruleChip}>
              <strong>Model</strong>
              <code>ŷ = w · x</code> (predicted percentage points per km)
            </div>
            <div className={styles.ruleChip}>
              <strong>Training trips (1 km)</strong>
              <code>3</code> and <code>5</code> pp (unusually high from random
              trip &amp; sensor noise)
            </div>
            <div className={styles.ruleChip}>
              <strong>Validation trips (1 km)</strong>
              <code>1.5</code> and <code>2.5</code> pp (near the route&apos;s
              typical <code>2</code> pp/km)
            </div>
          </div>
          <p className={styles.exampleTakeaway}>
            This is a constructed teaching example where shrinking{" "}
            <code>w</code> happens to reduce validation error; mean squared
            error (MSE) is measured in squared percentage points.
          </p>
        </div>
      </section>

      <section id="optimisation-step">
        <h2 tabIndex={-1}>
          Optimisation steps downhill; learning rate sets the stride.
        </h2>
        <p>
          <strong>Optimisation</strong> is the process of adjusting model
          weights to reduce an objective loss. With our two 1 km training trips
          (<code>3</code> and <code>5</code>), the training data loss{" "}
          <code>L_data(w)</code> (MSE) and its gradient <code>g_data(w)</code>{" "}
          form a smooth bowl:
        </p>
        <div className={styles.formulaBox}>
          L_data(w) = 0.5 · ((w − 3)² + (w − 5)²) = (w − 4)² + 1
          <br />
          g_data(w) = 2(w − 4)
        </div>
        <p>
          The unique bottom (optimum, written <code>w*</code>) of this training
          bowl is at <code>w* = 4</code> (training MSE = <code>1.00</code>).
          Gradient descent starts from an initial weight (here{" "}
          <code>w₀ = 0</code>) and repeatedly subtracts the learning rate{" "}
          <code>η &gt; 0</code> times the gradient:
        </p>
        <div className={styles.formulaBox}>w_new = w − η · g(w)</div>

        <div className={styles.exampleBox}>
          <h3>
            Worked example: Stepping from w₀ = 0 with three learning rates (λ =
            0)
          </h3>
          <p className={styles.exampleSetup}>
            Starting at <code>w₀ = 0</code> on{" "}
            <code>L_data(w) = (w − 4)² + 1</code>, apply{" "}
            <code>w_new = w − η · g_data(w)</code> where{" "}
            <code>g_data(w) = 2(w − 4)</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute the starting gradient at w₀ = 0
                </div>
                <div className={styles.stepEq}>g_data(0) = 2(0 − 4) = −8</div>
                <p className={styles.stepNote}>
                  A negative gradient means downhill is to the right (increasing{" "}
                  <code>w</code> toward <code>w* = 4</code>).
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Too small — slow over five steps (η = 0.05)
                </div>
                <div className={styles.stepEq}>
                  w₁ = 0 − 0.05(−8) = 0.40 → w₂ = 0.76 → … → w₅ = 1.64
                </div>
                <p className={styles.stepNote}>
                  Moves safely downhill, but barely covers half the distance to{" "}
                  <code>4</code> in five steps.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Well-tuned — smooth convergence (η = 0.25)
                </div>
                <div className={styles.stepEq}>
                  w₁ = 0 − 0.25(−8) = 2.00 → w₂ = 3.00 → w₃ = 3.50 → w₅ = 3.88
                </div>
                <p className={styles.stepNote}>
                  Halves the remaining distance to <code>w* = 4</code> on every
                  step.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                4
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Too large — overshoots and diverges (η = 1.10)
                </div>
                <div className={styles.stepEq}>
                  w₁ = 0 − 1.10(−8) = 8.80 → w₂ = −1.76 → w₃ = 10.91
                </div>
                <p className={styles.stepNote}>
                  Jumps past <code>w = 4</code> and swings farther away on every
                  step.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Same starting point and gradient — only{" "}
            <code>η</code> decides whether training creeps, settles smoothly, or
            blows up.
          </p>
        </div>

        <p>
          <strong>Everyday analogy:</strong> Think of turning a shower tap to
          reach a warm temperature. Tiny nudges take forever, a steady turn
          settles quickly, and huge twists swing wildly from freezing to
          scalding.
        </p>
        <p className="micro">
          Note: on this 1-weight quadratic with <code>λ = 0</code>, convergence
          from any start requires <code>0 &lt; η &lt; 1</code>. Real neural
          networks have non-convex loss landscapes, so safe step sizes are found
          empirically rather than by one closed-form bound.
        </p>

        <figure className={styles.figure}>
          <Image
            src={learningRateStepsImage}
            alt="Three loss-bowl cards starting at w = 0 for λ = 0: Slow (η = 0.05) barely moves downhill, Smooth (η = 0.25) steps steadily to w* = 4, and Diverges (η = 1.10) overshoots and bounces outward. Bottom cards show a shower-tap analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            From the same starting weight (w₀ = 0, λ = 0), the learning rate η
            decides whether gradient descent creeps, settles smoothly, or
            diverges.
          </figcaption>
        </figure>
      </section>

      <section id="regularisation-penalty">
        <h2 tabIndex={-1}>Regularisation adds a cost for large weights.</h2>
        <p>
          Optimising training loss alone can backfire when training data is
          noisy. On our two validation trips (<code>1.5</code> and{" "}
          <code>2.5</code>), the validation MSE is{" "}
          <code>L_val(w) = (w − 2)² + 0.25</code>.
        </p>
        <p>
          At the unregularised training optimum <code>w = 4</code>, training MSE
          is low (<code>1.00</code>), but validation MSE is high (
          <code>4.25</code>). <strong>Explicit L2 regularisation</strong> adds a
          penalty for large weights scaled by regularisation strength{" "}
          <code>λ ≥ 0</code>:
        </p>
        <div className={styles.formulaBox}>
          L_total(w) = L_data(w) + λ · w² = (w − 4)² + 1 + λ · w²
        </div>
        <div className={styles.exampleBox}>
          <h3>Worked example: Finding the regularised optimum w* (λ = 1)</h3>
          <p className={styles.exampleSetup}>
            Minimise <code>L_total(w) = (w − 4)² + 1 + λw²</code> and compare
            training MSE against validation MSE{" "}
            <code>L_val(w) = (w − 2)² + 0.25</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Set the total gradient to zero
                </div>
                <div className={styles.stepEq}>
                  g_total(w) = 2(w − 4) + 2λw = 0
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Solve for the unique converged weight w*
                </div>
                <div className={styles.stepEq}>
                  2(1 + λ)w = 8 ⇒ w* = 4 / (1 + λ)
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Plug in λ = 1 and check both losses
                </div>
                <div className={styles.stepEq}>
                  w* = 4 / (1 + 1) = 2.00 | Train MSE = (2 − 4)² + 1 = 5.00 |
                  Val MSE = (2 − 2)² + 0.25 = 0.25
                </div>
                <p className={styles.stepNote}>
                  Accepting a higher training MSE (5.00 vs 1.00) cuts validation
                  MSE from 4.25 down to 0.25.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Compare all three regimes below:</strong> <code>λ = 0</code>{" "}
            overfits training noise, <code>λ = 1</code> hits the validation
            sweet spot, and <code>λ = 7</code> shrinks too far and underfits.
          </p>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th scope="col">Setting</th>
                <th scope="col">Optimum w*</th>
                <th scope="col">Train MSE</th>
                <th scope="col">Val MSE</th>
                <th scope="col">Pattern here</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.numCell}>λ = 0</td>
                <td className={styles.numCell}>4.00</td>
                <td className={styles.numCell}>1.00</td>
                <td className={styles.numCell}>4.25</td>
                <td>Overfits training noise</td>
              </tr>
              <tr>
                <td className={styles.numCell}>λ = 1</td>
                <td className={styles.numCell}>2.00</td>
                <td className={styles.numCell}>5.00</td>
                <td className={styles.numCell}>0.25</td>
                <td>Lowest observed val MSE</td>
              </tr>
              <tr>
                <td className={styles.numCell}>λ = 7</td>
                <td className={styles.numCell}>0.50</td>
                <td className={styles.numCell}>13.25</td>
                <td className={styles.numCell}>2.50</td>
                <td>Underfits (shrunk too far)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          Notice that <code>λ = 1</code> accepts a higher training MSE (
          <code>5.00</code> instead of <code>1.00</code>) to reach the lowest
          observed validation MSE (<code>0.25</code>) among the settings
          compared. On other datasets with little noise, <code>λ = 0</code> can
          be optimal — these regimes describe what happens in this example, not
          a universal law.
        </p>
        <p>
          <strong>Everyday analogy:</strong> Think of a carry-on suitcase with a
          weight fee. Paying per kilogram pushes you to pack essentials (the
          real pattern) and leave behind one-off gadgets (training noise).
        </p>

        <figure className={styles.figure}>
          <Image
            src={regularisationBalanceImage}
            alt="Comparison of No penalty (λ = 0) using Data loss only to reach w* = 4 (overfits noise) versus With L2 (λ = 1) combining Data loss and + λw² penalty into Total loss to reach w* = 2 (lower val error). Bottom cards show a carry-on weight fee analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Comparing λ = 0 against λ = 1 shows how adding λw² to the objective
            shifts the converged minimum from w* = 4 to w* = 2.
          </figcaption>
        </figure>
      </section>

      <section id="l2-and-weight-decay">
        <h2 tabIndex={-1}>
          L2 regularisation shrinks big weights smoothly toward zero.
        </h2>
        <p>
          Why does L2 square the weight (<code>w²</code>) instead of using it
          linearly? Squaring penalises large weights disproportionately hard
          while staying gentle on small weights.
        </p>

        <div className={styles.exampleBox}>
          <h3>Worked example: Quadratic penalty and force balance (λ = 1)</h3>
          <p className={styles.exampleSetup}>
            See how squaring <code>w</code> penalises large weights heavily and
            why gradient descent settles at <code>w = 2</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compare the squared penalty at w = 4 vs w = 2
                </div>
                <div className={styles.stepEq}>
                  At w = 4: 1 · 4² = 16 | At w = 2: 1 · 2² = 4
                </div>
                <p className={styles.stepNote}>
                  Halving the weight cuts the L2 penalty fourfold.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute the two opposing gradients at w = 2
                </div>
                <div className={styles.stepEq}>
                  Data pull: g_data(2) = 2(2 − 4) = −4 | Penalty pull: 2λw =
                  2(1)(2) = +4
                </div>
                <p className={styles.stepNote}>
                  Data loss pulls <code>w</code> upward toward <code>4</code>,
                  while the L2 penalty pulls equally toward <code>0</code>.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Add both pulls to verify equilibrium
                </div>
                <div className={styles.stepEq}>g_total(2) = −4 + 4 = 0</div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Training stops where the data gradient
            and the penalty gradient cancel out — shrinking <code>w</code>{" "}
            smoothly toward zero without zeroing it out.
          </p>
        </div>

        <p>
          In standard gradient descent, substituting{" "}
          <code>g_total(w) = g_data(w) + 2λw</code> into the update rule reveals
          why L2 is also called <strong>weight decay</strong>:
        </p>
        <div className={styles.formulaBox}>
          w_new = (1 − 2ηλ) · w − η · g_data(w)
        </div>
        <p>
          On every step, the multiplier <code>(1 − 2ηλ)</code> nudges{" "}
          <code>w</code> toward zero before applying the data-gradient step. L2
          typically shrinks weights smoothly toward zero rather than setting
          them to exact zero.
        </p>
        <p>
          <strong>Everyday analogy:</strong> Imagine a speeding fine that
          quadruples whenever you double your speed. It tolerates modest speeds
          but strongly discourages extreme outliers.
        </p>
        <p className="micro">
          <strong>Real-world context (many modern neural networks):</strong>{" "}
          <strong>L1 regularisation</strong> (<code>λ|w|</code>) is often used
          when exact zeros (feature selection) are wanted;{" "}
          <strong>AdamW</strong> decouples weight decay from adaptive gradient
          scaling so decay stays consistent; and <strong>dropout</strong>{" "}
          randomly silences units during training so neurons do not co-adapt.
        </p>

        <figure className={styles.figure}>
          <Image
            src={l2WeightDecayImage}
            alt="Two cards for λ = 1: left card compares Squared penalty (w²) bars showing w = 4 → penalty 16 four times longer than w = 2 → penalty 4; right card shows Balance at w = 2 where Data pull: -4 opposes Penalty pull: +4 to give Net gradient: 0. Bottom cards show a speeding-fine analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            L2 penalises large weights quadratically; the converged optimum sits
            where the data gradient and the penalty gradient exactly balance.
          </figcaption>
        </figure>
      </section>

      <section id="tuning-generalisation">
        <h2 tabIndex={-1}>
          Validation error guides both dials — and when to stop.
        </h2>
        <p>
          You cannot choose <code>λ</code> from training MSE alone: in our
          example, training MSE is always lowest at <code>λ = 0</code> and rises
          as <code>λ</code> grows. Instead, practitioners watch{" "}
          <strong>validation MSE</strong> across candidate settings to find the
          sweet spot.
        </p>
        <p>
          Validation error also drives <strong>early stopping</strong>, a form
          of implicit regularisation:
        </p>

        <div className={styles.exampleBox}>
          <h3>
            Worked example: Early stopping as implicit regularisation (λ = 0, η
            = 0.25)
          </h3>
          <p className={styles.exampleSetup}>
            Even with no L2 penalty (<code>λ = 0</code>), stopping when
            validation MSE bottoms out prevents overfitting.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Start at w₀ = 0</div>
                <div className={styles.stepEq}>
                  w₀ = 0.00 | Train MSE = 17.00 | Val MSE = 4.25
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Take Step 1 — validation MSE hits its minimum
                </div>
                <div className={styles.stepEq}>
                  w₁ = 2.00 | Train MSE = 5.00 | Val MSE = 0.25
                </div>
                <p className={styles.stepNote}>
                  The weight lands right on the route&apos;s typical drain (2
                  pp/km).
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Keep training through Step 5 — validation MSE climbs
                </div>
                <div className={styles.stepEq}>
                  w₅ = 3.88 | Train MSE = 1.02 | Val MSE = 3.77
                </div>
                <p className={styles.stepNote}>
                  Training MSE keeps dropping toward 1.00, but the model is now
                  fitting noise in the two training trips.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Saving the Step 1 checkpoint reaches the
            same <code>0.25</code> validation MSE as L2 regularisation with{" "}
            <code>λ = 1</code>.
          </p>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th scope="col">Symptom</th>
                <th scope="col">Likely cause</th>
                <th scope="col">First dial to try</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Loss jumps wildly or blows up</td>
                <td>Learning rate exceeds stability bound</td>
                <td>Lower η</td>
              </tr>
              <tr>
                <td>Loss barely changes after many steps</td>
                <td>Learning rate too small for step budget</td>
                <td>Raise η cautiously</td>
              </tr>
              <tr>
                <td>Low train MSE, high validation MSE</td>
                <td>Overfitting training noise</td>
                <td>Raise λ or stop earlier</td>
              </tr>
              <tr>
                <td>High train MSE and high validation MSE</td>
                <td>Underfitting (weights over-shrunk)</td>
                <td>Lower λ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          <strong>Everyday analogy:</strong> Think of studying with fresh mock
          exams. Once your mock-exam score peaks, memorising quirks of one old
          practice sheet only hurts you on new questions.
        </p>

        <figure className={styles.figure}>
          <Image
            src={tuningValidationCurveImage}
            alt="Chart of converged MSE across L2 strength (λ): dashed Training MSE rises steadily while solid Validation MSE forms a U-shape across Low λ (overfit), Sweet spot (λ = 1), and High λ (underfit), with a pointer arrow to Lowest val MSE. Bottom cards show a mock-exam analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Schematic pattern at converged weights: training MSE rises with λ,
            while validation MSE dips to its minimum at λ = 1 before rising
            again (in our tiny 2-trip scooter example, training MSE rises above
            validation MSE at λ = 1 and λ = 7).
          </figcaption>
        </figure>

        <h3>Quick questions</h3>
        <div className={styles.quickQuestions}>
          <div className={styles.qaCard}>
            <p className={styles.qaQuestion}>
              Does λ = 0 always give the best model?
            </p>
            <p>
              No — λ = 0 gives the lowest training MSE in this example, but λ =
              1 achieves much lower validation MSE (0.25 vs 4.25). On some other
              datasets, λ = 0 can be optimal, which is why validation data
              decides.
            </p>
          </div>
          <div className={styles.qaCard}>
            <p className={styles.qaQuestion}>
              Does L2 regularisation usually set weights to exact zero?
            </p>
            <p>
              No — L2 typically shrinks weights smoothly toward zero without
              zeroing them out. L1 regularisation (λ|w|) is the penalty commonly
              used when you want exact zeros.
            </p>
          </div>
          <div className={styles.qaCard}>
            <p className={styles.qaQuestion}>
              Why can stopping early act like regularisation?
            </p>
            <p>
              In this example, continued training fits the noisy training
              measurements more closely while validation error rises. Keeping
              the checkpoint with the lowest validation error can improve
              performance on new data.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="practice"
        title="Practice: Diagnose the training update."
        question="On the scooter model with λ = 0, starting at w₀ = 0 (gradient = −8), you set learning rate η = 1.10 and get w₁ = 8.80, w₂ = −1.76, and w₃ = 10.91, with training loss growing every step. What is happening, and what is the best first fix?"
        options={[
          "The learning rate is too small, so the weight is barely moving; increase η.",
          "The model has already converged smoothly to the minimum; stop training now.",
          "The learning rate is too large, causing updates to overshoot and diverge; lower η (for example to 0.25).",
          "The L2 penalty is too strong and is pulling w toward zero; reduce λ.",
        ]}
        correct={2}
        explanation="With λ = 0, stability requires η < 1. Setting η = 1.10 overshoots w = 4 on every step and amplifies the error; lowering η to 0.25 produces smooth convergence."
        wrongFeedback={[
          "A too-small learning rate moves slowly in one direction (like 0 → 0.40 → 0.76). Here the weight jumps wildly back and forth and grows farther from 4.",
          "When training converges smoothly, the weight settles closer to 4 and loss drops. Here the jumps get bigger and loss rises every step.",
          "",
          "Here λ is already 0, so there is no L2 penalty active. The instability comes from η = 1.10 exceeding the stability bound (η < 1).",
        ]}
      />

      <section id="lab">
        <h2 tabIndex={-1}>Explore the Optimisation and Regularisation Lab.</h2>
        <p>
          Test both dials on the scooter model yourself. Notice how raising{" "}
          <code>λ</code> steepens the total-loss bowl, which also shrinks the
          safe learning-rate bound <code>η &lt; 1 / (1 + λ)</code>.
        </p>
        <ol>
          <li>
            Start with <strong>Balanced fit (λ = 1, η = 0.25)</strong> and click{" "}
            <strong>Run 5 steps</strong> to watch <code>w</code> land directly
            on <code>2.00</code> (validation MSE <code>0.25</code>) and stay
            there.
          </li>
          <li>
            Switch to <strong>Early stopping demo (λ = 0, η = 0.25)</strong> and
            click <strong>Take 1 step</strong> once (landing on{" "}
            <code>w = 2.00</code>, validation MSE <code>0.25</code>), then click{" "}
            <strong>Run 5 steps</strong> to see validation MSE climb as training
            continues.
          </li>
          <li>
            Try <strong>Diverges (λ = 0, η = 1.10)</strong> and take a few steps
            to see updates overshoot and leave the chart.
          </li>
          <li>
            Try <strong>Underfit (λ = 7, η = 0.05)</strong>, run 5 steps, and
            compare both training and validation MSE against the balanced fit.
          </li>
        </ol>
        <OptimisationLab />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="After convergence on the scooter model, three L2 settings give: λ = 0 (training MSE 1.00, validation MSE 4.25), λ = 1 (training MSE 5.00, validation MSE 0.25), and λ = 7 (training MSE 13.25, validation MSE 2.50). If your goal is to minimise validation MSE on unseen trips, which setting should you choose?"
        options={[
          "λ = 0, because it achieves the lowest training MSE (1.00).",
          "λ = 1, because it achieves the lowest validation MSE (0.25) among the settings compared.",
          "λ = 7, because stronger regularisation always improves performance on unseen data.",
          "Any of them, because all three have converged to a minimum of their total loss.",
        ]}
        correct={1}
        explanation="Validation MSE is the signal for generalisation across candidate settings. Here λ = 1 gives the lowest validation MSE (0.25), even though its training MSE (5.00) is higher than at λ = 0."
        wrongFeedback={[
          "Training MSE only measures fit on the two noisy training trips. At λ = 0, validation MSE is the worst of the three (4.25).",
          "",
          "Too much regularisation can underfit: at λ = 7, the weight shrinks to 0.5 and validation MSE rises to 2.50.",
          "Each λ defines a different total-loss objective and converges to a different weight (4, 2, or 0.5), with very different validation errors.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <ul>
            <li>
              <strong>Optimisation moves the weights:</strong> gradient descent
              steps downhill by <code>η · g(w)</code>; too small a learning rate
              crawls, while too large a learning rate overshoots and diverges.
            </li>
            <li>
              <strong>Regularisation limits overfitting:</strong> explicit L2
              regularisation adds <code>λw²</code> to shrink large weights
              toward zero, and implicit early stopping halts training before
              validation error climbs.
            </li>
            <li>
              <strong>Validation error picks the sweet spot:</strong> never
              choose <code>λ</code> or stopping time from training error alone,
              and reserve a separate untouched test set for final evaluation in
              real projects.
            </li>
          </ul>
          <div className={styles.takeawayLinks}>
            <Link href="/learn/genai-basics/c5-07">
              Paired lesson: 5.7 Overfitting and underfitting →
            </Link>
            <Link href="/course/mathematics-for-ai">
              Back to Mathematics for AI
            </Link>
          </div>
        </div>
      </section>
    </LessonFrame>
  );
}
