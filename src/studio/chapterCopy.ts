// Optional hand-written copy for a chapter course page, keyed by curriculum
// chapter id. Any chapter without an entry gets copy derived from the
// curriculum (purpose, title and the learner summaries of its web lessons).
export type ChapterOverride = {
  icon?: string;
  subtitle?: string;
  callout?: string;
  asideTitle?: string;
  outcomes?: string[];
};
export const chapterCopy: Record<string, ChapterOverride> = {
  "2": {
    subtitle: "From a sequence of tokens to a system you can reason about.",
    callout:
      "Learn the mechanism, then explore its limits. This chapter connects visual intuition to the decisions you make as an engineer.",
    asideTitle: "A peek inside the model",
    outcomes: [
      "Explain how text becomes tokens and token IDs.",
      "Describe next-token prediction and its limits.",
      "Explain context windows and what information a model can see.",
    ],
  },
  "1": {
    subtitle: "The big picture, before the mechanism.",
    callout:
      "Start with the map. This chapter shows how the pieces of AI fit together, what an AI system actually does, and where to trust it.",
    asideTitle: "The big picture",
    outcomes: [
      "Explain how AI, machine learning, deep learning and generative AI nest.",
      "Name the task an AI system performs.",
      "Say where AI is worth trusting and where to check its work.",
    ],
  },
  "3": {
    icon: "⌘",
    subtitle:
      "Turn vague requests into clear specifications, then verify the results.",
    callout:
      "Good prompting is clear thinking, not magic phrasing. This chapter shows how to specify goals, structure context, iterate with purpose, and check what a model produces.",
    asideTitle: "Working effectively with AI",
    outcomes: [
      "Write clear goals, constraints, and examples that steer model outputs.",
      "Break complex work into checkable steps and request structured formats.",
      "Verify facts, citations, and generated code before relying on them.",
      "Choose the right model and decide which tasks belong with AI.",
    ],
  },
  "4": {
    icon: "⟐",
    subtitle:
      "Tell the main learning methods apart and see what each one solves.",
    callout:
      "Not every AI system learns the same way. This chapter contrasts supervised, unsupervised, self-supervised, and reinforcement learning alongside search and rule-based reasoning.",
    asideTitle: "How systems learn and decide",
    outcomes: [
      "Distinguish supervised, unsupervised, self-supervised, and reinforcement learning.",
      "Read regression estimates and classification thresholds without confusing scores for certainty.",
      "Explain how self-supervised learning lets data supply its own training targets.",
      "Tell pattern learning apart from search, planning, and rule-based systems.",
    ],
  },
  "5": {
    icon: "⊞",
    subtitle: "Judge whether your data and metrics actually justify trust.",
    callout:
      "A high score means little if the data or split is flawed. This chapter covers sampling, uncertainty, data splits, and the metrics that expose hidden failure modes.",
    asideTitle: "Measuring what matters",
    outcomes: [
      "Spot missing groups, cleaning trade-offs, and data leakage before trusting results.",
      "Separate training, validation, and test sets to detect overfitting and underfitting.",
      "Read a confusion matrix and pick precision, recall, or accuracy for the cost of errors.",
      "Check performance across subgroups instead of relying on overall averages.",
    ],
  },
  "6": {
    icon: "◈",
    subtitle:
      "From weighted inputs and gradients to embeddings, attention, and transformers.",
    callout:
      "See how simple units combine into modern deep learning architectures. This chapter builds intuition for how networks represent data, update weights, and focus attention.",
    asideTitle: "Inside deep learning",
    outcomes: [
      "Explain how neurons, layers, and activation functions transform inputs.",
      "Trace how gradient descent and backpropagation adjust weights to reduce error.",
      "Describe how embeddings capture similarity and how attention powers transformers.",
      "Decide when a neural network is worth using over simpler models.",
    ],
  },
  "7": {
    icon: "◩",
    subtitle:
      "Go beyond text and see how models are adapted, aligned, and inspected.",
    callout:
      "Modern AI spans images, audio, and video, and base training is only the start. This chapter explains multimodal systems, preference alignment, fine-tuning, scaling limits, and interpretability.",
    asideTitle: "Shaping modern models",
    outcomes: [
      "Compare interpretation, generation, and transcription across text, image, audio, and video.",
      "Explain how preference training shapes behaviour and why preferred is not the same as true.",
      "Distinguish full fine-tuning from parameter-efficient adapters and know their limits.",
      "Recognise scaling trade-offs and what interpretability can and cannot reveal.",
    ],
  },
  "8": {
    icon: "⌕",
    subtitle:
      "Connect models to external knowledge without changing their weights.",
    callout:
      "When facts are private, recent, or specific, retrieve them at inference time. This chapter traces the full RAG pipeline from chunking and search to reranking and evaluation.",
    asideTitle: "Grounding with retrieval",
    outcomes: [
      "Identify when a task needs external retrieval rather than model memory alone.",
      "Trace how retrieval, context building, and generation work together in RAG.",
      "Compare keyword and semantic search, chunking trade-offs, and candidate reranking.",
      "Separate retrieval failures from generation failures when evaluating answers.",
    ],
  },
  "9": {
    icon: "⋈",
    subtitle:
      "How models propose actions, work in loops, and stay within safe boundaries.",
    callout:
      "Models propose actions; your software validates, authorises, and executes them. This chapter covers tool calling, agent loops, state, approval gates, and multi-run evaluation.",
    asideTitle: "Tools, loops, and guardrails",
    outcomes: [
      "Trace a tool call through proposal, validation, authorisation, and execution.",
      "Choose between fixed workflows, agent loops, and hybrid designs.",
      "Distinguish run state, stored memory, revisable plans, and model weights.",
      "Design approval gates, safe recovery paths, and multi-run agent evaluations.",
    ],
  },
  "10": {
    icon: "▧",
    subtitle:
      "Start with the user problem, pick the right approach, and define success.",
    callout:
      "A demo is not a product design. This chapter walks through deciding whether AI fits, setting a baseline, choosing between prompting, retrieval, and fine-tuning, and writing task evaluations.",
    asideTitle: "From problem to specification",
    outcomes: [
      "Compare AI with rules and ordinary software before committing to a model.",
      "Benchmark a candidate model against a simple baseline and real constraints.",
      "Match prompting, retrieval, and fine-tuning to the actual cause of errors.",
      "Turn vague feature goals into observable success criteria and task rubrics.",
    ],
  },
  "11": {
    icon: "⛭",
    subtitle:
      "Balance cost, latency, reliability, and safe rollouts in production.",
    callout:
      "Shipping an AI feature is where operations begin. This chapter covers deployment models, caching and routing, graceful fallbacks, live tracing, and staged releases with fast rollback.",
    asideTitle: "Running AI in production",
    outcomes: [
      "Weigh cost per task, streaming latency, and quality across API, self-hosted, and local setups.",
      "Apply compression, caching, batching, and routing without hiding quality regressions.",
      "Build timeouts, bounded retries, and graceful fallbacks for rate limits and outages.",
      "Use traces, drift signals, user feedback, and staged rollouts to improve systems safely.",
    ],
  },
  "12": {
    icon: "⛨",
    subtitle:
      "Identify security threats, harms, and the safeguards that keep humans accountable.",
    callout:
      "Capability without safeguards creates real risk. This chapter examines prompt injection, privacy, fairness, provenance, red-team testing, and governance, ending in a full feature design capstone.",
    asideTitle: "Safety, security, and accountability",
    outcomes: [
      "Recognise prompt injection, privacy leaks, and misuse risks, and bound what a system can do.",
      "Assess fairness across groups, provenance questions, and the limits of synthetic media detection.",
      "Separate model explanations from true system transparency and design adversarial tests.",
      "Assign human oversight, governance, and recourse across a complete AI feature design.",
    ],
  },
  P1: {
    icon: "{ }",
    subtitle: "From primitive types to working with data and AI APIs.",
    callout:
      "Code is how ideas become systems. This chapter builds the practical Python foundations needed to configure models, process data, and parse AI responses.",
    asideTitle: "Practical foundations for AI",
    outcomes: [
      "Store, inspect, and convert core Python data types.",
      "Format prompts and model parameters safely.",
      "Catch parsing errors when handling structured outputs.",
    ],
  },
  "mathematics-for-ai": {
    icon: "∑",
    subtitle:
      "Make vectors, matrices, probability, and gradients tangible through visual experiments.",
    callout:
      "Build visual intuition for the maths behind modern AI. Each lesson pairs interactive labs with the core concepts behind embeddings, neural networks, and training.",
    asideTitle: "Visual maths for AI",
    outcomes: [
      "Reason about vectors, similarity, and matrix transformations.",
      "Read functions, derivatives, and gradients as learning updates.",
      "Use probability distributions, sampling, and entropy to measure uncertainty.",
      "Connect optimisation and regularisation to generalisation.",
    ],
  },
  R1: {
    icon: "⛁",
    subtitle:
      "Go beyond basic vector search with structured filters, selectivity trade-offs, and hybrid retrieval.",
    callout:
      "Production retrieval combines semantic similarity with hard business rules. Explore how metadata filtering, execution strategies, and access constraints work together.",
    asideTitle: "Production retrieval patterns",
    outcomes: [
      "Design flat, typed metadata schemas for fast retrieval-time filtering.",
      "Compare post-filtering, pre-filtering, and filter-aware vector traversal.",
      "Reason about filter selectivity and avoid empty-set top-k traps.",
      "Enforce access control and hybrid dense-plus-sparse constraints before generation.",
    ],
  },
};
