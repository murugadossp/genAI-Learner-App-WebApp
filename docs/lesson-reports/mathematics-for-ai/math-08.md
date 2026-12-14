# Lesson report: math-08 Optimisation and regularisation

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-08`
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson authored as `draft`)
- **Date and author:** 2026-12-14, Antigravity coding agent

## 2. Curriculum alignment

- **Learner outcome:** Tune models and avoid overfitting by explaining how optimisation (gradient descent with a learning rate `η > 0`) lowers loss, how regularisation (explicit L2 penalty `λw²` with `λ ≥ 0` and implicit early stopping) limits overfitting, and how validation error guides both dials.
- **Misconception addressed:** "Driving training loss as close to zero as possible — with the largest weights or biggest updates — always produces the best model."
- **Prerequisites and adjacent lessons:** Prerequisite `M4.1` (`math-04`, Derivatives and gradients); pairs with `5.7` (`c5-07`, Overfitting and underfitting). Because `5.7` is a paired lesson rather than a prerequisite, `#roadmap` defines overfitting and underfitting independently in plain language.
- **Out of scope (deliberately left to other lessons):** Second-order optimisation (Newton's method, Hessians), full Adam/AdamW equations, L1 subgradient proofs, inverted dropout scaling algebra, and full neural-network backpropagation. (L1, AdamW, and dropout are mentioned briefly in one sentence each as optional real-world context.)

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-08/meta.json`
  - `src/lessons/mathematics-for-ai/math-08/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-08/OptimisationLab.tsx`
  - `src/lessons/mathematics-for-ai/math-08/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-08/learning-rate-steps.webp` (1200×800, 73 KB)
  - `src/lessons/mathematics-for-ai/math-08/regularisation-balance.webp` (1200×800, 78 KB)
  - `src/lessons/mathematics-for-ai/math-08/l2-weight-decay.webp` (1200×800, 80 KB)
  - `src/lessons/mathematics-for-ai/math-08/tuning-validation-curve.webp` (1200×800, 77 KB)
  - `tests/web/math-08.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-08.md`
- **Content added after user feedback (if any):** Not applicable (initial draft).
- **Interaction:** `OptimisationLab` lets the learner pick from five presets (`Balanced fit`, `Early stopping demo`, `Slow over 5 steps`, `Diverges`, `Underfit`) or drag `Learning rate (η)` (`0.05`–`1.15`) and `L2 strength (λ)` (`0.0`–`7.0`), then click `Take 1 step`, `Run 5 steps`, or `Reset`. The SVG plots both `L_data(w)` and `L_total(w)`, shows the exact stability bound `η < 1 / (1 + λ)`, distinguishes current weight `w` from converged optimum `w*`, reports Training MSE, L2 penalty, Total loss, and Validation MSE separately, flags off-chart divergence without clamping the underlying math, and stops cleanly on non-finite overflow.
- **Knowledge check:**
  - Practice check (`#practice`, correct option index `2`): Diagnosing diverging updates at `λ = 0, η = 1.10`. Wrong feedback covers too-small learning rate (index `0`), smooth convergence (index `1`), and nonexistent L2 penalty when `λ = 0` (index `3`).
  - Final check (`#check`, correct option index `1`): Choosing `λ = 1` from converged training vs validation MSE values (`λ = 0`: 1.00 / 4.25; `λ = 1`: 5.00 / 0.25; `λ = 7`: 13.25 / 2.50). Wrong feedback covers picking lowest training MSE (index `0`), assuming larger `λ` always helps (index `2`), and treating all converged objectives as equivalent (index `3`).
- **Shared code touched:** none. `LessonFrame` receives `chapter={{ label: "Optimisation and regularisation", href: "/course/chapter-m8" }}`. Existing lessons and shared components are untouched and verified unchanged by the full test suite.

## 4. Truth and fidelity log

| Claim or value | Verified fact or invented? | Source (URL, doc) | Where it is disclosed in the lesson |
| --- | --- | --- | --- |
| Delivery scooter 1 km trips: training `(3, 5)` and validation `(1.5, 2.5)` percentage points | Illustrative (constructed teaching example) | Original running example | `#roadmap`, `#lab` |
| `L_data(w) = (w − 4)² + 1`, `g_data(w) = 2(w − 4)`, `L_val(w) = (w − 2)² + 0.25`, `w* = 4 / (1 + λ)`, `w_new = (1 − 2ηλ)w − η·g_data(w)` | Verified (elementary calculus, independently recomputed in Gate 1 & Gate 2) | Exact algebra | `#optimisation-step`, `#regularisation-penalty`, `#l2-and-weight-decay` |
| Stability bound `0 < η < 1 / (1 + λ)` on this 1-weight quadratic | Verified (exact condition `|1 − 2η(1 + λ)| < 1`) | Exact algebra; scoped to this quadratic | `#optimisation-step`, `#lab` |
| Converged values for `λ = 0, 1, 7` and step trajectories (`η = 0.05, 0.25, 1.10`) | Verified (recomputed independently without intermediate rounding) | Exact arithmetic | `#optimisation-step`, `#regularisation-penalty`, `#tuning-generalisation`, `#lab` |
| L2 penalty shrinks weights smoothly toward zero; L1 promotes exact zeros; AdamW decouples weight decay from adaptive gradients; early stopping acts as implicit regularisation | Verified (standard textbook/course concepts, hedged appropriately) | Goodfellow, Bengio & Courville *Deep Learning* Ch. 7–8; Stanford CS231n; Google ML Crash Course | `#roadmap`, `#l2-and-weight-decay`, `#tuning-generalisation` |
| Figure 4 (`tuning-validation-curve.webp`) relative curve heights | Illustrative schematic | Schematic pattern; caption notes that in the tiny 2-trip scooter example training MSE rises above validation MSE at `λ = 1` and `λ = 7` | `#tuning-generalisation` figcaption |

No unverified factual claims remain for subject-matter review.

## 5. Decisions and deviations

- Practitioner sources surveyed:
  - **Google Machine Learning Crash Course (Gradient Descent & Regularization for Simplicity):** Adopted the `Total Loss = Data Loss + λ × Complexity Penalty` framing, the `λ = 0` vs large `λ` trade-off, and the interplay between learning rate and `λ`. Deliberately did not use multi-feature logistic regression or feature crosses (too advanced for a single-weight beginner math intro).
  - **Stanford CS231n (Optimization & Regularization Notes):** Adopted learning-rate failure modes, L2-to-weight-decay equivalence in standard gradient descent, the AdamW decoupling caveat, and validation-vs-training diagnostics. Deliberately did not use learning-rate schedules (cosine annealing/step decay), inverted dropout scaling algebra, or softmax sanity checks (belong to later engineering lessons).
  - **Goodfellow, Bengio & Courville, *Deep Learning* (Ch. 7–8):** Adopted the broad definition of regularisation (covering explicit penalties and implicit early stopping) and brief L2-vs-L1 contrast. Deliberately did not use Hessian ill-conditioning, saddle-point eigenvalues, or constrained-norm Lagrange proofs (beyond beginner math scope).
- **Same-route random noise scenario:** Revised from uphill-vs-flat trips after Gate 1 Round 1 caught that uphill vs flat confounds overfitting with distribution shift. Keeping identical numerical values under the same city route with random trip-to-trip/sensor noise preserves exact arithmetic while teaching overfitting accurately.
- **Validation vs untouched test set:** Renamed held-out trips to the validation set (`L_val`) throughout and explicitly noted that real projects keep a separate untouched test set for final evaluation.
- **Image provider fallback:** `agy` returned HTTP 429 `RESOURCE_EXHAUSTED` for all four images; fell back to `codex` per `tooling.yaml` (`image_generation.order: [agy-gemini, codex]`).
- **Content review provider fallback:** `codex` hit its usage limit at the end of image 3 generation; fell back to `agy-gemini` (`gemini-4-neon-medium`) for Gate 2 per `tooling.yaml` (`review.order: [codex, agy-gemini, claude-haiku, separate-agent]`).

## 6. Verification evidence

### Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run format:check` | pass | Verified after final Gate 2 edits |
| `npm run typecheck` | pass | `check-curriculum.mjs` + `tsc --noEmit` |
| `TEST_PORT=3101 npm test` | pass | 9/9 mockup tests, production build (137 static pages), 777/777 Playwright tests (incl. 6 new `math-08.spec.ts` tests), and `test:production` |
| `npm run test:production` | pass | Ran inside `npm test`: `/learn/mathematics-for-ai/math-08` returns 404 (`draft`), `/course/chapter-m8` returns 404, published lessons return 200 |
| CI run | see PR description | Final-head CI status recorded in the PR description |

### Review log

| Gate (plan / content) | Round | Provider and model | Finding | Action or reason rejected |
| --- | --- | --- | --- | --- |
| Plan (Gate 1) | 1 | `codex: gpt-6.3-astra` | P1.1: Uphill vs flat trips confounded overfitting with distribution shift | Fixed: changed all four trips to the same standard city route with random noise; kept exact numbers |
| Plan (Gate 1) | 1 | `codex: gpt-6.3-astra` | P1.2: Validation data and test data used interchangeably (`L_test`) | Fixed: renamed to validation set (`L_val`) throughout and noted separate untouched test set in real projects |
| Plan (Gate 1) | 1 | `codex: gpt-6.3-astra` | P2.1: Fit categories presented too categorically; "slightly higher" training MSE (1 → 5) | Fixed: qualified as patterns in this example; changed to "higher training MSE" and "lowest observed validation MSE" |
| Plan (Gate 1) | 1 | `codex: gpt-6.3-astra` | P2.2: Image 3 "Weight decay" arrow from `w = 4` to `w = 2` could teach false causality | Fixed: redesigned Image 3 to compare squared penalty bars (`16` vs `4`) and opposing gradients (`-4` vs `+4` → `0`) at `w = 2` |
| Plan (Gate 1) | 1 | `codex: gpt-6.3-astra` | P2.3: Exact assessment stems, options, and feedback unspecified | Fixed: added complete stems, options, feedback, explanations, and Quick Questions to plan |
| Plan (Gate 1) | 1 | `codex: gpt-6.3-astra` | P2.4: Lab lacked explicit slider ranges, convergence bound display, off-chart handling, and early-stopping demo | Fixed: added full lab specification including early-stopping preset, stability bound warning, separate metrics, and non-clamping off-chart handling |
| Plan (Gate 1) | 1 | `codex: gpt-6.3-astra` | P2.5: Regularisation definition did not cover implicit early stopping | Fixed: broadened definition to explicit (L2 penalty) and implicit (early stopping) regularisation |
| Plan (Gate 1) | 2 | `codex: gpt-6.3-astra` | Clean (0 P0–P2; 2 minor P3s: qualify early-stopping Q&A and add JS numeric overflow guard) | Adopted both P3 suggestions during implementation |
| Content (Gate 2) | 1 | `agy-gemini: gemini-4-neon-medium` | P2: Exact stability boundary (`η = 1/(1+λ)`) mislabelled as `"Diverging:"` instead of oscillating at constant loss | Fixed: separated `isAtBoundary` (`"Oscillating (not converging):"`) from `isDiverging` (`"Diverging:"`) in `OptimisationLab.tsx` |
| Content (Gate 2) | 1 | `agy-gemini: gemini-4-neon-medium` | P3 (×4): `g_data(w)` named after formula box; `w*` used in Image 1 alt text before prose; unused `Preset.summary`; clarify 1-step landing for Balanced fit | Fixed all four nits in `Lesson.tsx` and `OptimisationLab.tsx` |
| Content (Gate 2) | 2 | `agy-gemini: gemini-4-neon-medium` | Clean (0 P0–P3 findings) | Gate 2 complete |

Tooling (from `references/tooling.yaml`): reviewers tried in order — Gate 1 used `codex: gpt-6.3-astra` (first in order); for Gate 2 `codex` had hit its usage limit, so fell back to `agy-gemini: gemini-4-neon-medium`. Image provider and model: `agy-gemini` returned HTTP 429 `RESOURCE_EXHAUSTED` for all four images; fell back to `codex` (standalone `codex exec` image generation).

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Gate 2 Round 2, 0 P0–P3 findings).

Round count: 2 content review rounds; clean round reached on Round 2.

Stacking: not stacked (branched directly from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 | pass | pass |
| 768 | pass | pass |
| 1440 | pass | pass |

Screenshots saved at: scratch directory outside repo (inspected 390px tables, 390px lab light/dark, and 390/768/1440px renders; not committed).

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds (verified WCAG AA > 4.5:1 in Playwright)
- [x] Conceptual diagrams (4 WebP images) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset
- [x] Wrong answer shows its specific feedback; retry works; correct answer positions varied (`2` for practice, `1` for final check)
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (inline responsive lab)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not done (ARIA roles, `aria-describedby`, `aria-pressed`, and `role="status"` live regions were verified structurally and via Playwright).
- Real-device or other-browser checks: not done (tested in Chromium via Playwright at 390, 768, and 1440px).
- Known limitations of the simulation or content: The lab models a 1-weight convex quadratic bowl with 2 training trips and 2 validation trips so every derivative and stability bound can be computed transparently; real deep-learning models have millions of weights, non-convex landscapes, mini-batch stochasticity, and a separate untouched test set.

## 8. Publication readiness

- **Current status and route:** `draft`. `/learn/mathematics-for-ai/math-08` is NOT live in production (returns 404 under `APP_ENV=production`).
- **Production navigation (separate from the lesson route):** In `test:production`, `/` and `/studio` return 200 and `/course` redirects (308), while `/course/chapter-m8` returns 404 because no lesson in Chapter M8 is published yet. Once `math-08` is published, `/course/chapter-m8` will also become live; until then, this draft is preview-only.
- **Needed before publishing or linking:** Human review of the draft PR and an explicit human decision to publish.
- **Publish step (human decision):** A PR changing `webStatus` to `published` in `src/lessons/mathematics-for-ai/math-08/meta.json`, with `test:production` passing.

## 9. Reviewer handoff

- **Look at first:**
  - `src/lessons/mathematics-for-ai/math-08/Lesson.tsx` (prose, worked numbers, Quick Questions, Practice Check, Final Check, and 4 WebP diagrams)
  - `src/lessons/mathematics-for-ai/math-08/OptimisationLab.tsx` (gradient descent updates, stability boundary handling, early-stopping demo, off-chart and overflow safeguards)
  - `tests/web/math-08.spec.ts` (Playwright coverage across 390/768/1440px in light and dark themes)
- **Questions for the owner:** None; ready for draft PR review.
