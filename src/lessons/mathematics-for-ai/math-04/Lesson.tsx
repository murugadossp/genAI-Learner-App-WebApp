import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { GradientLab } from "./GradientLab";
import derivativeSlopeImg from "./images/derivative-slope.webp";
import gradientDirectionImg from "./images/gradient-direction.webp";
import partialDerivativesImg from "./images/partial-derivatives.webp";
import styles from "./lesson.module.css";

export default function Math04Lesson() {
  return (
    <LessonFrame
      number="M4.1"
      title="Derivatives and gradients"
      lead="An error score tells a model how wrong it is, not which way to move. Derivatives and gradients measure the slope so learning updates know which way lowers error."
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
    >
      <section id="roadmap">
        <h2>Derivatives and gradients: Measuring slope to steer learning.</h2>
        <p>
          In earlier maths lessons you met functions (input-to-output rules) and
          vectors (ordered lists of numbers with direction and length). Now we
          combine both to answer one training question: if you nudge a model’s
          settings slightly, does the prediction error go up or down?
        </p>
        <p>We will build four connected ideas in order:</p>
        <ol className={styles.roadmapList}>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapStep}>Step 1</span>
            <strong>Derivative</strong>
            <p>The local slope of a curve with one input.</p>
          </li>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapStep}>Step 2</span>
            <strong>Partial derivative</strong>
            <p>The slope along one input while holding all others fixed.</p>
          </li>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapStep}>Step 3</span>
            <strong>Gradient vector</strong>
            <p>
              All partial derivatives packed into one vector; when nonzero, it
              points steepest uphill.
            </p>
          </li>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapStep}>Step 4</span>
            <strong>Negative gradient</strong>
            <p>
              The opposite direction, used for small plain gradient-descent
              steps that lower error.
            </p>
          </li>
        </ol>
      </section>

      <section id="derivative">
        <h2>A derivative measures the local slope of a curve.</h2>
        <p>
          Imagine walking along a single hilly trail in thick fog. Your altitude
          tells you how high you are, while the steepness under your feet tells
          you whether the next step forward climbs or drops.
        </p>
        <p>
          In maths, a <strong>derivative</strong> is that local steepness (rate
          of change) at one input value. If a function{" "}
          <span className={styles.mathExpr}>E(w)</span> gives the model’s error
          for a single setting (weight){" "}
          <span className={styles.mathExpr}>w</span>, its derivative{" "}
          <span className={styles.mathExpr}>E&apos;(w)</span> tells you how fast{" "}
          <span className={styles.mathExpr}>E</span> changes per tiny increase
          in <span className={styles.mathExpr}>w</span>.
        </p>

        <div className={styles.callout}>
          <div className={styles.calloutTitle}>
            In the running example (toy 1D error bowl)
          </div>
          <p className={styles.exampleSetup}>
            Suppose an invented toy model has error{" "}
            <span className={styles.mathExpr}>E(w) = (w - 3)² + 1</span> — find
            its local slope at any weight{" "}
            <span className={styles.mathExpr}>w</span> and verify it at{" "}
            <span className={styles.mathExpr}>w = 1</span>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Add a tiny nudge h and divide the change in error by h
                </div>
                <div className={styles.stepEq}>
                  (E(w + h) - E(w)) / h = 2(w - 3) + h
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Shrink h toward 0 to get the exact derivative
                </div>
                <div className={styles.stepEq}>E&apos;(w) = 2(w - 3)</div>
                <p className={styles.stepNote}>
                  As h approaches 0, the extra + h term disappears.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Quick numerical check at w = 1 with h = 0.01
                </div>
                <div className={styles.stepEq}>
                  (E(1.01) - E(1)) / 0.01 = (4.9601 - 5) / 0.01 = -3.99
                </div>
                <p className={styles.stepNote}>
                  Right next to the exact slope E&apos;(1) = 2(1 - 3) = -4.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            At <span className={styles.mathExpr}>w = 1</span>, a tiny positive
            nudge in <span className={styles.mathExpr}>w</span> lowers error at
            a rate of <span className={styles.mathExpr}>-4</span> per unit.
          </p>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>w</th>
                <th>E(w)</th>
                <th>E&apos;(w)</th>
                <th>Effect of a tiny +h</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>5</td>
                <td>−4</td>
                <td>Lowers error (curve slopes downward)</td>
              </tr>
              <tr>
                <td>3</td>
                <td>1</td>
                <td>0</td>
                <td>
                  Slope is 0 right at 3; any tiny +h raises E by h² (from 1 to 1
                  + h²)
                </td>
              </tr>
              <tr>
                <td>5</td>
                <td>5</td>
                <td>+4</td>
                <td>Raises error (decrease w slightly to lower E)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          <strong>Everyday example:</strong> While preheating an oven, the
          temperature on the display (say 180 °C) is the <em>value</em>, and how
          many degrees it rises per minute (say +12 °C/min) is the{" "}
          <em>derivative</em>. Once the oven holds steady at 180 °C, the
          derivative is 0 °C/min even though the temperature is 180 °C, not 0
          °C.
        </p>

        <p>
          On a graph, we draw a <strong>tangent line</strong> — a straight line
          through that point on the curve that matches the curve&apos;s local
          slope there.
        </p>

        <figure className={styles.figure}>
          <Image
            src={derivativeSlopeImg}
            alt="Three-band infographic titled Derivative: Local Slope showing the U-shaped curve E(w) = (w - 3)^2 + 1 with straight tangent segments at w = 1 (Slope = -4), w = 3 (Slope = 0, E = 1 above the horizontal axis), and w = 5 (Slope = +4), alongside an Analogy card comparing slope to hill steepness and Key takeaways noting that Slope = 0 means flat, not zero error."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            The derivative measures local slope, not height: at w = 3 the curve
            is flat (Slope = 0) while the error E = 1 stays above zero.
          </figcaption>
        </figure>

        <Check
          title="Quick check: Value vs slope."
          question="On E(w) = (w - 3)² + 1, at w = 3 the error is E(3) = 1 and the derivative is E'(3) = 0. What does E'(3) = 0 tell you?"
          options={[
            "The error at w = 3 must also be 0.",
            "The curve is flat at w = 3, even though the error value is still 1.",
            "Increasing w slightly from 3 will make the error drop quickly.",
          ]}
          correct={1}
          explanation="A derivative of 0 means the tangent slope is flat at w = 3; the error value E(3) = 1 is a separate number."
          wrongFeedback={[
            "You read the slope as the error value. Here E'(3) = 0 means the curve is flat, while E(3) = 1 is the height.",
            "",
            "When the slope is 0 at the bottom of this bowl, moving slightly away from w = 3 raises the error rather than lowering it.",
          ]}
        />
      </section>

      <section id="partial">
        <h2>A partial derivative changes one input at a time.</h2>
        <p>
          Picture adjusting a shower that has separate hot and cold taps. To
          figure out what each tap does, you leave the cold tap still while you
          turn the hot tap a little, then leave the hot tap still while you turn
          the cold tap.
        </p>
        <p>
          Real models have many settings at once, not just one weight. Suppose a
          model has two settings: a weight{" "}
          <span className={styles.mathExpr}>w</span> and a bias{" "}
          <span className={styles.mathExpr}>b</span>. A{" "}
          <strong>partial derivative</strong> measures how fast the error
          changes when you vary <em>one</em> setting while holding every other
          setting fixed: <span className={styles.mathExpr}>∂E/∂w</span> is the
          slope along <span className={styles.mathExpr}>w</span> (holding{" "}
          <span className={styles.mathExpr}>b</span> fixed), and{" "}
          <span className={styles.mathExpr}>∂E/∂b</span> is the slope along{" "}
          <span className={styles.mathExpr}>b</span> (holding{" "}
          <span className={styles.mathExpr}>w</span> fixed).
        </p>

        <div className={styles.callout}>
          <div className={styles.calloutTitle}>
            In the running example (two settings: weight w and bias b)
          </div>
          <p className={styles.exampleSetup}>
            Extend our toy bowl to{" "}
            <span className={styles.mathExpr}>
              E(w, b) = (w - 3)² + (b - 2)² + 1
            </span>{" "}
            (unique minimum at <span className={styles.mathExpr}>(3, 2)</span>{" "}
            with <span className={styles.mathExpr}>E = 1</span>) and measure
            both partial derivatives at{" "}
            <span className={styles.mathExpr}>(w, b) = (1, 3)</span>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute the starting error at (w, b) = (1, 3)
                </div>
                <div className={styles.stepEq}>
                  E(1, 3) = (1 - 3)² + (3 - 2)² + 1 = (-2)² + (1)² + 1 = 6
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Hold b = 3 fixed and measure the slope along w
                </div>
                <div className={styles.stepEq}>
                  ∂E/∂w = 2(w - 3) = 2(1 - 3) = -4
                </div>
                <p className={styles.stepNote}>
                  With b frozen, (b - 2)² acts like a constant and contributes 0
                  to the slope.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Hold w = 1 fixed and measure the slope along b
                </div>
                <div className={styles.stepEq}>
                  ∂E/∂b = 2(b - 2) = 2(3 - 2) = +2
                </div>
                <p className={styles.stepNote}>
                  With w frozen, (w - 3)² acts like a constant and contributes 0
                  to the slope.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            Freezing one setting at a time isolates each axis&apos;s slope:{" "}
            <span className={styles.mathExpr}>-4</span> along{" "}
            <span className={styles.mathExpr}>w</span> and{" "}
            <span className={styles.mathExpr}>+2</span> along{" "}
            <span className={styles.mathExpr}>b</span>.
          </p>
        </div>

        <p>
          <strong>Everyday example:</strong> When baking bread, crust brownness
          depends on both oven temperature and baking time. Dividing the change
          in brownness by a tiny temperature nudge—while keeping baking time
          fixed at 30 minutes—approximates the partial derivative with respect
          to temperature, with the exact partial derivative approached as that
          temperature nudge shrinks toward zero.
        </p>

        <figure className={styles.figure}>
          <Image
            src={partialDerivativesImg}
            alt="Three-band infographic titled Partial Derivatives starting from Point (w = 1, b = 3) and branching downward into two cards: left card Hold b = 3 fixed then Change w gives ∂E/∂w = -4; right card Hold w = 1 fixed then Change b gives ∂E/∂b = +2; bottom Analogy card compares this to testing shower taps one at a time, and Key takeaways summarize freezing other inputs to measure slope along one axis."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Each partial derivative isolates one input by freezing the others,
            producing one component of the full gradient.
          </figcaption>
        </figure>
      </section>

      <section id="gradient">
        <h2>
          Where the gradient is nonzero, it points steepest uphill — so updates
          go the opposite way.
        </h2>
        <p>
          Now imagine standing on a foggy hillside with a special compass that,
          on any sloped spot, points in the local steepest <em>uphill</em>{" "}
          direction (and has no direction on a flat spot). To walk down into the
          valley, you take small steps in the exact opposite direction of that
          compass.
        </p>
        <p>
          The <strong>gradient</strong>, written{" "}
          <span className={styles.mathExpr}>∇E(w, b)</span>, packs every partial
          derivative into one vector:{" "}
          <span className={styles.mathExpr}>∇E(w, b) = [∂E/∂w, ∂E/∂b]</span>. At
          any point where <span className={styles.mathExpr}>∇E ≠ [0, 0]</span>,
          its direction is the local <strong>steepest ascent</strong> (the
          fastest local increase in error per unit of movement), and its length{" "}
          <span className={styles.mathExpr}>||∇E||</span> measures how steep
          that slope is.
        </p>
        <p>
          Because we want to <em>reduce</em> error, a plain gradient-descent
          update moves in the opposite direction — the{" "}
          <strong>negative gradient</strong>{" "}
          <span className={styles.mathExpr}>-∇E</span>. Where{" "}
          <span className={styles.mathExpr}>∇E</span> is nonzero, a sufficiently
          small step along <span className={styles.mathExpr}>-∇E</span> lowers a
          smooth error function (a step that is too large can overshoot, which
          is why{" "}
          <Link href="/learn/genai-basics/c6-03">6.3 Gradient descent</Link>{" "}
          focuses on choosing step size).
        </p>

        <div className={styles.callout}>
          <div className={styles.calloutTitle}>
            In the running example: Compare +0.1 · ∇E vs −0.1 · ∇E at (1, 3)
          </div>
          <p className={styles.exampleSetup}>
            Start at <span className={styles.mathExpr}>(1, 3)</span> where{" "}
            <span className={styles.mathExpr}>E(1, 3) = 6</span>, and test a
            step multiplier of <span className={styles.mathExpr}>0.1</span> in
            both directions.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Pack the partial derivatives into ∇E and measure steepness
                </div>
                <div className={styles.stepEq}>
                  ∇E(1, 3) = [-4, +2] | ||∇E|| = √((-4)² + 2²) ≈ 4.47
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Follow +0.1 · ∇E (uphill) and check the new error
                </div>
                <div className={styles.stepEq}>
                  (1, 3) + 0.1 · [-4, +2] = (0.6, 3.2)
                </div>
                <div className={styles.stepEq}>
                  E(0.6, 3.2) = (-2.4)² + (1.2)² + 1 = 8.20
                </div>
                <p className={styles.stepNote}>
                  Error rose from 6 to 8.20 — stepping along +∇E climbs uphill.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Follow −0.1 · ∇E (downhill) and check the new error
                </div>
                <div className={styles.stepEq}>
                  (1, 3) - 0.1 · [-4, +2] = (1.4, 2.8)
                </div>
                <div className={styles.stepEq}>
                  E(1.4, 2.8) = (-1.6)² + (0.8)² + 1 = 4.20
                </div>
                <p className={styles.stepNote}>
                  Error dropped from 6 to 4.20 — moving toward the minimum at
                  (3, 2).
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            Stepping opposite the gradient (
            <span className={styles.mathExpr}>−0.1 · ∇E</span>) drops error from{" "}
            <span className={styles.mathExpr}>6</span> to{" "}
            <span className={styles.mathExpr}>4.20</span>, while following{" "}
            <span className={styles.mathExpr}>+0.1 · ∇E</span> climbs to{" "}
            <span className={styles.mathExpr}>8.20</span>.
          </p>
        </div>

        <p>
          <strong>Everyday example:</strong> At any spot on a room floor where
          the temperature gradient is nonzero, it points in the direction of
          fastest local temperature increase per unit distance (not necessarily
          straight toward a distant radiator). A small move in the opposite
          direction gives the steepest local drop in temperature.
        </p>
        <p>
          <strong>Real-world limit:</strong> Our toy bowl has only one flat
          point, at the bottom. On real neural-network error surfaces,{" "}
          <span className={styles.mathExpr}>∇E = [0, 0]</span> can happen at a
          local valley, a local peak, or a <strong>saddle point</strong> — a
          spot where the slope is zero in every direction right at that point,
          yet nearby points sit both higher and lower than it. Because all three
          have <span className={styles.mathExpr}>∇E = [0, 0]</span>, a zero
          gradient does not by itself guarantee the lowest error overall.
        </p>
        <p>
          To visualize our 2D error bowl from above, we use a{" "}
          <strong>contour map</strong>: each ring connects all{" "}
          <span className={styles.mathExpr}>(w, b)</span> pairs that share the
          same error <span className={styles.mathExpr}>E</span>, just like
          elevation lines on a hiking map.
        </p>

        <figure className={styles.figure}>
          <Image
            src={gradientDirectionImg}
            alt="Three-band infographic titled The Gradient Vector showing concentric contour rings around Minimum (3, 2) with Start (1, 3), E = 6 and badge ∇E = [-4, +2]; a rose arrow labelled +0.1 · ∇E points outward to Uphill: E = 8.20, and an emerald arrow labelled -0.1 · ∇E points inward to Downhill: E = 4.20; bottom Analogy compares the gradient to an uphill compass and Key takeaways note that when ∇E is nonzero, small -∇E steps lower error."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            At (1, 3), where ∇E ≠ [0, 0], stepping along +0.1 · ∇E climbs to E =
            8.20, while stepping along −0.1 · ∇E drops to E = 4.20 toward
            Minimum (3, 2) (schematic arrows, not drawn to scale).
          </figcaption>
        </figure>
      </section>

      <Check
        id="practice"
        title="Practice: Read a gradient and pick the downhill update."
        question="On E(w, b) = (w - 3)² + (b - 2)² + 1, at (w, b) = (4, 1) the partial derivatives are ∂E/∂w = +2 and ∂E/∂b = -2, so ∇E(4, 1) = [+2, -2]. Which direction matches the negative gradient -∇E(4, 1) for a small downhill step?"
        options={[
          "Decrease w and increase b (direction [-2, +2]).",
          "Increase w and decrease b (direction [+2, -2]).",
          "Decrease both w and b (direction [-2, -2]).",
          "Keep both w and b unchanged, because +2 and -2 cancel to zero.",
        ]}
        correct={0}
        explanation="Flipping the sign of each component of ∇E = [+2, -2] gives -∇E = [-2, +2], so a small downhill step decreases w and increases b toward (3, 2)."
        wrongFeedback={[
          "",
          "[+2, -2] is +∇E, which points steepest uphill and raises the error instead of lowering it.",
          "Because ∂E/∂b is -2, flipping its sign gives +2 — you need to increase b, not decrease it.",
          "The two partial derivatives act on separate settings (w and b); [+2, -2] is not the zero vector [0, 0].",
        ]}
      />

      <section id="lab">
        <h2>Try the Slope &amp; Gradient Lab.</h2>
        <p>
          Explore the same toy error bowl{" "}
          <span className={styles.mathExpr}>
            E(w, b) = (w - 3)² + (b - 2)² + 1
          </span>{" "}
          from above. Try these steps in order:
        </p>
        <ol className={styles.tryList}>
          <li>
            Start at <strong>(1, 3) Worked example</strong> and click{" "}
            <strong>Take 1 downhill step (−0.1 · ∇E)</strong>. Watch the error
            drop from 6.00 to 4.20 and the steepness shrink.
          </li>
          <li>
            Click <strong>Reset</strong>, then click{" "}
            <strong>Take 1 uphill step (+0.1 · ∇E)</strong> to see why following
            the raw gradient makes error jump to 8.20.
          </li>
          <li>
            Switch to <strong>(3, 2) Flat minimum</strong> and check that{" "}
            <span className={styles.mathExpr}>∇E = [0.00, 0.00]</span> while{" "}
            <span className={styles.mathExpr}>E = 1.00</span> — and clicking a
            step button leaves the point unchanged.
          </li>
        </ol>
        <GradientLab />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="Consider a different, hypothetical smooth error surface (not our toy bowl). At the model's current weights (w, b), the error is E = 4.5 and the gradient is ∇E = [0, 0]. What does this tell you?"
        options={[
          "The error must actually be 0, because the gradient is [0, 0].",
          "These weights are guaranteed to have the lowest error anywhere on the surface.",
          "The slope is zero at this point, so a plain gradient-descent step makes no change even though the error is still 4.5.",
          "Both weights should be increased by 4.5 to move off the flat point.",
        ]}
        correct={2}
        explanation="A zero gradient means the slope is zero at that point, so subtracting a multiple of ∇E = [0, 0] produces no update while the error remains 4.5. On a general smooth surface, zero gradient alone does not distinguish a local minimum, a local maximum, or a saddle point."
        wrongFeedback={[
          "The error value (4.5) and the gradient ([0, 0]) measure different things: height vs local slope.",
          "On a general smooth surface, ∇E = [0, 0] can occur at a local minimum, a local maximum, or a saddle point — it does not guarantee the lowest error overall.",
          "",
          "The error height 4.5 is a single number, not a direction or step size for updating weights.",
        ]}
      />

      <section id="takeaway">
        <h2>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <ul className={styles.takeawayList}>
            <li>
              <strong>Derivative:</strong> measures local slope (rate of change)
              for one input, separate from the error’s height.
            </li>
            <li>
              <strong>Partial derivative:</strong> holds all other inputs fixed
              to measure the slope along one setting at a time.
            </li>
            <li>
              <strong>Gradient (∇E):</strong> bundles every partial derivative
              into one vector; when nonzero, it points in the local
              steepest-uphill direction (fastest increase per unit of movement).
            </li>
            <li>
              <strong>Plain gradient-descent update (−∇E):</strong> when{" "}
              <span className={styles.mathExpr}>∇E</span> is nonzero, a
              sufficiently small step opposite the gradient lowers a smooth
              error.
            </li>
          </ul>
          <div className={styles.nextLinks}>
            <Link href="/learn/genai-basics/c6-03">
              Paired AI lesson: 6.3 Gradient descent →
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
