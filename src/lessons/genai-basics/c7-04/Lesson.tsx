import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { AdapterLab } from "./AdapterLab";
import adapterVisual from "./images/fine-tuning-adapters.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="04"
      chapter={{
        label: "Multimodal, Adaptation and Alignment",
        href: "/course/chapter-7",
      }}
      title="Fine-tuning and adapters"
      lead="Can a trained model learn from new examples? Do you change every internal number, or only a small add-on, and can that teach it new facts?"
    >
      <section id="new-examples">
        <h2 tabIndex={-1}>
          Fine-tuning changes a model’s numbers using new examples.
        </h2>
        <p>
          <strong>Fine-tuning</strong> means continuing to train an existing
          model, called the <strong>base model</strong> (the large model in the
          diagram), on a smaller set of new examples. A common format is a
          message paired with the reply you want.
        </p>
        <p>
          In each training step, the model reads the message and is scored on
          how well it predicts each word of the target reply, in turn. The
          result adjusts the trainable <strong>weights</strong>, the numbers
          that set how strongly each input counts.
        </p>
        <p>
          Across many examples, training nudges them so that target replies
          become more likely. These are the same kind of numbers as in the
          neurons from{" "}
          <Link className="text-link" href="/learn/genai-basics/c6-01">
            lesson 6.1
          </Link>
          .
        </p>
        <p>
          Backpropagation, the method that works out how to adjust them, is
          named in{" "}
          <Link className="text-link" href="/learn/genai-basics/c2-04">
            lesson 2.4
          </Link>
          .
        </p>
        <p>
          A model’s weights and <strong>biases</strong> (a learned offset added
          to each neuron’s total) are together called its{" "}
          <strong>parameters</strong>. A parameter that training is not allowed
          to change is <strong>frozen</strong>.
        </p>
        <p>
          An <strong>adapter</strong> is a small trainable add-on attached to a
          frozen base model. The next section compares two ways to train:{" "}
          <strong>full fine-tuning</strong>, where every weight and bias may
          change, and adapters.
        </p>
        <div className={styles.example}>
          <strong>Worked example: one training step</strong>
          <ol>
            <li>
              The example message is “Are you open on Sunday?” and the target
              reply is “Hi there! Yes, 10 a.m. to 4 p.m. Want directions?”
            </li>
            <li>
              The model reads the message and predicts the reply one word at a
              time, using the words before each position. Suppose that at the
              step for “10” it predicts “11” instead.
            </li>
            <li>
              Training scores each step by how much probability the model gave
              the target word, and adjusts the trainable weights a little so
              that target becomes more likely. Repeating this over many examples
              is fine-tuning.
            </li>
          </ol>
        </div>
        <div className={styles.example}>
          <strong>Running example: Spoke &amp; Gear</strong>
          <p>
            Spoke &amp; Gear is a fictional bike shop, invented for this lesson.
            Its helpdesk assistant is a model trained to follow requests.
          </p>
          <p>
            The shop wants every reply in its house style: a greeting, two or
            three short sentences, and one clear next step. The team writes
            example messages with replies in that style and fine-tunes the model
            on them.
          </p>
        </div>
        <p>
          Everyday comparison: a pianist who already plays well can learn a new
          style of music with a few weeks of practice. Their hands and ear stay
          the same; they adjust how they play.
        </p>
        <p>This is only a rough picture of training.</p>
        <figure className={styles.figure}>
          <Image
            src={adapterVisual}
            alt="Diagram titled Fine-tuning with an adapter with two separate flows. Train: new examples feed a small adapter block clipped onto a frozen large model, whose original weights stay fixed. Answer: a new question enters the same frozen model, which gives an adapted answer; the training examples are not on this path. The bottom panels show a clip-on lens analogy and three takeaways, including that fine-tuning does not reliably add facts."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            The diagram has two separate flows. The large model in the image is
            the base model in the text. Train: new examples train the adapter
            while the large model stays frozen. Answer: a new question goes into
            the model, and the adapted answer comes out. The next sections
            compare the two training options and count the weights.
          </figcaption>
        </figure>
      </section>

      <section id="full-or-adapter">
        <h2 tabIndex={-1}>
          Full fine-tuning or an adapter: what gets trained.
        </h2>
        <p>
          There are two common ways to run that training. They differ in which
          parameters are allowed to change.
        </p>
        <ul>
          <li>
            <strong>Full fine-tuning</strong> makes every weight and bias
            eligible for updates. The result is often saved as a complete new
            copy of the model.
          </li>
          <li>
            <strong>Parameter-efficient fine-tuning</strong> (often shortened to
            PEFT) is a family of methods. They keep most parameters frozen and
            train a small set instead.
          </li>
          <li>
            An <strong>adapter</strong> is one kind of PEFT. The base model’s
            weights stay as they were, and the small adapter is what gets
            trained and saved.
          </li>
        </ul>
        <p>
          Some real setups also train a few other parameters, such as
          normalization settings (small learned numbers that rescale and shift a
          layer’s outputs) or an output layer (the final layer that scores the
          possible outputs, such as next words or task labels).
        </p>
        <p>
          Everyday comparison: rewriting a whole textbook is like full
          fine-tuning, while adding a slip of notes next to the original is like
          an adapter. The notes are small, but they change what a reader sees.
        </p>
        <p>
          <strong>LoRA</strong> (Low-Rank Adaptation; a low-rank grid is one
          built from only a few independent rows or columns of numbers) is one
          common PEFT method. During training, the original weights stay frozen.
        </p>
        <p>
          For each weight matrix it adapts, LoRA trains two small grids of
          numbers, called matrices. Their product supplies a correction to
          selected weights.
        </p>
        <p>
          Two research papers give concrete figures. These are results from the
          authors’ own test setups, not a promise for every model or task:
        </p>
        <ul>
          <li>
            The LoRA paper reports up to about 10,000 times fewer trainable
            parameters than full fine-tuning, for GPT-3, an earlier large
            language model with 175 billion parameters.
          </li>
          <li>
            Houlsby and colleagues (2019) added adapters to BERT-Large, a large
            language model. Across the GLUE tasks (a set of
            language-understanding tests), the adapters trained about 3.6% as
            many parameters per task as full fine-tuning would, on average.
          </li>
          <li>
            The adapter size varied by task. On GLUE, their mean score was 80.0
            against 80.4 for full fine-tuning.
          </li>
        </ul>
        <p>
          In general, full fine-tuning can change more of the model. It usually
          needs more memory during training and more computing power, and often
          a full saved copy per task.
        </p>
        <p>
          Adapters store only a small part per task next to a shared base, which
          tends to make them cheaper to store and swap.
        </p>
        <p>
          They can change the model in fewer ways. That limit alone does not say
          which method performs better.
        </p>

        <div className={styles.example}>
          <strong>Worked example: count the trainable weights</strong>
          <p>
            Take a toy model with six blocks, each holding 1,000 weights. These
            are invented numbers, as in the lab.
          </p>
          <ol>
            <li>
              <strong>Full fine-tuning.</strong> All six blocks are trainable,
              so all 6,000 weights can change. Training saves a new copy of the
              whole model: 6,000 weights.
            </li>
            <li>
              <strong>Adapter.</strong> The 6,000 base weights stay frozen, and
              each block gets a 50-weight adapter. Only the adapters are
              trainable: 6 × 50 = 300 weights, saved as six 50-weight adapters
              next to the original model.
            </li>
            <li>
              <strong>Compare.</strong> With adapters, the trainable share is
              300 of 6,300 total weights, about 5%. Real models differ, and the
              share depends on the method and design.
            </li>
          </ol>
        </div>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Attach an adapter and see what trains.</h2>
        <p>The lab below uses invented toy numbers, not a real model.</p>
        <p>
          The stack has six blocks, and each block has 1,000 weights. In adapter
          mode, each block also gets an adapter of 50 weights.
        </p>
        <p>Try it in this order:</p>
        <ol>
          <li>
            Choose Full fine-tuning and press Train on new examples. Note which
            blocks say updated.
          </li>
          <li>
            Choose Adapter and press Train on new examples again. Note which
            blocks stay unchanged.
          </li>
          <li>
            Compare the trainable counts and what would be saved for each
            method.
          </li>
        </ol>
        <AdapterLab />
      </section>

      <section id="facts">
        <h2 tabIndex={-1}>
          Give the assistant changing facts when it answers.
        </h2>
        <p>
          A common belief is that training on documents makes a model know those
          facts, so it can give them back later.
        </p>
        <p>
          Fine-tuning can teach a model some facts, but in the study below,
          recall of newly taught facts was often unreliable. Treat this as a
          tendency, not a guarantee.
        </p>
        <p>
          Training changes weights so that replies follow the examples. It does
          not create a list of facts the model can look up.
        </p>
        <p>
          Depending on how a question is phrased, the model may give the fact, a
          blurred version of it, or a confident answer that is wrong. Facts also
          go stale when they change.
        </p>
        <p>
          Gekhman and colleagues (EMNLP 2024, a major
          natural-language-processing conference) tested fine-tuning on facts
          the model had failed to answer before training. They found those
          examples were learned more slowly than examples the model already
          answered correctly.
        </p>
        <p>
          As the model learned more of them, its accuracy on separate factual
          questions, answered without reference material, tended to fall.
        </p>
        <div className={styles.example}>
          <strong>Spoke &amp; Gear, again (an illustrative case)</strong>
          <p>
            Suppose the team fine-tunes on a page saying Sunday hours are 10
            a.m. to 4 p.m. Last week they changed to noon to 4 p.m.
          </p>
          <p>
            Asked “What time do you open on Sunday?”, the model might still say
            10 a.m. Asked “Can I visit at 11 a.m. on Sunday?”, it might answer
            as if the old hours still applied.
          </p>
          <p>
            Asked in a different way, it may give an answer that matches neither
            the old hours nor the new ones, such as a made-up closing time.
            These replies are illustrative, not measured results.
          </p>
        </div>
        <p>
          Everyday comparison: a practice test teaches you the answer style,
          such as how to lay out working and how long to write. It does not
          reliably teach every fact on a new page of the syllabus.
        </p>
        <p>Like the pianist, this is only a rough picture.</p>
        <p>Two better options for facts that change:</p>
        <ul>
          <li>
            Put the current hours directly in the prompt, which is the question
            plus any instructions or reference text sent with it. This suits a
            short, known set of hours that you can paste in.
          </li>
          <li>
            Use <strong>retrieval</strong>: an app looks up the relevant text
            from a document store, such as the shop’s maintained hours page, and
            adds it to the prompt before the model answers. Then a change of
            hours means updating that text, not retraining.
          </li>
        </ul>
      </section>

      <Check
        id="check"
        question="The shop wants two things: a fixed reply style, and Sunday hours that may change again. Which plan fits both goals best?"
        options={[
          "Fine-tune once on the Sunday hours; the model will then state them reliably in any phrasing.",
          "Full fine-tuning is the only way to change a reply style; an adapter can only change how fast replies arrive.",
          "Train an adapter on the house-style examples, and put the current Sunday hours in the prompt or a retrieved document.",
          "Because the model is frozen, nothing it writes can change after release.",
        ]}
        correct={2}
        explanation="Reply style is a pattern that training can teach, so an adapter trained on house-style examples fits that goal. Changed facts are better supplied as current text in the prompt or a retrieved document, because training does not reliably store facts, so a later change of hours means updating that text, not retraining."
        wrongFeedback={[
          "Training can shift how a model answers, but it does not reliably store a fact for later recall. A rephrased question may get a blurred or wrong answer, and a one-time fine-tune cannot keep up with later hours changes.",
          "An adapter is a small trained part that can shape reply style, so it is not limited to speed. The claim that full fine-tuning is the only way to change style is also wrong.",
          "",
          "Frozen means the base weights are not updated during training. It does not stop the prompt or retrieved text from changing what the model writes.",
        ]}
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            <strong>Adapt the behavior; check the facts.</strong>
          </p>
          <p>
            Fine-tuning adjusts weights using new examples. Full fine-tuning
            makes every weight eligible for updates.
          </p>
          <p>
            Parameter-efficient methods such as adapters train a small set of
            parameters and leave most base parameters frozen. Training is not a
            dependable way to add facts, so keep facts that change in the prompt
            or a retrieved document.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
