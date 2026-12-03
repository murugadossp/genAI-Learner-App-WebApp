import Image from "next/image";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { SequenceLab } from "./SequenceLab";
import bottleneckBridgeImage from "./images/bottleneck-bridge.webp";
import orderMattersImage from "./images/order-matters.webp";
import recurrentStepImage from "./images/recurrent-step.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="08"
      chapter={{
        label: "Neural Networks and Deep Learning",
        href: "/course/chapter-6",
      }}
      title="Language, speech and sequence models"
      lead="Word and sound order changes what a sequence means. Follow how recurrent models read one step at a time, and why carry-forward bottlenecks made them a historical bridge before Transformers."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Order turns the same words into opposite stories.</h2>
        <p>
          Compare two short sentences:{" "}
          <strong>&ldquo;The dog chased the cat&rdquo;</strong> and{" "}
          <strong>&ldquo;The cat chased the dog&rdquo;</strong>. They contain
          the exact same five words, yet swapping two positions flips who is
          chasing whom.
        </p>
        <p>
          This lesson introduces five core ideas in reading order: a{" "}
          <strong>sequence</strong>, a <strong>bag of words</strong>, an{" "}
          <strong>audio frame</strong>, a <strong>hidden state</strong>, and a{" "}
          <strong>recurrent neural network (RNN)</strong>. You will also see why{" "}
          <strong>Long Short-Term Memory (LSTM)</strong> gates helped extend
          earlier models, and why <strong>Transformers</strong> (covered in
          Lesson 6.9) became the standard backbone for today&apos;s mainstream{" "}
          <strong>large language models (LLMs)</strong>—AI systems trained on
          large collections of text to generate and work with language.
        </p>
      </section>

      <section id="order-matters">
        <h2 tabIndex={-1}>
          Word and sound order changes what a sequence means.
        </h2>
        <p>
          A <strong>sequence</strong> is an ordered list of steps, such as words
          in a sentence or short slices of sound over time. An orderless{" "}
          <strong>bag of words</strong> only counts how often each word appears,
          throwing away position.
        </p>
        <p>
          Because &ldquo;The dog chased the cat&rdquo; and &ldquo;The cat chased
          the dog&rdquo; share the same word counts, a bag of words gives both
          sentences the exact same summary.
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Sentence</th>
                <th scope="col">Bag of words (counts only)</th>
                <th scope="col">Ordered meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>The dog chased the cat</td>
                <td>the: 2, dog: 1, cat: 1, chased: 1</td>
                <td>Dog is the chaser</td>
              </tr>
              <tr>
                <td>The cat chased the dog</td>
                <td>the: 2, dog: 1, cat: 1, chased: 1</td>
                <td>Cat is the chaser</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          Order matters just as much in spoken language. When a speech system
          reads audio, it slices the recording into short overlapping windows
          called <strong>audio frames</strong> (for example, the Kaldi speech
          toolkit defaults to 25-millisecond windows starting 10 milliseconds
          apart).
        </p>
        <p>
          Overlapping frames can capture parts of neighboring sounds, and a
          single speech sound can span several frames. Even at the level of
          speech sounds (using letters here as shorthand for sounds), reversing{" "}
          <strong>&ldquo;p → a → t&rdquo;</strong> (forming <em>pat</em>) to{" "}
          <strong>&ldquo;t → a → p&rdquo;</strong> (forming <em>tap</em>)
          creates a different spoken word.
        </p>

        <div className={styles.exampleBox}>
          <p>
            <strong>Everyday example outside our dog/cat sentence:</strong>{" "}
            &ldquo;Not bad, good&rdquo; and &ldquo;Bad, not good&rdquo; use the
            same three words (<code>not: 1, bad: 1, good: 1</code>), yet
            changing which word &ldquo;not&rdquo; sits before flips the verdict.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={orderMattersImage}
            alt="Order changes meaning: Same counts, different story. Two center sentence cards, The dog chased the cat and The cat chased the dog, branch left via dashed arrows labelled Count only into one Bag of words card showing the: 2, dog: 1, cat: 1, chased: 1, and branch right via solid arrows labelled Read in order to Dog chases cat and Cat chases dog. Analogy: Like musical notes: a new order makes a new tune. Key takeaways: Swapping dog and cat flips meaning; Counts alone lose word order; Spoken sounds also depend on order."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Reading in order separates the two stories, while an orderless bag
            of words collapses both sentences to identical counts.
          </figcaption>
        </figure>
      </section>

      <section id="recurrent-bridge">
        <h2 tabIndex={-1}>
          Recurrent models read one step at a time and carry a hidden state.
        </h2>
        <p>
          To respect order, a <strong>recurrent neural network (RNN)</strong>{" "}
          processes one sequence step at a time using the same learned neural
          layer (building on the layers and activations from Lesson 6.2). At
          every step, that layer reads two numeric inputs: numbers for the
          current word and a carry-forward list of numbers called the{" "}
          <strong>hidden state</strong>.
        </p>
        <p>
          In this example, the model begins with a list filled with zeros (the{" "}
          <strong>start state</strong>), and each step outputs an updated hidden
          state that summarizes what the model has seen so far.
        </p>

        <div className={styles.exampleBox}>
          <p>
            <strong>
              Worked trace on &ldquo;The dog chased the cat&rdquo;:
            </strong>
          </p>
          <ul>
            <li>
              <strong>Update 1 (&ldquo;The&rdquo;):</strong> Combines
              &ldquo;The&rdquo; with the all-zero start state to write{" "}
              <code>State 1</code>.
            </li>
            <li>
              <strong>Update 2 (&ldquo;dog&rdquo;):</strong> Combines
              &ldquo;dog&rdquo; with <code>State 1</code> to write{" "}
              <code>State 2</code>.
            </li>
            <li>
              <strong>Update 3 (&ldquo;chased&rdquo;):</strong> Combines
              &ldquo;chased&rdquo; with <code>State 2</code> to write{" "}
              <code>State 3</code> (our note &ldquo;dog chases&rdquo; describes
              what those numbers capture).
            </li>
          </ul>
        </div>

        <p>
          Everyday analogy: imagine reading a mystery novel one page at a time
          while updating brief notes on a single small index card. You can never
          jump ahead to page 50 without first updating your card through pages 1
          to 49.
        </p>
        <p>
          Later recurrent designs such as{" "}
          <strong>Long Short-Term Memory (LSTM)</strong> networks add learned
          gates—acting like selective valves—to help decide what to keep or drop
          in the carry-forward state across longer sequences, though they still
          process one step after another.
        </p>

        <figure className={styles.figure}>
          <Image
            src={recurrentStepImage}
            alt="Step-by-step carry-forward: Each step updates the hidden state. Start state and 1: The enter RNN layer to output State 1; State 1 and 2: dog enter RNN layer to output State 2; State 2 and 3: chased enter RNN layer to output State 3 with an annotation tag Note: dog chases. Analogy: Like updating one small index card as you read. Key takeaways: One word enters at each step; Hidden state carries numbers forward; Order is built into the chain."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            The same learned RNN layer runs at every step, taking the current
            word and the previous hidden state to produce the next state.
          </figcaption>
        </figure>
      </section>

      <section id="bottlenecks">
        <h2 tabIndex={-1}>Carry-forward summaries strain long sequences.</h2>
        <p>
          Compare our 5-word sentence (
          <strong>&ldquo;The dog chased the cat&rdquo;</strong>, where
          &ldquo;chased&rdquo; arrives at step 3) against a longer 12-word
          sentence:{" "}
          <strong>
            &ldquo;The dog near the old brick bakery on Elm chased the
            cat&rdquo;
          </strong>{" "}
          (where seven filler words sit between &ldquo;dog&rdquo; at step 2 and
          &ldquo;chased&rdquo; at step 10).
        </p>
        <p>Two practical bottlenecks appear as sequences grow longer:</p>
        <ul>
          <li>
            <strong>Distant clues can become harder to keep:</strong> Classic
            RNNs can struggle to learn and preserve early details across many
            updates inside a fixed-size hidden state—much like a message in the
            game of telephone. Gated variants like LSTMs help preserve clues
            longer, yet a fixed-size summary still has limited capacity.
          </li>
          <li>
            <strong>Sequential waiting within a sequence:</strong> Update 10
            cannot finish before update 9 passes its hidden state. Different
            sequences can still run in parallel as a batch, but one long
            sequence forces step-by-step waiting.
          </li>
        </ul>
        <p>
          Because of these limits, RNNs and LSTMs served as a vital{" "}
          <strong>historical bridge</strong>, not the end of the story.{" "}
          <strong>Transformers</strong>—a sequence architecture covered next in
          Lesson 6.9 that connects positions across a sequence without squeezing
          everything through one step-by-step hidden state—replaced RNNs as the
          standard backbone for today&apos;s mainstream{" "}
          <strong>large language models (LLMs)</strong>. During training,
          Transformers can process known positions in a sequence in parallel,
          though generating new text still typically proceeds one piece at a
          time.
        </p>
        <p>
          Sequential state has not vanished everywhere: some low-latency
          streaming speech systems and newer state-space architectures still
          maintain compact carry-forward state for efficiency.
        </p>
        <p>
          In the interactive lab below, <strong>toy clue strength</strong>{" "}
          tracks how much of the &ldquo;dog&rdquo; clue survives under an
          invented rule: it starts at 100% on &ldquo;dog&rdquo; (step 2) and
          keeps 75% at each later update, so seven filler updates leave 13% at
          &ldquo;Elm&rdquo; and the eighth update on &ldquo;chased&rdquo; (step
          10) leaves 10%. Meanwhile, <strong>sequential updates run</strong>{" "}
          counts how many step-by-step updates have executed so far in that
          sentence.
        </p>

        <figure className={styles.figure}>
          <Image
            src={bottleneckBridgeImage}
            alt="Long-sequence bottleneck: Step-by-step state strains long chains. Step 2: dog with Toy clue: 100% points via Wait to 7 filler steps labelled Hidden state carried, which points via a thinner Wait arrow to Step 10: chased with Toy clue: 10%. Two chips underneath read Toy fading: early clue shrinks and Sequential wait: 1 step at a time. Analogy: Like telephone: messages blur down a long line. Key takeaways: Toy fading shows how clues can blur; Each step waits on the step before; Transformers lead mainstream LLMs."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Starting from 100% at &ldquo;dog&rdquo; (step 2) and keeping 75% at
            each later update, seven filler updates bring the toy clue to 13% at
            &ldquo;Elm&rdquo; and the update on &ldquo;chased&rdquo; (step 10)
            brings it to 10%, while each update waits on the one before it.
          </figcaption>
        </figure>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>
          Explore word order and how early clues carry forward.
        </h2>
        <p>Try the sequence lab in this order:</p>
        <ol className={styles.tryList}>
          <li>
            On the <strong>Word &amp; sound order</strong> tab, switch between{" "}
            <em>The dog chased the cat</em> and <em>The cat chased the dog</em>{" "}
            and watch the bag-of-words counts stay identical while the ordered
            meaning flips.
          </li>
          <li>
            Click <strong>Shuffle words</strong> or use the arrow buttons to
            rearrange the words, then toggle <strong>Sound order</strong>{" "}
            between <em>pat</em> and <em>tap</em>.
          </li>
          <li>
            Switch to <strong>Carry-forward stepper</strong>, keep{" "}
            <em>Short (5 words)</em>, click <strong>Step forward</strong> three
            times to stop at &ldquo;chased&rdquo; (update 3) and note the 75%
            toy clue strength, then click <strong>Run to end</strong> to see all
            5 sequential updates.
          </li>
          <li>
            Switch to <em>Long with filler (12 words)</em>, click{" "}
            <strong>Step forward</strong> ten times to stop at
            &ldquo;chased&rdquo; (update 10) and compare the 10% toy clue
            strength, then click <strong>Run to end</strong> to compare all 12
            sequential updates.
          </li>
        </ol>
        <SequenceLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions on sequences and RNNs.</h2>
        <ul className={styles.qaList}>
          <li className={styles.qaItem}>
            <h3>Do recurrent models work only on written sentences?</h3>
            <p>
              No—RNNs and LSTMs were widely used for both written text and
              spoken audio frames, because both unfold as ordered sequences over
              time.
            </p>
          </li>
          <li className={styles.qaItem}>
            <h3>
              Why doesn&apos;t counting word frequencies capture full sentence
              meaning?
            </h3>
            <p>
              A bag-of-words count can carry clues about a sentence&apos;s
              topic, yet dropping word order loses who did what—so &ldquo;The
              dog chased the cat&rdquo; and &ldquo;The cat chased the dog&rdquo;
              produce identical counts.
            </p>
          </li>
          <li className={styles.qaItem}>
            <h3>Do RNNs power today&apos;s mainstream LLMs?</h3>
            <p>
              No—recurrent models were an important historical bridge, while
              Transformers became the standard backbone for today&apos;s
              mainstream LLMs (though compact carry-forward state still appears
              in niches like streaming speech and state-space models).
            </p>
          </li>
        </ul>
      </section>

      <Check
        id="check"
        question="A classic recurrent neural network (RNN) reads one word at a time and passes a fixed-size hidden state from each step to the next, whereas Transformers can process known positions of a training sequence in parallel. Which limitation of classic RNNs helped make Transformers the standard backbone for today's mainstream large language models (LLMs)?"
        options={[
          "Classic RNNs ignore word order, so they produce the same result for 'The dog chased the cat' and 'The cat chased the dog'.",
          "Classic RNNs can only process speech recordings and cannot take written words as input.",
          "In a classic RNN, each step waits for the previous step in the same sequence, and passing long context through a fixed-size hidden state can make early clues harder to keep.",
          "Gated RNNs such as Long Short-Term Memory (LSTM) networks update every word in a sentence simultaneously, which makes them unstable on short phrases.",
        ]}
        correct={2}
        explanation="Because each step in a classic RNN waits on the step before it and carries a fixed-size hidden state forward, long sequences face step-by-step waiting and can struggle to keep distant clues. During training, Transformers can process known positions in parallel without that single recurrent chain (though generating new text still typically proceeds one piece at a time)."
        wrongFeedback={[
          "Word order is actually built into an RNN because it updates its hidden state step by step—it is an orderless bag-of-words count that drops word order.",
          "RNNs were widely used for both written text and spoken audio frames; their main limit is how they carry context one step at a time.",
          "In a classic RNN, each step waits for the previous step in the same sequence, and passing context through a fixed-size hidden state can make distant clues harder to keep.",
          "Even gated RNNs such as LSTMs still step through a sequence one update after another; gates help preserve clues across steps rather than updating every word simultaneously.",
        ]}
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">Key takeaway</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            Language and speech depend on order—swapping words or sounds can
            change meaning even when the ingredients match. Recurrent models
            bridged the gap from orderless counts by carrying a hidden state
            step by step, and their long-sequence bottlenecks set the stage for
            Transformers in Lesson 6.9.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
