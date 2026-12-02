import Link from "next/link";
import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "./Check";
import { ConvolutionLab } from "./ConvolutionLab";
import { FilterPractice } from "./FilterPractice";
import pixelsGridImage from "./images/pixels-grid.webp";
import slidingFilterImage from "./images/sliding-filter.webp";
import featureMapImage from "./images/feature-map.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="07"
      chapter={{
        label: "Neural Networks and Deep Learning",
        href: "/course/chapter-6",
      }}
      title="Vision and convolutional networks"
      lead="A convolutional network reads a picture as a grid of numbers and checks small regions one at a time to map where patterns stand out."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Images enter a network as grids of numbers.</h2>
        <p>
          Before a neural network can classify a photo, the picture must become
          numbers. This lesson follows six terms in order: pixel, local patch,
          filter, convolution, feature map, and convolutional neural network.
        </p>
        <p>
          A <strong>pixel</strong> is one image location—stored as a single
          brightness number in grayscale, or three values in{" "}
          <strong>RGB</strong> (<strong>red, green, and blue</strong>) stacked
          across three grids. A <strong>local patch</strong> is a small square
          region of neighboring pixels (3×3 here), named by its zero-based{" "}
          <strong>(row, col)</strong> top-left corner starting at row 0 and
          column 0.
        </p>
        <p>
          A <strong>weight</strong> is a multiplier, and a{" "}
          <strong>filter</strong> (also called a <strong>kernel</strong>) is a
          small grid of weights that scores one local patch at a time.{" "}
          <strong>Stride</strong> is how many cells the filter shifts each step,
          and <strong>no padding</strong> means no extra border cells are added:
          since a 3×3 patch reaches two cells right and down, it fits inside a
          5×5 grid only at top-left corners in rows 0–2 and columns 0–2, giving
          9 valid positions.
        </p>
        <p>
          Sliding those weights across each valid patch to compute a weighted
          sum is called <strong>convolution</strong> here—technically sliding
          without flipping weights is cross-correlation, though deep-learning
          frameworks commonly call this layer convolution. The output grid of
          patch scores is a <strong>feature map</strong>, and a{" "}
          <strong>convolutional neural network (CNN)</strong> stacks layers with
          sliding local filters over spatial grids such as images.
        </p>
        <div className={styles.example}>
          <strong>Running example: a 5×5 grayscale icon</strong>
          <p>
            Our toy image is one 5×5 grayscale grid where 0 is dark and 9 is
            bright, with a 3×3 bright square in rows 2–4, columns 2–4. For
            clarity, it simplifies real CNNs: it uses one grayscale grid rather
            than three RGB grids, stride 1 with no padding, no bias or
            activation function, and hand-picked filters rather than weights
            learned from data.
          </p>
        </div>
      </section>

      <section id="pixels">
        <h2 tabIndex={-1}>A picture is a grid of pixel numbers.</h2>
        <p>
          Picture a mosaic wall made of square tiles, each in one shade from
          charcoal to bright cream. That analogy shows how a picture splits into
          pixels, though a model reads plain numbers rather than looking at
          ceramic tiles.
        </p>
        <p>
          In our 5×5 icon, rows 0 and 1 hold all 0s. Rows 2, 3, and 4 each read{" "}
          <code>0, 0, 9, 9, 9</code>—sixteen dark 0s framing a 3×3 bright block
          of 9s at the bottom right.
        </p>
        <p>
          When you pinch-zoom far into a phone photo, smooth edges break into
          visible little squares. Those squares are pixels, and each holds
          brightness numbers for a vision model to process.
        </p>
        <figure className={styles.figure}>
          <Image
            src={pixelsGridImage}
            alt="Pixels as numbers: A vision model reads brightness values in a grid. A 5x5 icon flows across an arrow labelled Write each tile's value to Pixel numbers showing two rows of 0 0 0 0 0 and three rows of 0 0 9 9 9, with Dark = 0 and Bright = 9. Analogy: Like a mosaic where every tile has a brightness score. Key takeaways: One brightness value per pixel in this grayscale example. Color images typically stack three grids (RGB)."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            In this 5×5 grayscale icon, dark tiles become 0 and the 3×3 bright
            square becomes 9s.
          </figcaption>
        </figure>
      </section>

      <section id="filters">
        <h2 tabIndex={-1}>A local filter scores one patch at a time.</h2>
        <p>
          Imagine cutting a small square window in cardboard and sliding it over
          a poster one step at a time. That window illustrates focusing on one
          local patch, though a filter multiplies numbers by weights rather than
          merely looking through a frame.
        </p>
        <p>
          To score a 3×3 patch, multiply each of the 9 pixels by the matching
          filter weight and add the nine products. Our lab compares three
          hand-picked filters:
        </p>
        <ul>
          <li>
            <strong>Vertical step</strong> (<code>[−1, 0, 1]</code> on every
            row) subtracts the left-column sum from the right-column sum:
            positive means the right side is brighter, negative means the left
            side is brighter, and 0 means equal column sums.
          </li>
          <li>
            <strong>Horizontal step</strong> (<code>[−1, −1, −1]</code>,{" "}
            <code>[0, 0, 0]</code>, <code>[1, 1, 1]</code>) subtracts the
            top-row sum from the bottom-row sum: positive means brighter below,
            negative means brighter above, and 0 means equal row sums.
          </li>
          <li>
            <strong>Average brightness</strong> (all nine weights equal{" "}
            <code>1/9</code>) does not measure directional contrast; instead, it
            reports the mean brightness of the 3×3 patch on a 0-to-9 scale.
          </li>
        </ul>
        <p>
          Work through Vertical step at patch <code>(2, 1)</code> (rows 2–4,
          columns 1–3). Every row in that patch is <code>[0, 9, 9]</code>, which
          scores <code>0 × (−1) + 9 × 0 + 9 × 1 = 9</code> per row, adding up to{" "}
          <strong>+27</strong>.
        </p>
        <p>
          Slide one step right to <code>(2, 2)</code> inside the uniform bright
          square of <code>[9, 9, 9]</code>. Now the left column contributes{" "}
          <code>−27</code> and the right column contributes <code>+27</code>, so
          they cancel to <strong>0</strong>.
        </p>
        <p>
          Reusing one 3×3 filter across all nine valid positions is called{" "}
          <strong>weight sharing</strong>: excluding bias, the layer stores{" "}
          <strong>9 shared weights</strong> rather than{" "}
          <strong>81 separate weights</strong> across the nine patches. It works
          like moving one small cutout stencil across a printed form to check
          the same alignment rule in each box.
        </p>
        <figure className={styles.figure}>
          <Image
            src={slidingFilterImage}
            alt="Local 3x3 filter: Multiply matching cells and add them up. Patch at (2, 1) with three rows of 0, 9, 9 and a 3x3 filter with three rows of -1, 0, 1 flow across Multiply and add to Score: +27. Analogy: Like sliding a small window over one patch at a time. Key takeaways: A filter scores one local patch at a time. The same 9 weights slide across the grid."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            At patch (2, 1), the Vertical step filter multiplies three rows of
            [0, 9, 9] by [−1, 0, 1] to reach +27.
          </figcaption>
        </figure>
      </section>

      <section id="feature-maps">
        <h2 tabIndex={-1}>Sliding a filter builds a feature map.</h2>
        <p>
          Sliding a 3×3 filter across a 5×5 grid with stride 1 and no padding
          gives 3 valid rows (0 to 2) and 3 valid columns (0 to 2). Recording
          every patch score produces a 3×3 feature map.
        </p>
        <p>
          Each filter highlights a different pattern in the same 5×5 image.
          Compare the three 3×3 feature maps below:
        </p>
        <div className={styles.featureSummaryGrid}>
          <div className={styles.miniMapCard}>
            <h3>Vertical step</h3>
            <div
              className={styles.miniMatrix}
              aria-label="Vertical step feature map: 9, 9, 0; 18, 18, 0; 27, 27, 0"
            >
              <span>9</span>
              <span>9</span>
              <span>0</span>
              <span>18</span>
              <span>18</span>
              <span>0</span>
              <span className={styles.miniPeak}>+27</span>
              <span className={styles.miniPeak}>+27</span>
              <span>0</span>
            </div>
            <p>Peaks at (2, 0) and (2, 1) along the vertical bright step.</p>
          </div>
          <div className={styles.miniMapCard}>
            <h3>Horizontal step</h3>
            <div
              className={styles.miniMatrix}
              aria-label="Horizontal step feature map: 9, 18, 27; 9, 18, 27; 0, 0, 0"
            >
              <span>9</span>
              <span>18</span>
              <span className={styles.miniPeak}>+27</span>
              <span>9</span>
              <span>18</span>
              <span className={styles.miniPeak}>+27</span>
              <span>0</span>
              <span>0</span>
              <span>0</span>
            </div>
            <p>Peaks at (0, 2) and (1, 2) along the horizontal bright step.</p>
          </div>
          <div className={styles.miniMapCard}>
            <h3>Average brightness</h3>
            <div
              className={styles.miniMatrix}
              aria-label="Average brightness feature map: 1, 2, 3; 2, 4, 6; 3, 6, 9"
            >
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>2</span>
              <span>4</span>
              <span>6</span>
              <span>3</span>
              <span>6</span>
              <span className={styles.miniPeak}>9</span>
            </div>
            <p>Unique peak of 9 at (2, 2) inside the bright square.</p>
          </div>
        </div>
        <p>
          In Lesson 6.2, each unit computed a weighted sum, added a{" "}
          <strong>bias</strong> (an added offset), and passed the result through
          an activation function such as <strong>ReLU</strong> (a nonlinear rule
          that turns negative scores to 0 and keeps positive scores unchanged).
          Our toy stops at the weighted sum, whereas a real CNN layer can add a
          bias and apply a nonlinear activation across one or more learned
          filters—often many in parallel—before later layers combine nearby
          values from those earlier feature maps.
        </p>
        <figure className={styles.figure}>
          <Image
            src={featureMapImage}
            alt="Feature map: One score for every filter position. 5x5 pixels with patch (2, 1) outlined flows across Slide 3x3 filter to a 3x3 feature map showing 9 9 0, 18 18 0, and 27 27 0 with 27 highlighted. Analogy: Like a grid marking where a pattern stands out. Key takeaways: +27 marks the largest right-minus-left difference in this image. A layer can run many learned filters at once."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            With the Vertical step filter, each cell in the 3×3 feature map
            records one patch score; highlighted cell (2, 1) (27) corresponds to
            the outlined patch (2, 1), tied with (2, 0) at 27.
          </figcaption>
        </figure>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Slide a filter over the image.</h2>
        <p>
          Use the interactive grid below to test how each filter responds as it
          slides across the 5×5 icon.
        </p>
        <div className={styles.callout}>
          <strong>Try it in this order:</strong>
          <ol className={styles.trySteps}>
            <li>
              Start with <strong>Vertical step</strong> at <code>(2, 1)</code>{" "}
              (score <code>+27</code>) and inspect how left-column 0s and
              right-column 9s produce <code>+27</code>.
            </li>
            <li>
              Click cell <code>(2, 2)</code> inside the uniform bright square
              and verify the score drops to <code>0</code> because{" "}
              <code>−27</code> and <code>+27</code> cancel.
            </li>
            <li>
              Switch to <strong>Horizontal step</strong> and click{" "}
              <code>(1, 2)</code> to see the top boundary score <code>+27</code>{" "}
              while <code>(2, 2)</code> stays <code>0</code>.
            </li>
            <li>
              Switch to <strong>Average brightness</strong> and click{" "}
              <code>(2, 2)</code> to see its unique maximum score of{" "}
              <code>9</code> inside the bright square, then press{" "}
              <strong>Reset</strong>.
            </li>
          </ol>
        </div>
        <ConvolutionLab />
      </section>

      <section id="practice">
        <h2 tabIndex={-1}>Check what a local filter does.</h2>
        <p>
          Test your intuition on local patch cancellation, weight sharing, and
          what CNNs actually learn.
        </p>
        <FilterPractice />
      </section>

      <section id="limits" className={styles.prose}>
        <h2 tabIndex={-1}>
          Not every vision model learns edges-to-objects the same way.
        </h2>
        <p>
          A common oversimplification claims that CNNs always learn clean edge
          detectors in layer 1, shapes in middle layers, and whole objects at
          the end. Trained models do not follow one rigid, guaranteed ladder.
        </p>
        <p>
          Feature visualizations by{" "}
          <a
            href="https://arxiv.org/html/1311.2901"
            target="_blank"
            rel="noreferrer"
          >
            Zeiler and Fergus (2013)
          </a>{" "}
          showed edge- and color-sensitive responses in early layers of the
          trained CNNs they examined. Those patterns emerged from training on
          natural images rather than being hardcoded into every network.
        </p>
        <p>
          Other experiments show how strongly training data shapes what a model
          uses. When{" "}
          <a
            href="https://arxiv.org/html/1811.12231"
            target="_blank"
            rel="noreferrer"
          >
            Geirhos et al. (ICLR 2019)
          </a>{" "}
          tested images combining the shape of one object with the texture of
          another, the ImageNet-trained CNNs studied more often chose the
          texture label among predictions matching either cue; training the same
          ResNet-50 architecture on stylized images shifted its choices toward
          shape.
        </p>
        <p>
          Nor must every vision network slide convolutional filters at all.{" "}
          <a
            href="https://arxiv.org/html/2010.11929#S3.SS1"
            target="_blank"
            rel="noreferrer"
          >
            Dosovitskiy et al. (2020)
          </a>{" "}
          showed that a plain Vision Transformer splits an image into patches
          and uses <strong>attention</strong>—a mechanism that lets each patch
          weigh information from other patches across the image (covered in
          Lesson 6.9)—rather than sliding convolutions.
        </p>
        <p className="micro">
          Further reading: Goodfellow, Bengio, and Courville,{" "}
          <em>Deep Learning</em>,{" "}
          <a
            href="https://www.deeplearningbook.org/contents/convnets.html"
            target="_blank"
            rel="noreferrer"
          >
            Chapter 9: Convolutional Networks
          </a>
          . Explore further with the interactive{" "}
          <a
            href="https://poloclub.github.io/cnn-explainer/"
            target="_blank"
            rel="noreferrer"
          >
            CNN Explainer
          </a>
          .
        </p>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <div>
              <dt>
                Are a CNN&rsquo;s final filter weights prescribed as edge
                detectors before training?
              </dt>
              <dd>
                No. Although initial weights may be chosen or randomized before
                training starts, training adjusts the learned weights from data
                and a loss function; our toy uses hand-picked weights solely for
                clarity.
              </dd>
            </div>
            <div>
              <dt>Does a score of 0 mean every pixel in the patch is dark?</dt>
              <dd>
                Not necessarily. For contrast filters such as Vertical step, a
                uniform bright patch of 9s also scores 0 because equal left and
                right sums cancel.
              </dd>
            </div>
            <div>
              <dt>Do all neural vision models use sliding convolutions?</dt>
              <dd>
                No. Models such as plain Vision Transformers combine image
                patches using attention (Lesson 6.9) instead of sliding
                convolutions.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="A convolutional layer processes a 5×5 grayscale image (1 input channel) by applying a single 3×3 filter across all 9 valid patch positions (excluding bias). Which statement describes the weights used to score those 9 patches?"
        options={[
          "Only 1 weight is applied to the center pixel of each patch, ignoring the 8 surrounding pixels in the 3×3 patch.",
          "81 separate weights are stored—9 independent weights for each of the 9 patch positions.",
          "No weights are used because the layer copies each pixel value directly into the feature map.",
          "The same 9 weights are reused at all 9 valid 3×3 patch positions to compute each patch's score.",
        ]}
        correct={3}
        wrongFeedback={[
          "A 3×3 filter uses all 9 weights—one for each pixel in the 3×3 patch—rather than scoring only the center pixel.",
          "Because a convolutional filter shares weights as it slides across the grid, the layer does not store 81 separate position-specific weights for one 3×3 filter.",
          "A convolutional filter computes a weighted sum by multiplying each patch pixel by a filter weight rather than copying pixel values unchanged.",
          "",
        ]}
        explanation="Weight sharing reuses the same 9 weights across all 9 valid 3×3 patch positions to compute each patch's weighted sum."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            <strong>
              Local filters slide across pixels, and training shapes what they
              look for.
            </strong>{" "}
            Reusing one small set of weights scores each valid patch into a
            feature map, while data, task, and architecture shape what a trained
            vision model responds to.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-6">
          Chapter 6 contents →
        </Link>
      </section>
    </LessonFrame>
  );
}
