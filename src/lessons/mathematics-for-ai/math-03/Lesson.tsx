import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { FunctionGraphLab } from "./FunctionGraphLab";
import functionMachineImage from "./function-machine.webp";
import graphCoordinatesImage from "./graph-coordinates.webp";
import slopeInterceptImage from "./slope-intercept.webp";
import linearVsNonlinearImage from "./linear-vs-nonlinear.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
      number="M3.1"
      title="Functions and graphs"
      lead="Learn how a mathematical rule turns an input into an output, how a graph displays those pairs as points, how two numbers tilt and shift a straight line, and why AI models also use bent curves."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>
          Functions and graphs: Turning rules into pictures.
        </h2>
        <p>
          At its core, an AI model takes an input (such as text or an image) and
          computes an output (such as a score or prediction). Mathematics calls
          an input-to-output rule a <strong>function</strong>, and a{" "}
          <strong>graph</strong> lets you see that rule at a glance.
        </p>
        <p>
          This lesson pairs with{" "}
          <Link href="/learn/genai-basics/c6-01">
            Lesson 6.1 (Neurons, weights and biases)
          </Link>{" "}
          and assumes no earlier math chapters. You will meet five ideas in
          order:
        </p>
        <ol>
          <li>
            <strong>Function:</strong> A rule (written <code>f(x)</code>) that
            maps each input <code>x</code> to exactly one output <code>y</code>.
          </li>
          <li>
            <strong>Graph and coordinates:</strong> A 2D grid where each point{" "}
            <code>(x, y)</code> pairs one horizontal input with its vertical
            output.
          </li>
          <li>
            <strong>Vertical line test:</strong> A visual check confirming that
            a graph gives at most one output for every input.
          </li>
          <li>
            <strong>Slope and intercept:</strong> The two numbers (
            <code>w</code> and <code>b</code>) that tilt and shift a
            straight-line rule.
          </li>
          <li>
            <strong>Linear vs. nonlinear:</strong> Whether a graph fits on one
            straight line or bends and curves.
          </li>
        </ol>
        <div className={styles.exampleBox}>
          <div className={styles.exampleTitle}>
            Running example (illustrative)
          </div>
          <p className={styles.exampleSetup}>
            Suppose a simple audio-transcription tool takes <code>1</code>{" "}
            second to start up plus <code>2</code> seconds for every minute of
            audio.
          </p>
          <div className={styles.ruleGrid}>
            <div className={styles.ruleChip}>
              <strong>Input</strong>
              <code>x</code> minutes of audio
            </div>
            <div className={styles.ruleChip}>
              <strong>Rule</strong>
              <code>f(x) = 2x + 1</code>
            </div>
            <div className={styles.ruleChip}>
              <strong>Output</strong>
              Total time in seconds
            </div>
          </div>
        </div>
      </section>

      <section id="function-rule">
        <h2 tabIndex={-1}>A function maps each input to one output.</h2>
        <p>
          <strong>Everyday analogy:</strong> Think of a vending machine. Press
          button <code>2</code> and it drops one specific snack—never two
          different snacks from the same button press.
        </p>
        <p>
          In mathematics, a <strong>function</strong> is a rule that takes an{" "}
          <strong>input</strong> <code>x</code> and produces exactly one{" "}
          <strong>output</strong> <code>y</code>. We write{" "}
          <code>f(x) = 2x + 1</code> (read &ldquo;f of x equals 2x plus
          1&rdquo;), where <code>f</code> names the rule and <code>f(x)</code>{" "}
          is the output for input <code>x</code>.
        </p>
        <p>
          To evaluate a rule, replace <code>x</code> with a number and
          calculate. In algebra, writing <code>2x</code> or <code>2(0)</code>{" "}
          means <code>2</code> multiplied by that number (and a middle dot like{" "}
          <code>w·x</code> also means multiplication).
        </p>
        <div className={styles.exampleBox}>
          <div className={styles.exampleTitle}>
            Worked example: Evaluate f(2)
          </div>
          <p className={styles.exampleSetup}>
            Using our transcription rule <code>f(x) = 2x + 1</code>, find the
            output for a <code>2</code>-minute audio clip.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Substitute x = 2 into the rule
                </div>
                <div className={styles.stepEq}>f(2) = 2(2) + 1</div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Multiply first</div>
                <div className={styles.stepEq}>2 × 2 = 4</div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Add the 1-second startup time
                </div>
                <div className={styles.stepEq}>
                  4 + 1 = 5 → f(2) = 5 seconds
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            Repeating those same steps for <code>x = 0, 1, 2, 3</code> builds
            the input-output table below.
          </p>
        </div>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Input and output values for f(x) = 2x + 1"
          >
            <thead>
              <tr>
                <th scope="col">Input x (minutes)</th>
                <th scope="col">Calculation 2x + 1</th>
                <th scope="col">Output f(x) (seconds)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>0</td>
                <td>2(0) + 1</td>
                <td>1</td>
              </tr>
              <tr>
                <td>1</td>
                <td>2(1) + 1</td>
                <td>3</td>
              </tr>
              <tr>
                <td>2</td>
                <td>2(2) + 1</td>
                <td>5</td>
              </tr>
              <tr>
                <td>3</td>
                <td>2(3) + 1</td>
                <td>7</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Outside the running example:</strong> Converting Celsius to
          Fahrenheit is also a function—each Celsius temperature maps to one
          exact Fahrenheit temperature.
        </p>
        <figure className={styles.figure}>
          <Image
            src={functionMachineImage}
            alt="Three-step diagram showing Input x values 0, 1, 2, 3 flowing left to right into the Rule f(x) = 2x + 1 and producing Output y values 1, 3, 5, 7, with a vending machine analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            A function rule turns each input x into one predictable output y.
          </figcaption>
        </figure>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <dt>Can two different inputs share the same output?</dt>
            <dd>
              Yes. Two vending-machine buttons can stock the same snack; what a
              function forbids is one input giving two different outputs.
            </dd>
            <dt>What does f(2) = 5 mean?</dt>
            <dd>
              When you put 2 into rule f, the output is 5—not f multiplied by 2.
            </dd>
          </dl>
        </div>
      </section>

      <section id="graph-points">
        <h2 tabIndex={-1}>A graph plots every input-output pair as a point.</h2>
        <p>
          <strong>Everyday analogy:</strong> Reading a graph is like reading a
          city street grid—walk across to find the avenue (<code>x</code>), then
          walk up to find the street (<code>y</code>).
        </p>
        <p>
          A <strong>graph</strong> draws two perpendicular number lines: the
          horizontal <strong>x-axis</strong> holds inputs, and the vertical{" "}
          <strong>y-axis</strong> holds outputs. Each pair{" "}
          <code>(x, f(x))</code> becomes one dot at coordinates{" "}
          <code>(x, y)</code>.
        </p>
        <p>
          Plotting our transcription table places dots at <code>(0, 1)</code>,{" "}
          <code>(1, 3)</code>, <code>(2, 5)</code>, and <code>(3, 7)</code>.
          Because audio length can also be fractional, connecting the dots forms
          a straight line where <strong>every point on the line</strong> is a
          valid <code>(x, y)</code> pair.
        </p>
        <div className={styles.exampleBox}>
          <div className={styles.exampleTitle}>
            Worked example: Plot a fractional input at x = 1.5
          </div>
          <p className={styles.exampleSetup}>
            Find where a <code>1.5</code>-minute audio clip lands on the graph
            of <code>f(x) = 2x + 1</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute the output for x = 1.5
                </div>
                <div className={styles.stepEq}>
                  f(1.5) = 2(1.5) + 1 = 3 + 1 = 4
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Pair input and output as coordinates
                </div>
                <div className={styles.stepEq}>(x, y) = (1.5, 4)</div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Locate the point on the grid
                </div>
                <div className={styles.stepEq}>
                  1.5 units right on x-axis, then 4 units up on y-axis
                </div>
                <p className={styles.stepNote}>
                  It sits right on the straight line halfway between (1, 3) and
                  (2, 5).
                </p>
              </div>
            </li>
          </ol>
        </div>
        <p>
          <strong>Vertical line test:</strong> How can you tell whether any
          drawn curve represents a function? Imagine sliding a vertical line
          from left to right: a vertical line fixes one <code>x</code>, so if it
          crosses the graph at two or more points at once, that single input has
          multiple outputs and the graph is <strong>not</strong> a function.
        </p>
        <p>
          <strong>Outside the running example:</strong> A phone battery chart
          plots time of day on the horizontal axis and battery percentage on the
          vertical axis—at any given minute, your phone has only one battery
          level.
        </p>
        <figure className={styles.figure}>
          <Image
            src={graphCoordinatesImage}
            alt="Coordinate grid plotting points (0, 1), (1, 3), (2, 5), and (3, 7) along the straight line f(x) = 2x + 1 with x-axis (Input), y-axis (Output), dashed guide lines at (2, 5), a city map analogy, and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Go across to input x = 2, then up to the line to read output y = 5.
          </figcaption>
        </figure>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <dt>How do you read f(2) directly from a graph?</dt>
            <dd>
              Find 2 on the horizontal x-axis, move straight up to the line, and
              read the height on the vertical y-axis (5).
            </dd>
            <dt>Why does a circle fail the vertical line test?</dt>
            <dd>
              A vertical line through the middle of a circle crosses both the
              top and bottom edges—two y outputs for one x input.
            </dd>
          </dl>
        </div>
      </section>

      <section id="slope-intercept">
        <h2 tabIndex={-1}>
          Slope tilts the line; intercept shifts it up or down.
        </h2>
        <p>
          <strong>Everyday analogy:</strong> Think of a taxi fare. A flat pickup
          fee before the car moves is the <strong>intercept</strong>, and the
          extra charge for each kilometer driven is the <strong>slope</strong>.
        </p>
        <p>
          Every straight-line rule can be written as{" "}
          <span className={styles.formula}>f(x) = w·x + b</span>. In machine
          learning (and <Link href="/learn/genai-basics/c6-01">Lesson 6.1</Link>
          ), <code>w</code> is called the <strong>weight</strong> and{" "}
          <code>b</code> is called the <strong>bias</strong>:
        </p>
        <ul>
          <li>
            <strong>Intercept (b):</strong> The output when <code>x = 0</code>{" "}
            (where the line crosses the vertical y-axis). In{" "}
            <code>f(x) = 2x + 1</code>, <code>b = 1</code> places the start at{" "}
            <code>(0, 1)</code>.
          </li>
          <li>
            <strong>Slope (w):</strong> How much <code>y</code> changes whenever{" "}
            <code>x</code> increases by <code>+1</code>. In{" "}
            <code>f(x) = 2x + 1</code>, <code>w = 2</code> means every{" "}
            <code>+1</code> step right moves <code>+2</code> steps up.
          </li>
        </ul>
        <div className={styles.exampleBox}>
          <div className={styles.exampleTitle}>
            Worked example: Read slope and intercept from f(x) = 2x + 1
          </div>
          <p className={styles.exampleSetup}>
            Match <code>f(x) = 2x + 1</code> to <code>f(x) = w·x + b</code> to
            sketch the line without computing every point.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Read the intercept b to pin the start at x = 0
                </div>
                <div className={styles.stepEq}>
                  b = 1 → y-intercept at (0, 1)
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Read the slope w to get the rise per +1 step right
                </div>
                <div className={styles.stepEq}>
                  w = 2 → +1 right in x, +2 up in y
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Take one step from the intercept to check the next point
                </div>
                <div className={styles.stepEq}>(0 + 1, 1 + 2) = (1, 3)</div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            If <code>w</code> is positive the line climbs; if <code>w = 0</code>{" "}
            it is flat; if <code>w</code> is negative it slopes downward.
          </p>
        </div>
        <p>
          Notice what changes when we tweak one number at a time in our running
          example:
        </p>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Comparing slope and intercept changes on f(x) = 2x + 1"
          >
            <thead>
              <tr>
                <th scope="col">Rule</th>
                <th scope="col">Slope w</th>
                <th scope="col">Intercept b</th>
                <th scope="col">Effect on graph</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2x + 1</td>
                <td>2</td>
                <td>1</td>
                <td>Baseline line through (0, 1)</td>
              </tr>
              <tr>
                <td>1x + 1</td>
                <td>1</td>
                <td>1</td>
                <td>Same start, flatter climb</td>
              </tr>
              <tr>
                <td>2x + 3</td>
                <td>2</td>
                <td>3</td>
                <td>Same tilt, shifted 2 units up</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="micro">
          Terminology note: In strict linear algebra, <code>w·x + b</code> when{" "}
          <code>b</code> is not <code>0</code> is called an <em>affine</em>{" "}
          function; introductory algebra and machine learning commonly call it
          linear because its graph is a straight line.
        </p>
        <figure className={styles.figure}>
          <Image
            src={slopeInterceptImage}
            alt="Graph of f(x) = 2x + 1 highlighting the y-intercept dot at (0, 1) labeled Intercept b = 1 and a slope step triangle showing +1 right and +2 up labeled Slope w = 2, with a taxi fare analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Intercept b = 1 pins the height at x = 0; slope w = 2 sets the +2
            rise for each +1 step right.
          </figcaption>
        </figure>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <dt>
              If you increase b from 1 to 4 without changing w, does the line
              get steeper?
            </dt>
            <dd>
              No. Increasing b shifts the entire line upward while keeping the
              exact same tilt.
            </dd>
            <dt>What does a negative slope like w = −2 look like?</dt>
            <dd>
              The line tilts downward from left to right: each +1 step in x
              drops y by 2.
            </dd>
          </dl>
        </div>
      </section>

      <section id="linear-nonlinear">
        <h2 tabIndex={-1}>
          Straight lines cannot bend; AI adds nonlinear curves.
        </h2>
        <p>
          <strong>Everyday analogy:</strong> A rigid wooden ruler can only draw
          straight edges, while a flexible wire can bend around corners.
        </p>
        <p>
          Audio length is never negative, but mathematical inputs in AI often
          are—for example, signed feature scores below zero. Once we allow any
          real number <code>x</code> (negative, zero, or positive), we can
          classify functions by one clear test:
        </p>
        <ul>
          <li>
            <strong>Linear function:</strong> Its entire graph fits on a{" "}
            <strong>single straight line</strong> (constant slope everywhere).
          </li>
          <li>
            <strong>Nonlinear function:</strong> Its graph does{" "}
            <strong>not</strong> fit on a single straight line—it bends, curves,
            or jumps.
          </li>
        </ul>
        <p>
          A widely used nonlinear function in neural networks is{" "}
          <strong>ReLU</strong> (Rectified Linear Unit), written{" "}
          <span className={styles.formula}>ReLU(x) = max(0, x)</span>. Here{" "}
          <code>max(a, b)</code> picks the larger of the two numbers (or that
          same number when they are equal).
        </p>
        <div className={styles.exampleBox}>
          <div className={styles.exampleTitle}>
            Worked example: Evaluate ReLU(x) = max(0, x)
          </div>
          <p className={styles.exampleSetup}>
            Compare each input <code>x</code> against <code>0</code> and keep
            whichever value is larger.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Negative input (x = −2)</div>
                <div className={styles.stepEq}>ReLU(−2) = max(0, −2) = 0</div>
                <p className={styles.stepNote}>
                  0 is larger than −2, so negative inputs are clipped flat to 0.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Zero input (x = 0)</div>
                <div className={styles.stepEq}>ReLU(0) = max(0, 0) = 0</div>
                <p className={styles.stepNote}>
                  Both values tie at 0 — this is where the graph bends.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Positive input (x = 2)</div>
                <div className={styles.stepEq}>ReLU(2) = max(0, 2) = 2</div>
                <p className={styles.stepNote}>
                  Positive inputs pass through unchanged with slope 1.
                </p>
              </div>
            </li>
          </ol>
        </div>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Input and output values for ReLU(x) = max(0, x)"
          >
            <thead>
              <tr>
                <th scope="col">Input x</th>
                <th scope="col">max(0, x)</th>
                <th scope="col">ReLU(x)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>−2</td>
                <td>max(0, −2)</td>
                <td>0</td>
              </tr>
              <tr>
                <td>−1</td>
                <td>max(0, −1)</td>
                <td>0</td>
              </tr>
              <tr>
                <td>0</td>
                <td>max(0, 0)</td>
                <td>0</td>
              </tr>
              <tr>
                <td>1</td>
                <td>max(0, 1)</td>
                <td>1</td>
              </tr>
              <tr>
                <td>2</td>
                <td>max(0, 2)</td>
                <td>2</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Notice how ReLU stays flat at <code>0</code> (slope <code>0</code>)
          for negative inputs and rises diagonally (slope <code>1</code>) for
          positive inputs. Technically it is <em>piecewise linear</em> (two
          straight rays meeting at <code>x = 0</code>), which makes it nonlinear
          overall because no single straight line fits both halves.
        </p>
        <p>
          Another nonlinear example you will try in the lab is{" "}
          <strong>squaring</strong>, written <code>x²</code>, which multiplies a
          number by itself (<code>x × x</code>).
        </p>
        <div className={styles.exampleBox}>
          <div className={styles.exampleTitle}>
            Worked example: Why f(x) = x² curves into a U
          </div>
          <p className={styles.exampleSetup}>
            Evaluate <code>f(x) = x²</code> at negative, zero, and positive
            inputs.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Negative input (x = −2)</div>
                <div className={styles.stepEq}>
                  (−2)² = (−2) × (−2) = 4 → point (−2, 4)
                </div>
                <p className={styles.stepNote}>
                  Multiplying two negative numbers gives a positive number.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Zero input (x = 0)</div>
                <div className={styles.stepEq}>
                  0² = 0 × 0 = 0 → point (0, 0)
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>Positive input (x = 2)</div>
                <div className={styles.stepEq}>
                  2² = 2 × 2 = 4 → point (2, 4)
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            Both <code>x = −2</code> and <code>x = 2</code> produce output{" "}
            <code>4</code>, bending the graph into a smooth U-shaped curve.
          </p>
        </div>
        <p>
          <strong>Outside the running example:</strong> A noise gate on a
          microphone acts like ReLU—quiet background hiss below a threshold is
          clipped to <code>0</code>, while louder speech passes through.
        </p>
        <p>
          <strong>Why neural networks need this:</strong> Feeding the output of
          one straight-line rule directly into another straight-line rule always
          collapses into a single straight-line rule. Adding nonlinear bends
          like ReLU between layers lets a neural network shape curved boundaries
          around real-world patterns (full layer mechanics live in Chapter 6).
        </p>
        <figure className={styles.figure}>
          <Image
            src={linearVsNonlinearImage}
            alt="Side-by-side comparison of Linear f(x) = 2x + 1 forming one straight line and Nonlinear ReLU(x) = max(0, x) staying flat for negative x and bending upward at x = 0, with a ruler and flexible wire analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Linear functions hold one constant slope; ReLU changes slope at x =
            0 so networks can bend.
          </figcaption>
        </figure>
      </section>

      <Check
        id="practice"
        title="Practice: Read a rule and its numbers."
        question="For the illustrative linear rule f(x) = 3x + 2, what are the slope, the y-intercept, and the output f(4)?"
        options={[
          "Slope 2, intercept 3, and f(4) = 11",
          "Slope 3, intercept 2, and f(4) = 12",
          "Slope 3, intercept 2, and f(4) = 14",
          "Slope 5, intercept 0, and f(4) = 20",
        ]}
        correct={2}
        explanation="In f(x) = w·x + b, the number multiplying x is the slope (w = 3) and the added constant is the intercept (b = 2). Substituting x = 4 gives f(4) = 3(4) + 2 = 12 + 2 = 14."
        wrongFeedback={[
          "You swapped slope and intercept. The number multiplying x is the slope (3), and the standalone constant is the intercept (2), giving 3(4) + 2 = 14.",
          "The slope (3) and intercept (2) are right, but you left out the + 2 when calculating f(4). Multiply 3 × 4 = 12, then add 2 to get 14.",
          "",
          "Do not add 3 and 2 before multiplying by x. Multiply 3 × 4 = 12 first, then add the intercept 2 to get 14.",
        ]}
      />

      <section id="lab">
        <h2 tabIndex={-1}>Explore the Function Grapher Lab.</h2>
        <p>
          Now test how formula, table, and graph move together in real time.
        </p>
        <div className={styles.instructions}>
          <h3>Try it in this order</h3>
          <ol>
            <li>
              In <strong>Linear</strong> mode (<code>f(x) = 2x + 1</code>),
              slide <strong>Input x</strong> from <code>2</code> down to{" "}
              <code>0</code> and watch the blue dot land on the y-intercept{" "}
              <code>(0, 1)</code>.
            </li>
            <li>
              Change <strong>Slope / weight w</strong> to <code>−1</code> to see
              the line tilt downward, then change{" "}
              <strong>Intercept / bias b</strong> to shift the whole line up or
              down.
            </li>
            <li>
              Switch to <strong>ReLU</strong> (starts at <code>max(0, x)</code>{" "}
              with <code>w = 1, b = 0</code>). Adjust <code>b</code> to slide
              the bend, try <code>w = −1</code> to flip the flat side to the
              right, and check <code>w = 0</code>.
            </li>
            <li>
              Switch to <strong>Square</strong> (<code>x² + b</code>) and sweep{" "}
              <code>x</code> from <code>−2</code> to <code>2</code> to watch the
              smooth U-shaped curve.
            </li>
          </ol>
        </div>
        <FunctionGraphLab />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="Suppose an AI rule must output 0 for every negative input x and then rise steadily as x becomes positive. Which rule matches that behavior?"
        options={[
          "f(x) = 2x + 5",
          "f(x) = max(0, x)",
          "f(x) = 0x + 0",
          "f(x) = x²",
        ]}
        correct={1}
        explanation="f(x) = max(0, x) (ReLU) outputs 0 for every negative input and equals x for positive inputs. Its graph bends at x = 0, so no single straight line can replace it."
        wrongFeedback={[
          "f(x) = 2x + 5 is a single straight line with constant slope 2. For negative inputs such as x = −3 it outputs −1 rather than staying flat at 0.",
          "",
          "f(x) = 0x + 0 has slope 0 everywhere, so it outputs 0 for positive inputs too and never rises.",
          "f(x) = x² turns negative inputs into positive outputs—for example (−2)² = 4—instead of keeping them flat at 0.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>Four habits for reading any AI function or graph:</strong>
          </p>
          <ul>
            <li>
              <strong>One input, one output:</strong> A function{" "}
              <code>f(x)</code> maps each input <code>x</code> to a single
              output <code>y</code> (passing the vertical line test).
            </li>
            <li>
              <strong>Graphs are point collections:</strong> Every dot{" "}
              <code>(x, y)</code> on a curve is an input-output pair—read{" "}
              <code>x</code> across and <code>y</code> vertically.
            </li>
            <li>
              <strong>Slope tilts, intercept shifts:</strong> In{" "}
              <code>f(x) = w·x + b</code>, weight <code>w</code> sets the climb
              per <code>+1</code> step and bias <code>b</code> sets the height
              at <code>x = 0</code>.
            </li>
            <li>
              <strong>Nonlinear bends unlock curves:</strong> Straight lines
              hold one slope everywhere; nonlinear functions like ReLU and{" "}
              <code>x²</code> let AI models capture curved patterns.
            </li>
          </ul>
          <div className={styles.nextLinks}>
            <Link className="button small" href="/learn/genai-basics/c6-01">
              Pair with Lesson 6.1: Neurons, weights and biases →
            </Link>
            <Link
              className="button small secondary"
              href="/course/mathematics-for-ai"
            >
              Back to Mathematics for AI
            </Link>
          </div>
        </div>
      </section>
    </LessonFrame>
  );
}
