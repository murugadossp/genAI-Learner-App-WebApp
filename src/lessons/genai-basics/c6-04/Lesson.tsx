import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { BackpropLab } from "./BackpropLab";
import { DiagramFigure } from "./DiagramFigure";
import backwardReuseImage from "./images/backward-reuse.webp";
import chainSlopesImage from "./images/chain-slopes.webp";
import forwardPassImage from "./images/forward-pass.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="04"
      chapter={{
        label: "Neural Networks and Deep Learning",
        href: "/course/chapter-6",
      }}
      title="Backpropagation"
      lead="The forward pass turns an input into a prediction and a loss. The backward pass then works out, for each adjustable number, how the loss would change if that number moved. Gradient descent uses those results to pick each update."
    >
      <section id="idea">
        <h2 tabIndex={-1}>Trace the error backwards.</h2>
        <p>
          A <strong>weight</strong> is an adjustable number in the model. A{" "}
          <strong>target</strong> is the output we want for an example. A loss
          says how wrong a prediction is. Backpropagation computes each
          weight&rsquo;s gradient, the slope of the loss for that weight.
          Gradient descent then uses those gradients to choose the updates.
        </p>
        <p>Some terms, defined before we use them:</p>
        <ul>
          <li>
            The <strong>forward pass</strong> calculates a prediction from the
            inputs, one step at a time.
          </li>
          <li>
            The <strong>error</strong> is the prediction minus the target.
          </li>
          <li>
            The <strong>loss</strong> is one number that scores the error. Here
            it is the error squared.
          </li>
          <li>
            The <strong>backward pass</strong> starts at the loss and works back
            toward the weights.
          </li>
          <li>
            A <strong>gradient</strong> is how fast the loss changes as one
            weight increases, with the other weights and the example held fixed.
            Gradient descent uses the gradient to choose the update direction.
          </li>
          <li>
            The <strong>learning rate</strong> is a small number that sets how
            large each update is.
          </li>
          <li>
            A <strong>local slope</strong> is one step&rsquo;s rate of change:
            how much that step&rsquo;s output changes for a small change in its
            input.
          </li>
        </ul>
        <p>
          Think of a late delivery traced back through its handoffs, where each
          handoff passes on how much it affected the next. That is only a
          picture. The lesson&rsquo;s math is about slopes.
        </p>
      </section>

      <section id="forward">
        <h2 tabIndex={-1}>Predict first, then measure.</h2>
        <p>
          The toy model has one input, <var>x</var> = 2, and two weights. Its
          first layer multiplies the input by <var>w1</var>, giving <var>h</var>
          . Its second layer multiplies <var>h</var> by <var>w2</var>, giving
          the prediction <var>y</var>.
        </p>
        <p>
          The target is <var>t</var> = 5. Start with <var>w1</var> = 1 and{" "}
          <var>w2</var> = 1. The forward pass gives these values:
        </p>
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th scope="col">Value</th>
                <th scope="col">How it is calculated</th>
                <th scope="col">At the start</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">x</th>
                <td>input, fixed</td>
                <td>2</td>
              </tr>
              <tr>
                <th scope="row">h</th>
                <td>w1 × x = 1 × 2</td>
                <td>2</td>
              </tr>
              <tr>
                <th scope="row">y</th>
                <td>prediction: w2 × h = 1 × 2</td>
                <td>2</td>
              </tr>
              <tr>
                <th scope="row">e</th>
                <td>error: y − t = 2 − 5</td>
                <td>−3</td>
              </tr>
              <tr>
                <th scope="row">L</th>
                <td>loss: e² = (−3)²</td>
                <td>9</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The forward pass runs first because every gradient depends on these
          values. The loss starts at 9. This lesson uses the full e² as the
          loss. Lesson 6.3 used ½e²; for this same toy at the same settings,
          using ½e² would give half these slopes.
        </p>
        <DiagramFigure
          src={forwardPassImage}
          label="Forward pass"
          alt="Forward pass. Predict first, then measure the error. Five value nodes connect left to right: x = 2, arrow multiply by w1 (1), to h = 2, arrow multiply by w2 (1), to y = 2, arrow subtract t (5), to e = −3, arrow square e, to L = 9. Analogy: Delivery handoffs: each station passes its result to the next. Key takeaways: Run forward pass first. Loss scores the error."
          caption={
            <>
              Starting at <var>w1</var> = 1, <var>w2</var> = 1, and target{" "}
              <var>t</var> = 5, the forward pass computes <var>h</var>,{" "}
              <var>y</var>, error <var>e</var>, and squared loss <var>L</var> =
              9 before any gradient step. Arrows show calculation order.
            </>
          }
        />
      </section>

      <section id="chain">
        <h2 tabIndex={-1}>Multiply the local slopes.</h2>
        <p>
          In this toy model, each weight has one path to the loss. Start at the
          loss and walk back along the path to <var>w1</var>: the loss depends
          on <var>y</var>, <var>y</var> depends on <var>h</var>, and{" "}
          <var>h</var> depends on <var>w1</var>.
        </p>
        <p>
          Each link has a local slope written as <var>d(output)/d(input)</var>,
          meaning how fast that step&rsquo;s output changes as its input
          increases. At the start, the three local slopes are:
        </p>
        <ul>
          <li>
            Loss to <var>y</var>: <var>dL/dy</var> = 2<var>e</var> = −6 (how
            fast the loss <var>L</var> changes as <var>y</var> changes).
          </li>
          <li>
            <var>y</var> to <var>h</var>: <var>dy/dh</var> = <var>w2</var> = 1
            (how fast the prediction <var>y</var> changes as <var>h</var>{" "}
            changes).
          </li>
          <li>
            <var>h</var> to <var>w1</var>: <var>dh/dw1</var> = <var>x</var> = 2
            (how fast <var>h</var> changes as <var>w1</var> changes).
          </li>
        </ul>
        <div className={styles.updateRule}>
          <strong>The gradient dL/dw1 = −6 × 1 × 2 = −12</strong>
          <span>
            Multiply the local slopes along the path. Walk the path in reverse
            from the loss, and the product gives <var>dL/dw1</var>, the slope of
            the loss as <var>w1</var> changes.
          </span>
        </div>
        <DiagramFigure
          src={chainSlopesImage}
          label="Chain of slopes"
          alt="Chain of slopes. Walk backward from L and multiply. Four nodes trace backward from L = 9, with slope dL/dy = −6, to y = 2, with slope dy/dh = 1, to h = 2, with slope dh/dw1 = 2, to w1 = 1. Result card: dL/dw1 = −6 × 1 × 2 = −12. Analogy: Coupled gear ratios multiply along the chain. Key takeaways: Trace backward from loss. Multiply each local slope."
          caption={
            <>
              Walking backward from loss <var>L</var> = 9 to weight{" "}
              <var>w1</var> = 1 at the starting values multiplies the three
              local slopes (<var>dL/dy</var> = −6, <var>dy/dh</var> = 1, and{" "}
              <var>dh/dw1</var> = 2) to give <var>dL/dw1</var> = −12.
            </>
          }
        />
        <p>
          A gear picture helps with the multiplying. If one gear turns a second
          gear twice, and that gear turns a third gear three times, the first
          gear turns the third six times. Each gear&rsquo;s ratio multiplies the
          total. This is an analogy for the multiplication, not a physical
          model.
        </p>
        <p className="micro">
          A note for later: if a weight could reach the loss by several routes,
          you would add the products for those routes. This toy has only one
          route, so there is nothing to add.
        </p>
      </section>

      <section id="backward">
        <h2 tabIndex={-1}>Reuse the shared steps.</h2>
        <p>
          The backward pass starts at the loss. It first computes{" "}
          <var>dL/dy</var> = 2(<var>y</var> − <var>t</var>) = −6 once. Both
          branches use <var>dL/dy</var>. The <var>w1</var> branch also computes{" "}
          <var>dL/dh</var>, the slope of the loss as <var>h</var> changes, on
          the way.
        </p>
        <ul>
          <li>
            For <var>w2</var>, multiply by <var>h</var> (2): <var>dL/dw2</var> =
            −6 × 2 = −12.
          </li>
          <li>
            For <var>h</var>, multiply by <var>w2</var> (1): <var>dL/dh</var> =
            −6 × 1 = −6. Then, for <var>w1</var>, multiply <var>dL/dh</var> by{" "}
            <var>x</var> (2): <var>dL/dw1</var> = −6 × 2 = −12.
          </li>
        </ul>
        <p>
          <var>dL/dy</var> feeds both branches; <var>dL/dh</var> feeds only the{" "}
          <var>w1</var> calculation. Each value is computed once, so one
          backward pass gives every gradient.
        </p>
        <DiagramFigure
          src={backwardReuseImage}
          label="Backward reuse"
          alt="Backward reuse. Compute shared gradients once, then branch. y − t = −3 connects via multiply by 2 to one shared node dL/dy = −6. From dL/dy = −6, an upper branch multiplies by h (2) to give dL/dw2 = −12, and a lower branch multiplies by w2 (1) to give dL/dh = −6, then multiplies by x (2) to give dL/dw1 = −12. Analogy: A single river trunk feeds two channels. Key takeaways: Compute dL/dy once. Backprop computes gradients. The update rule uses them to change weights."
          caption={
            <>
              Starting from the error <var>y</var> − <var>t</var> = −3 (which
              determines the sign, unlike <var>L</var> = 9 alone), the first
              backward step multiplies by 2 to compute <var>dL/dy</var> = −6
              once. Both branches reuse <var>dL/dy</var> = −6. Arrows show
              calculation order, not what causes what, at starting weights
              before any update.
            </>
          }
        />
        <p>
          Backprop computes these gradients. It does not change any weight. The
          next step, covered below, uses them to update.
        </p>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Compute, then apply one update.</h2>
        <p>Try the lab in this order. Each step builds on the one before it.</p>
        <ol className={styles.trySteps}>
          <li>
            Leave the starting values (w1 = 1, w2 = 1, t = 5). Read the four
            gradients and compare them with the numbers above: −6, −12, −6, and
            −12.
          </li>
          <li>
            Press <strong>Apply one update</strong>. Both weights move to 1.12,
            and the loss falls from 9 to about 6.21. The rule is new weight =
            old weight − 0.01 × gradient.
          </li>
          <li>
            Press <strong>Reset</strong>, then do the two-weight step in order:
            <ol type="a" className={styles.subSteps}>
              <li>Set w1 = 1, w2 = 2, and t = 5. The gradients are hidden.</li>
              <li>Write down which weight you expect to move more.</li>
              <li>
                Press <strong>Show gradients</strong>.
              </li>
              <li>Compare your prediction with the displayed gradients.</li>
              <li>
                Press <strong>Apply one update</strong> and read the new
                weights.
              </li>
            </ol>
          </li>
          <li>
            Reset, then change the target. Press Show gradients to see how the
            error, the loss, and the gradients respond.
          </li>
        </ol>
        <BackpropLab />
      </section>

      <section id="limits">
        <h2 tabIndex={-1}>What this toy leaves out.</h2>
        <p>
          This example is deliberately small. It has one input, one example, two
          weights, and no activation functions. Activation functions are covered
          in lesson 6.2. The loss here is e², so the numbers differ from lesson
          6.3, but the chain method is the same.
        </p>
        <p>
          Real networks have many layers and many weights. Training often groups
          examples into batches, and a batch can be a single example; lesson 6.5
          covers that. Many training tools compute these products automatically,
          so you rarely write them out by hand.
        </p>
        <p>
          Gradients can sometimes shrink or grow as they pass back through many
          layers. This toy has too few layers to show that, so treat it as a
          possibility to study later, not something this lesson demonstrates.
        </p>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <div>
              <dt>Does backpropagation change the weights?</dt>
              <dd>
                No. It computes gradients. The update rule uses them to change
                the weights.
              </dd>
            </div>
            <div>
              <dt>At the starting values, is dL/dw1 the same as dL/dy?</dt>
              <dd>
                No. They measure sensitivity to different values, and at the
                starting weights dL/dy is −6 while dL/dw1 is −12. The gradient
                for w1 follows the path back from the loss through y and h, and
                at the last step multiplies by x = 2, the fixed input.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <Check
        id="check"
        title="Check the backward pass."
        question="At the starting weights (w1 = 1, w2 = 1, x = 2, t = 5), before any update, what does the backward pass compute for w1?"
        options={[
          "Backprop changes w1 to 1.12 in this same pass.",
          "The backward pass starts at the input x and moves forward along the prediction path.",
          "The gradient for w1 is −6, the same as dL/dy.",
          "The gradient for w1 is −12.",
        ]}
        correct={3}
        wrongFeedback={[
          "Backprop computes gradients; it does not change weights. The update rule uses a gradient to produce a new weight, and 1.12 is the result of one update.",
          "The backward pass starts at the loss and moves back toward the inputs. It does not start at x.",
          "dL/dy is −6, but it is not the gradient for w1. First multiply dL/dy by w2 to get dL/dh = −6. Then multiply by x = 2 to get dL/dw1 = −12.",
          "",
        ]}
        explanation="The loss depends on w1 through y and h. Multiplying the local slopes gives −6 × 1 × 2 = −12, so the gradient for w1 is −12."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Compute, then apply.</h2>
          <p>
            Backpropagation computes gradients by passing the loss&rsquo;s
            sensitivity back through the chain of local slopes. Gradient descent
            then applies the update: new weight = old weight − learning rate ×
            gradient.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-6">
          Chapter 6 contents →
        </Link>
      </section>
    </LessonFrame>
  );
}
