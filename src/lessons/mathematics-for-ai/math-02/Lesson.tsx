import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { MatrixLab } from "./MatrixLab";
import matrixMultiplyImg from "./matrix-multiply.webp";
import linearTransformImg from "./linear-transform.webp";
import aiWeightMatrixImg from "./ai-weight-matrix.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
      number="M2.1"
      title="Matrices and transformations"
      lead="Read a matrix as an active rule that turns an input vector into a new output vector, see how 2 × 2 matrices stretch, rotate, or shear space, and connect that math to a dense neural network layer."
    >
      <section id="overview">
        <h2 tabIndex={-1}>What a matrix is</h2>
        <p>
          In the previous lesson on vectors, you saw that a vector is an ordered
          list of numbers, such as <code>[2, 1]</code>. Here is the path we will
          follow to turn one vector into another:
        </p>
        <ol className={styles.roadmap}>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapNum}>1 · Grid</span>
            <strong>Matrix &amp; shape</strong>
          </li>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapNum}>2 · Recipe</span>
            <strong>Matrix–vector product</strong>
          </li>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapNum}>3 · Geometry</span>
            <strong>Linear transformation</strong>
          </li>
          <li className={styles.roadmapItem}>
            <span className={styles.roadmapNum}>4 · AI Layer</span>
            <strong>Weight matrix</strong>
          </li>
        </ol>

        <p>
          A <strong>matrix</strong> is a rectangular grid of numbers arranged in
          horizontal <strong>rows</strong> and vertical <strong>columns</strong>
          . We describe its <strong>shape</strong> as{" "}
          <code>rows × columns</code>—always rows first, then columns.
        </p>
        <p>
          It is tempting to think of a matrix as a passive spreadsheet that
          merely stores numbers. In AI and linear algebra, it is more useful to
          read a matrix as an <strong>active rule</strong>—like a mixing board
          or recipe card that takes an input vector and blends it into a new
          output vector.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Everyday example · Cafe ingredient table (illustrative)
          </div>
          <p className={styles.exampleSetup}>
            Imagine a small coffee counter that makes lattes and cortados. Each
            row of this <code>2 × 2</code> matrix records how much of one
            ingredient goes into each drink:
          </p>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>Latte (col 1)</th>
                  <th>Cortado (col 2)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Espresso shots</td>
                  <td>2</td>
                  <td>2</td>
                </tr>
                <tr>
                  <td>Milk (oz)</td>
                  <td>8</td>
                  <td>2</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Multiply Row 1 (espresso) by order vector <code>[3, 1]</code>{" "}
                  (3 lattes, 1 cortado)
                </div>
                <div className={styles.stepEq}>
                  (2 × 3) + (2 × 1) = 6 + 2 = 8 shots
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Multiply Row 2 (milk) by order vector <code>[3, 1]</code>
                </div>
                <div className={styles.stepEq}>
                  (8 × 3) + (2 × 1) = 24 + 2 = 26 oz
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            Giving the table an order vector <code>[3, 1]</code> transforms the
            drink order into total ingredients: <code>8</code> shots of espresso
            and <code>26</code> oz of milk.
          </p>
        </div>
      </section>

      <section id="multiply">
        <h2 tabIndex={-1}>How a matrix multiplies a vector</h2>
        <p>
          When you multiply a matrix by a vector, you compute a{" "}
          <strong>matrix–vector product</strong>. Instead of multiplying
          matching slots one by one, each row of the matrix combines the entire
          input vector into a single output number.
        </p>
        <p>
          Think of a mixing board turning two input dials into two new audio
          channels. Each row sets the dial weights for one output channel.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Worked example · 2 × 2 matrix times input vector [2, 1]
          </div>
          <p className={styles.exampleSetup}>
            Multiply matrix <code>W</code> (Row 1 <code>[2, 3]</code>, Row 2{" "}
            <code>[1, -1]</code>) by input vector <code>x = [2, 1]</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Combine Row 1 <code>[2, 3]</code> with <code>x = [2, 1]</code>
                </div>
                <div className={styles.stepEq}>
                  (2 × 2) + (3 × 1) = 4 + 3 = 7
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Combine Row 2 <code>[1, -1]</code> with{" "}
                  <code>x = [2, 1]</code>
                </div>
                <div className={styles.stepEq}>
                  (1 × 2) + (-1 × 1) = 2 − 1 = 1
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Collect the two row results into the output vector
                </div>
                <div className={styles.stepEq}>W × [2, 1] = [7, 1]</div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            Order and direction matter: transposing <code>W</code> gives{" "}
            <code>[5, 5]</code>, swapping the two columns gives{" "}
            <code>[8, -1]</code>, and summing each row without using{" "}
            <code>x</code> gives <code>[5, 0]</code>—all different from{" "}
            <code>[7, 1]</code>.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={matrixMultiplyImg}
            alt="Diagram of matrix-vector multiplication: Input vector [2, 1] flows into a 2 x 2 Matrix with Row 1: [2, 3] and Row 2: [1, -1], producing Output vector [7, 1]. Analogy: like a mixing board turning input dials into new channels. Key takeaways: each row produces one output number, and matrix columns must match vector length."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Each row of the matrix pairs up with the input vector, multiplies
            matching entries, and sums them into one output entry.
          </figcaption>
        </figure>

        <h3>Why shapes must match</h3>
        <p>
          Every row in a matrix has as many weights as the matrix has columns.
          For every weight to have an input number to multiply, the{" "}
          <strong>number of columns in the matrix</strong> must equal the{" "}
          <strong>length of the input vector</strong>.
        </p>
        <div className={styles.exampleGrid}>
          <div className={styles.card}>
            <h3>Valid: (2 × 3) × length 3 → length 2</h3>
            <p className={styles.exampleSetup}>
              Matrix <code>M</code> has Row 1 <code>[1, 0, 2]</code> and Row 2{" "}
              <code>[0, 1, -1]</code>. Multiplying by <code>[2, 1, 3]</code>{" "}
              pairs 3 weights with 3 inputs:
            </p>
            <ol className={styles.stepList}>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  1
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>Row 1 with input</div>
                  <div className={styles.stepEq}>1×2 + 0×1 + 2×3 = 8</div>
                </div>
              </li>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  2
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>Row 2 with input</div>
                  <div className={styles.stepEq}>0×2 + 1×1 + (-1)×3 = -2</div>
                </div>
              </li>
            </ol>
            <p className={styles.exampleTakeaway}>
              Output: <code>[8, -2]</code> (length 2).
            </p>
          </div>
          <div className={styles.card}>
            <h3>Invalid: (2 × 3) × length 2</h3>
            <p>
              Multiplying the same <code>2 × 3</code> matrix by{" "}
              <code>[2, 1]</code> cannot run. Each row expects 3 input numbers,
              so the third weight has no partner to multiply.
            </p>
          </div>
        </div>

        <Check
          title="Quick check: output shape"
          question="A matrix has shape 4 × 3 (4 rows and 3 columns). If you multiply it by a 3-number vector, how many numbers are in the output vector?"
          options={[
            "3 numbers, matching the input vector length.",
            "4 numbers, one from each row of the matrix.",
            "12 numbers, because 4 × 3 = 12.",
          ]}
          correct={1}
          explanation="The 3 columns match the 3-number input vector, and each of the 4 rows produces one output number—giving an output vector of length 4."
          wrongFeedback={[
            "The 3 columns must match the input length (3), while the number of rows (4) sets the output length.",
            "",
            "Each row combines its 3 products into a single sum, so you get 1 output number per row (4), not 1 per matrix entry (12).",
          ]}
        />
      </section>

      <section id="transform">
        <h2 tabIndex={-1}>Matrices as geometric transformations</h2>
        <p>
          Because a 2-number vector like <code>v = [2, 1]</code> can also be
          drawn as an arrow on a 2D grid (2 steps right, 1 step up), multiplying
          by a <code>2 × 2</code> matrix moves that arrow to a new location.
        </p>
        <p>
          Mathematically, a matrix defines a{" "}
          <strong>linear transformation</strong>: a rule that preserves scaling
          and addition. Doubling any input vector doubles its output, and adding
          two input vectors adds their outputs.
        </p>
        <p>
          Two visual facts follow directly from that rule. First, the{" "}
          <strong>origin (0, 0) stays fixed</strong> (multiplying{" "}
          <code>[0, 0]</code> by any <code>2 × 2</code> matrix gives{" "}
          <code>[0, 0]</code>). Second, straight grid lines never bend or curve:
          for stretching, rotating, or tilting, parallel lines stay straight and
          evenly spaced, while a squashing matrix can flatten lines cleanly onto
          a single straight line or point.
        </p>

        <div className={styles.exampleGrid}>
          <div className={styles.card}>
            <h3>Scale (stretch x by 2)</h3>
            <p className={styles.exampleSetup}>
              Matrix <code>[[2, 0], [0, 1]]</code> times <code>[2, 1]</code>.
            </p>
            <ol className={styles.stepList}>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  1
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>New x (Row 1)</div>
                  <div className={styles.stepEq}>2×2 + 0×1 = 4</div>
                </div>
              </li>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  2
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>New y (Row 2)</div>
                  <div className={styles.stepEq}>0×2 + 1×1 = 1</div>
                </div>
              </li>
            </ol>
            <p className={styles.exampleTakeaway}>
              Output <code>[4, 1]</code>: doubles horizontal distance while
              keeping vertical height unchanged.
            </p>
          </div>
          <div className={styles.card}>
            <h3>Rotate 90° counterclockwise</h3>
            <p className={styles.exampleSetup}>
              Matrix <code>[[0, -1], [1, 0]]</code> times <code>[2, 1]</code>.
            </p>
            <ol className={styles.stepList}>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  1
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>New x (Row 1)</div>
                  <div className={styles.stepEq}>0×2 + (-1)×1 = -1</div>
                </div>
              </li>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  2
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>New y (Row 2)</div>
                  <div className={styles.stepEq}>1×2 + 0×1 = 2</div>
                </div>
              </li>
            </ol>
            <p className={styles.exampleTakeaway}>
              Output <code>[-1, 2]</code>: turns the entire grid a quarter-turn
              counterclockwise around <code>(0, 0)</code>.
            </p>
          </div>
          <div className={styles.card}>
            <h3>Shear (tilt sideways)</h3>
            <p className={styles.exampleSetup}>
              Matrix <code>[[1, 1], [0, 1]]</code> times <code>[2, 1]</code>.
            </p>
            <ol className={styles.stepList}>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  1
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>New x (Row 1)</div>
                  <div className={styles.stepEq}>1×2 + 1×1 = 3</div>
                </div>
              </li>
              <li className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  2
                </span>
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>New y (Row 2)</div>
                  <div className={styles.stepEq}>0×2 + 1×1 = 1</div>
                </div>
              </li>
            </ol>
            <p className={styles.exampleTakeaway}>
              Output <code>[3, 1]</code>: slides points sideways in proportion
              to their vertical coordinate <code>y</code> (right when{" "}
              <code>y &gt; 0</code>, left when <code>y &lt; 0</code>, and
              unchanged on the x-axis), turning squares into slanted
              parallelograms.
            </p>
          </div>
        </div>

        <p>
          There is a handy shortcut for reading any <code>2 × 2</code> matrix
          visually: <strong>Column 1</strong> shows where the right-pointing
          unit vector <code>[1, 0]</code> lands, and <strong>Column 2</strong>{" "}
          shows where the up-pointing unit vector <code>[0, 1]</code> lands. In
          photo editors and 2D games, rotating or resizing a sprite applies a
          matrix like these to every corner coordinate at once.
        </p>

        <figure className={styles.figure}>
          <Image
            src={linearTransformImg}
            alt="Diagram of a linear transformation: Original grid with fixed origin (0, 0) and arrow [2, 1] passes through Rotate 90 degrees to Transformed grid with origin (0, 0) fixed and arrow [-1, 2]. Analogy: like turning or stretching a grid pinned at the center. Key takeaways: origin (0, 0) stays fixed in place, and straight lines never bend or curve."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            A 90° counterclockwise rotation moves [2, 1] to [-1, 2] while
            pinning the origin (0, 0) and keeping every grid line straight.
          </figcaption>
        </figure>

        <Check
          title="Quick check: what makes a transformation linear"
          question="Which property must every linear transformation follow (including one that squashes space onto a line)?"
          options={[
            "The origin (0, 0) stays fixed, and doubling any input vector doubles its output.",
            "Every input vector shifts 2 units right by adding [2, 0].",
            "Every vector keeps the exact same distance from the origin to its arrow tip.",
          ]}
          correct={0}
          explanation="Linear transformations preserve scaling and addition, which guarantees that [0, 0] stays at (0, 0) and scaling an input scales its output by the same factor—even for a squashing matrix."
          wrongFeedback={[
            "",
            "Adding [2, 0] moves the origin from (0, 0) to (2, 0), so a constant shift is not a linear transformation.",
            "Rotations preserve distances from the origin, but scaling and squashing are still linear transformations even though they stretch or shrink vectors.",
          ]}
        />
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Matrix Transformation Studio</h2>
        <p>
          Experiment with a <code>2 × 2</code> matrix on the 2D grid below. The
          dashed arrow is your input vector <code>v</code>, the solid arrow is
          the output <code>M × v</code>, and the shaded shape shows where the{" "}
          <strong>unit square</strong>—the 1 × 1 square with corners{" "}
          <code>(0, 0)</code>, <code>(1, 0)</code>, <code>(1, 1)</code>, and{" "}
          <code>(0, 1)</code>—lands after the transformation.
        </p>
        <ol className={styles.steps}>
          <li>
            Start with <strong>Scale (×2 on x)</strong> on{" "}
            <code>v = [2, 1]</code> and confirm the output lands at{" "}
            <code>[4, 1]</code>.
          </li>
          <li>
            Click <strong>Rotate 90°</strong> and watch <code>[2, 1]</code>{" "}
            swing to <code>[-1, 2]</code> while the origin dot stays pinned.
          </li>
          <li>
            Try <strong>Shear</strong>, then <strong>Squash to x-axis</strong>{" "}
            to see how a matrix can flatten the entire 2D square onto a single
            line.
          </li>
          <li>
            Use the <code>−</code> and <code>+</code> buttons to edit matrix
            entries or the input vector, and verify each row calculation by
            hand.
          </li>
        </ol>
        <MatrixLab />
      </section>

      <section id="ai-layers">
        <h2 tabIndex={-1}>How dense AI layers use matrices</h2>
        <p>
          In a neural network, a <strong>dense (fully connected) layer</strong>{" "}
          is a layer where every neuron reads every number in the input vector.
          Each input number, called an <strong>input feature</strong>, describes
          one measurable property of an example. The layer stores its learned
          weights in a <strong>weight matrix</strong> <code>W</code>, where each
          row holds the weights for one neuron.
        </p>
        <p>
          Multiplying <code>W × x</code> computes every neuron&apos;s weighted
          sum in a single operation—before any bias or activation is applied.
          Because a rectangular matrix can have more or fewer rows than columns,
          a layer can also expand or compress a feature vector, such as turning
          3 input features into 2 weighted sums with a <code>2 × 3</code> weight
          matrix.
        </p>

        <figure className={styles.figure}>
          <Image
            src={aiWeightMatrixImg}
            alt="Diagram of a weight matrix in a dense layer: Input features (3) labelled x1, x2, x3 flow into Weight matrix (2 x 3) with Row 1: Neuron 1 and Row 2: Neuron 2, producing Layer scores (2) labelled Score 1 and Score 2 (the weighted sums before any bias or activation). Analogy: like two judges scoring the same three traits differently. Key takeaways: each row holds one neuron's weights, and matrix shape can resize a vector."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            In a dense layer, a 2 × 3 weight matrix maps a 3-feature input
            vector into 2 neuron weighted sums (layer scores before bias or
            activation) in one matrix–vector product.
          </figcaption>
        </figure>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Worked dense-layer example (illustrative)
          </div>
          <p className={styles.exampleSetup}>
            Reuse the <code>2 × 3</code> matrix from earlier as a layer&apos;s
            weight matrix <code>W</code> (Neuron 1: <code>[1, 0, 2]</code>,
            Neuron 2: <code>[0, 1, -1]</code>) with input feature vector{" "}
            <code>x = [2, 1, 3]</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute Neuron 1&apos;s weighted sum (Row 1)
                </div>
                <div className={styles.stepEq}>
                  (1 × 2) + (0 × 1) + (2 × 3) = 2 + 0 + 6 = 8
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute Neuron 2&apos;s weighted sum (Row 2)
                </div>
                <div className={styles.stepEq}>
                  (0 × 2) + (1 × 1) + (-1 × 3) = 0 + 1 − 3 = -2
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Collect both neuron scores into the layer output vector
                </div>
                <div className={styles.stepEq}>W × x = [8, -2]</div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            One matrix–vector product compresses 3 input features into 2 neuron
            weighted sums in a single step.
          </p>
        </div>

        <div className={styles.callout}>
          <div className={styles.calloutTitle}>What comes next in a layer</div>
          <p>
            Matrix multiplication handles the linear combination{" "}
            <code>W × x</code>. In practice, dense layers commonly add a learned{" "}
            <strong>bias</strong> vector next (covered in{" "}
            <em>Neurons, weights and biases</em>) and then pass the result
            through a <strong>non-linear activation function</strong> (explored
            in <em>Functions and graphs</em>) so stacked layers can learn curved
            patterns.
          </p>
        </div>
      </section>

      <Check
        id="check"
        title="Check your understanding"
        question="A dense layer uses a 2 × 3 weight matrix W where Row 1 is [2, 0, -1] and Row 2 is [1, 3, 0]. What is W × [1, 2, 4]?"
        options={["[2, 0, -4]", "[6, 7]", "[-2, 7]", "[7, -2]"]}
        correct={2}
        explanation="Row 1 gives 2×1 + 0×2 + (-1)×4 = 2 + 0 - 4 = -2, and Row 2 gives 1×1 + 3×2 + 0×4 = 1 + 6 + 0 = 7, producing the 2-number output vector [-2, 7]."
        wrongFeedback={[
          "That multiplies Row 1 entry by entry with [1, 2, 4] and stops before summing. A matrix–vector product sums each row's products into one number per row (length 2, not 3).",
          "Check the negative sign in Row 1: 2×1 + 0×2 + (-1)×4 is 2 - 4 = -2, not 2 + 4 = 6.",
          "",
          "Row 1 produces the first output entry (-2) and Row 2 produces the second (7), so the order is [-2, 7], not [7, -2].",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Key takeaway</h2>
        <div className={styles.takeawayBox}>
          <p>
            A <strong>matrix</strong> is not just a static grid of numbers—it is
            a <strong>linear transformation rule</strong>. Multiplying a{" "}
            <code>rows × columns</code> matrix by a length-<code>columns</code>{" "}
            vector combines each row with the input to produce a length-
            <code>rows</code> output vector, letting a dense neural network
            layer compute all of its neurons&apos; weighted sums at once.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
