import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { KnowledgeSortLab } from "./KnowledgeSortLab";
import styles from "./lesson.module.css";
import privateAndRecentImg from "./images/private-and-recent.webp";
import exactAndGroundedImg from "./images/exact-and-grounded.webp";
import decisionRuleImg from "./images/decision-rule.webp";

export default function WhyModelsNeedExternalKnowledgeLesson() {
  return (
    <LessonFrame
      number="01"
      title="Why models need external knowledge"
      lead="A language model remembers broad patterns from training, not your private files or today's changes. Learn when to rely on model knowledge and when to look up outside evidence first."
      chapter={{
        label: "Retrieval and RAG Fundamentals",
        href: "/course/chapter-8",
      }}
    >
      <section id="roadmap">
        <span className="eyebrow">01 / The core idea</span>
        <h2>
          A model&apos;s memory is fixed, so some answers need fresh evidence.
        </h2>
        <p>
          When you chat with an AI assistant, its underlying model relies on
          patterns learned earlier during <strong>pretraining</strong>. Those
          patterns are stored in fixed numbers called{" "}
          <strong>learned parameters</strong> (or <strong>weights</strong>),
          which do not update while you chat.
        </p>
        <p>
          Because pretraining stops at a past <strong>knowledge cutoff</strong>{" "}
          and does not include your private records, many real questions require{" "}
          <strong>external knowledge</strong> fetched before the model answers.
        </p>

        <div className={styles.termGrid}>
          <div className={styles.termCard}>
            <strong>Pretraining &amp; learned parameters</strong>
            <p>
              Patterns a model learned from large datasets before deployment.
              Its parameters stay fixed during ordinary chat.
            </p>
          </div>
          <div className={styles.termCard}>
            <strong>Knowledge cutoff</strong>
            <p>
              The date describing how recent a model&apos;s training data is. It
              does not mean every earlier fact was included or that all training
              material was public.
            </p>
          </div>
          <div className={styles.termCard}>
            <strong>Prompt &amp; context window</strong>
            <p>
              Your <strong>prompt</strong> is the request you send. The{" "}
              <strong>context window</strong> is the limited amount of text a
              model can read for one request — including your prompt and any
              supplied source text.
            </p>
          </div>
          <div className={styles.termCard}>
            <strong>External knowledge, retrieval &amp; grounding</strong>
            <p>
              Information stored outside the model&apos;s parameters.{" "}
              <strong>Retrieval</strong> fetches relevant passages into the
              context window; <strong>grounding</strong> means the answer
              follows that source evidence.
            </p>
          </div>
        </div>

        <div className="callout">
          <strong>One decision rule for this whole lesson:</strong>
          <ul className={styles.bulletList} style={{ marginBottom: 0 }}>
            <li>
              <strong>Model knowledge (answer directly):</strong> use this when
              the answer safely relies on general, stable patterns from
              pretraining — or on text already supplied inside the prompt.
            </li>
            <li>
              <strong>Retrieve first (fetch external evidence):</strong> use
              this when the answer depends on facts outside the prompt that are{" "}
              <strong>private</strong>, <strong>recent or changing</strong>, or{" "}
              <strong>exact-record-specific</strong>, or when you need{" "}
              <strong>verifiable source grounding</strong> not already supplied
              in the prompt.
            </li>
          </ul>
        </div>

        <p style={{ marginTop: 16 }}>
          To make this concrete, we will follow an illustrative outdoor gear
          shop called <strong>Cedar Trail Goods</strong>. Its support assistant
          runs on a pretrained model with fixed parameters and, unless the app
          retrieves files first, has no access to internal orders, live prices,
          or private policies.
        </p>
      </section>

      <section id="private-and-recent">
        <span className="eyebrow">02 / Missing from pretraining</span>
        <h2>Fixed memory misses private records and live changes.</h2>
        <p>
          Picture an experienced librarian working in a closed room full of
          books printed up to last year. They can explain general grammar or
          history well, but from memory alone they cannot read your private
          inbox or check today&apos;s notice board.
        </p>
        <p>
          In the same way, Cedar Trail Goods&apos; model answering from its
          learned parameters alone reflects training data up to its knowledge
          cutoff (and even earlier coverage is incomplete). Two major groups of
          facts are missing unless the current request supplies them:
        </p>

        <ul className={styles.bulletList}>
          <li>
            <strong>Private knowledge:</strong> internal company policies,
            customer order records, support tickets, and personal documents that
            are not part of public pretraining data.
          </li>
          <li>
            <strong>Recent or changing knowledge:</strong> live inventory,
            today&apos;s prices, newly updated rules, or schedules that changed
            after the model&apos;s knowledge cutoff.
          </li>
        </ul>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Worked example · Cedar Trail Goods (illustrative)
          </div>
          <p>
            <strong>Prompt A (private):</strong> &ldquo;Has Cedar Trail Goods
            issued the refund for Order #8421?&rdquo; — Order #8421 lives in the
            shop&apos;s private order database, so the app must{" "}
            <strong>retrieve first</strong>.
          </p>
          <p>
            <strong>Prompt B (recent / changing):</strong> &ldquo;Is the Ridge
            30L backpack in stock today, and what is today&apos;s sale
            price?&rdquo; — Stock and prices change daily after pretraining, so
            the app must <strong>retrieve first</strong>.
          </p>
        </div>

        <p>
          <strong>Everyday example:</strong> Asking an assistant for your
          current bank balance or this morning&apos;s train departure platform
          runs into the same boundary — both require external lookup rather than
          model memory.
        </p>

        <figure className={styles.figure}>
          <Image
            src={privateAndRecentImg}
            alt="Private and live facts: Fixed model parameters cannot see them. Prompt (Order #8421 status?, Today's price?) points to Model memory (Public data before cutoff, Missing private & live facts) and to External sources (Private orders, Live inventory) flowing to Fetched into context. Analogy: Like a librarian in a closed room who cannot see your inbox or today's board. Key takeaways: Private records are missing from pretraining; Live facts change after the cutoff."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Answering from fixed parameters alone misses private databases and
            live updates (the simplified label &ldquo;Public data before
            cutoff&rdquo; illustrates Cedar Trail Goods&apos; model). External
            sources supply missing facts into the context window without
            changing model weights.
          </figcaption>
        </figure>
      </section>

      <section id="exact-and-grounded">
        <span className="eyebrow">03 / Precision and source evidence</span>
        <h2>Plausible guesses fail on exact records and source checks.</h2>
        <p>
          Imagine reciting a rental contract clause from memory instead of
          opening the printed page. Your wording might sound smooth and
          confident, yet a single wrong number or exception can cause real harm.
        </p>
        <p>
          As you saw in earlier lessons on why models make things up, a language
          model predicts likely next word pieces (tokens) rather than checking
          facts in a database. That creates two more reasons to retrieve
          external evidence first:
        </p>

        <ul className={styles.bulletList}>
          <li>
            <strong>Exact, high-precision records:</strong> specific product
            codes, contract clauses, fee tables, or citations where a
            plausible-sounding guess causes harm.
          </li>
          <li>
            <strong>Verifiable source grounding:</strong> retrieving the source
            passage into the context window and having the answer follow and
            cite that text so a person can verify where each claim came from.
          </li>
        </ul>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Worked example · Cedar Trail Goods (illustrative)
          </div>
          <p>
            <strong>Prompt:</strong> &ldquo;Quote the exact return window and
            restocking fee from Section 4.2 of our 2026 Return Policy.&rdquo;
          </p>
          <p>
            <strong>Without retrieval:</strong> the model may produce a fluent
            guess such as &ldquo;14 days with a 15% restocking fee.&rdquo;
          </p>
          <p>
            <strong>With retrieval &amp; grounding:</strong> the app fetches
            Section 4.2: &ldquo;Defective gear may be returned within 30 days
            with a $0 restocking fee; non-defective returns carry a 10%
            fee.&rdquo; Grounded in that passage, the assistant quotes it
            verbatim: &ldquo;Per Section 4.2 of the 2026 Return Policy:
            &lsquo;Defective gear may be returned within 30 days with a $0
            restocking fee; non-defective returns carry a 10% fee.&rsquo;&rdquo;
          </p>
        </div>

        <p>
          <strong>Everyday example:</strong> Looking up an exact medication
          dosage on an official label or a specific airline baggage fee needs
          the real document in front of the model, not a confident paraphrase
          from memory.
        </p>

        <figure className={styles.figure}>
          <Image
            src={exactAndGroundedImg}
            alt="Guessing vs grounding: Exact records need verifiable source text. Policy question (Return window in Section 4.2?) branches to Memory alone then Fluent guess (unverified), or to Snippet in context then Grounded answer + source. Analogy: Like quoting a contract from memory instead of reading the printed clause. Key takeaways: Fluent wording is not proof of accuracy; Retrieved text gives an auditable source."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            Retrieval supplies the policy passage (&ldquo;snippet&rdquo;) in the
            context window; grounding means the answer follows that source text
            rather than guessing from memory.
          </figcaption>
        </figure>
      </section>

      <section id="decision-rule">
        <span className="eyebrow">04 / Applying the rule</span>
        <h2>Use one rule to decide: model knowledge or retrieve first.</h2>
        <p>
          Before sending a request straight to a model, check one question: does
          the answer depend on facts outside the prompt that are private, recent
          or changing, or exact-record-specific — or does it need a verifiable
          source not already in the prompt?
        </p>

        <div className={styles.compareGrid}>
          <div className={styles.compareCard}>
            <h3>Model knowledge (no lookup)</h3>
            <ul>
              <li>General writing, drafting, and tone adjustments.</li>
              <li>Broad, stable public concepts learned during pretraining.</li>
              <li>
                Text already supplied inside the prompt (such as a short note to
                summarize).
              </li>
            </ul>
          </div>
          <div className={styles.compareCard}>
            <h3>Retrieve first (fetch evidence)</h3>
            <ul>
              <li>Private internal docs, accounts, orders, or tickets.</li>
              <li>Recent or changing prices, stock, schedules, or news.</li>
              <li>
                Exact clauses, product codes, or claims requiring a verifiable
                source.
              </li>
            </ul>
          </div>
        </div>

        <p>Two practical limits matter on both sides of this rule:</p>
        <ul className={styles.bulletList}>
          <li>
            <strong>
              General facts still merit checks when stakes are high:
            </strong>{" "}
            even stable topics can be misstated if a mistake is costly.
          </li>
          <li>
            <strong>Retrieval helps, but does not eliminate errors:</strong> if
            search fetches an outdated passage or the model misreads the
            retrieved text, mistakes can still happen.
          </li>
        </ul>

        <p>
          This lesson focuses on <em>when</em> and <em>why</em> to fetch
          external evidence. In Lesson 8.2, you will trace <em>how</em> a
          retrieval-augmented generation (RAG) pipeline fetches that text and
          builds the context step by step.
        </p>

        <figure className={styles.figure}>
          <Image
            src={decisionRuleImg}
            alt="Model knowledge or retrieve first? One check before answering. User prompt points to Missing private, live, exact, or verifiable source? Branch No leads to Model knowledge (General patterns or pasted text). Branch Yes leads to Retrieve first (Fetch source into context). Analogy: Like answering a general question from experience vs checking the file first. Key takeaways: Use model knowledge for general patterns or pasted text; Retrieve first when private, live, exact, or cited facts are missing."
            sizes="(max-width: 768px) 100vw, 760px"
          />
          <figcaption className="micro">
            One decision check routes general patterns and already-supplied text
            to model knowledge, and routes missing private, live, or exact facts
            — or requests needing a verifiable source not yet in the prompt — to
            retrieval first.
          </figcaption>
        </figure>
      </section>

      <section id="practice">
        <span className="eyebrow">05 / Interactive sorting lab</span>
        <h2>Sort prompts: model knowledge or retrieve first.</h2>
        <p>
          Before sorting, walk through one quick example. Suppose a Cedar Trail
          Goods rep asks: &ldquo;Draft a polite 3-sentence reply thanking a
          customer for their product feedback.&rdquo;
        </p>
        <p>
          Like asking a skilled colleague to polish a thank-you note when they
          already have all the details, no private record, live price, or exact
          policy clause is missing — so <strong>Model knowledge</strong> fits.
        </p>

        <ol className={styles.tryList}>
          <li>
            Read Prompt 1 (Out-of-office email) and check whether any private,
            live, or exact fact is missing from the prompt.
          </li>
          <li>
            Compare Prompt 2 (Warranty Ticket #519) with Prompt 3 (Leap year
            explanation) and decide whether each one needs an external lookup.
          </li>
          <li>
            Look closely at Prompt 5 (Customer note summary): notice where the
            facts live before choosing.
          </li>
          <li>
            Try picking the other bucket on one card to inspect why it misses
            the rule, then use <strong>Reset sorting</strong> to clear your
            answers.
          </li>
        </ol>

        <KnowledgeSortLab />
      </section>

      <section id="quick-questions">
        <span className="eyebrow">06 / Common misconceptions</span>
        <h2>Quick questions.</h2>
        <div className={styles.qaList}>
          <div className={styles.qaItem}>
            <h3>
              Does a bigger model know my company&apos;s private documents?
            </h3>
            <p>
              No. More parameters increase a model&apos;s capacity for patterns
              in its training data, but they do not grant access to private
              files that were outside pretraining.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>
              If I paste the full policy into the prompt, do I still need
              external retrieval?
            </h3>
            <p>
              Not for that text. Pasting the policy already places the external
              evidence inside the context window, provided it fits within the
              model&apos;s limit.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>
              Does retrieving external evidence eliminate hallucinations
              (invented claims)?
            </h3>
            <p>
              No. Grounding in retrieved text reduces unsupported guesses, but
              errors can still occur if retrieval fetches the wrong passage or
              the model misinterprets the source.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="check"
        question="A support team connects a pretrained language model to a chat box with no external search. A customer asks for the exact refund amount issued yesterday on their private Order #9034. Why should the team retrieve the order record first instead of relying on the model alone?"
        options={[
          "Because a larger pretrained model is needed to access a company's private order records.",
          "Because retrieving the order record updates the model's weights so it remembers the refund.",
          "Because yesterday's private order record is missing from the model's fixed pretraining data, so answering without it risks a plausible-sounding guess.",
          "Because retrieving the order record removes all risk of mistakes in the assistant's reply.",
        ]}
        correct={2}
        explanation="Yesterday's private Order #9034 record is both private and recent, so it is missing from the model's fixed pretraining parameters. Fetching the record into the context window gives the assistant verifiable evidence instead of guessing."
        wrongFeedback={[
          "Model size changes capacity for training patterns, not access to private company databases outside pretraining.",
          "Retrieval supplies evidence into the current context window at answer time; it does not retrain or alter the model's weights.",
          "",
          "Grounding in retrieved records reduces unsupported guesses, but it does not remove all risk of mistakes — the wrong record can be fetched or misread.",
        ]}
      />

      <section id="takeaway">
        <span className="eyebrow">07 / Summary</span>
        <h2>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>One rule to remember:</strong>
          </p>
          <ul className={styles.takeawayList}>
            <li>
              <strong>Model knowledge:</strong> use for general, stable patterns
              or text already supplied in the prompt.
            </li>
            <li>
              <strong>Retrieve first:</strong> use when the answer depends on
              missing <strong>private</strong>,{" "}
              <strong>recent or changing</strong>, or{" "}
              <strong>exact-record-specific</strong> facts, or when you need a{" "}
              <strong>verifiable source</strong> not yet in the prompt.
            </li>
          </ul>
          <p className={styles.takeawayMuted}>
            Retrieval places source evidence into the context window without
            changing model weights — it reduces unsupported guesses rather than
            eliminating errors completely. Next in Lesson 8.2, you will trace
            how a retrieval-augmented generation (RAG) pipeline fetches and
            assembles that evidence step by step.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
