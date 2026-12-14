# Lesson report: math-05 Probability distributions

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-05`
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson starts as `draft`)
- **Date and author:** 2026-12-14, Antigravity agent

## 2. Curriculum alignment

- **Learner outcome:** Describe uncertainty with probability distributions: explain the shared rules (non-negative probabilities, total probability equal to 1), distinguish discrete distributions (countable separate outcomes whose probabilities sum to 1) from continuous distributions (interval probabilities measured as area under a density curve with total area 1), and read center (mean) and spread (standard deviation) together to interpret uncertainty in everyday and AI contexts.
- **Misconception addressed:** Treating a single average or top prediction as the whole uncertainty picture—ignoring how probability is spread across outcomes, or mistaking the height of a continuous density curve at a single point for the probability of that exact value.
- **Prerequisites and adjacent lessons:** Prerequisites: none (`needs: []`). Pairs with `c5-03` (5.3 Probability and uncertainty). Adjacent math lessons: `math-04` (Derivatives and gradients), `math-06` (Statistics and sampling), `math-07` (Information, entropy and cross-entropy).
- **Out of scope (deliberately left to other lessons):** Calibration and reliability bars (`c5-03`), sample statistics and sampling distributions (`math-06`), entropy and cross-entropy (`math-07`), integral calculus derivations, multivariate covariance matrices, and a full catalog of named parametric families (binomial, Poisson, exponential, beta, gamma).

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-05/meta.json`
  - `src/lessons/mathematics-for-ai/math-05/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-05/DistributionLab.tsx`
  - `src/lessons/mathematics-for-ai/math-05/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-05/images/distribution-rules.webp`
  - `src/lessons/mathematics-for-ai/math-05/images/discrete-vs-continuous.webp`
  - `src/lessons/mathematics-for-ai/math-05/images/center-and-spread.webp`
  - `tests/web/math-05.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-05.md`
- **Content added after user feedback (if any):** none (initial draft authoring).
- **Interaction:** `DistributionLab` offers two focused modes on the same parcel-support running example, preceded by a worked hand-trace and a 4-step "Try it in this order" list:
  - *Mode 1 (Discrete: support desks):* Switch between `Clear message`, `Ambiguous message`, and `Even split` presets, or boost any desk by up to `+0.10` (moving up to 10 percentage points approximately proportionally from the other desks using integer largest-remainder rounding, capped at `1.00` with button disabled at `1.00`). Displays bar chart, `Sum = 1.00`, `Top-desk share`, and `Other desks combined`.
  - *Mode 2 (Continuous: delivery time):* Switch between `Express (mean 30, SD 3)`, `Standard (mean 30, SD 10)`, and `Peak hour (mean 40, SD 6)` Normal curves and shade delivery windows (`27–33 min`, `25–35 min`, `20–40 min`, `30–30 min (exact point)`). Renders an accessible SVG bell curve with shaded interval, exact area `%` computed via `erf`, `Total area = 1.00 (100%)`, and peak density per minute (explicitly distinguished from probability).
  - Includes `Reset lab` and theme-persistence across light/dark switches.
- **Knowledge check:** Tests comparing two simplified Normal delivery-time distributions with the same 30-minute mean (`Express` SD 3 min vs. `Standard` SD 10 min) on a fresh centered interval (`21 to 39 minutes`). Correct option at index `2` (third choice).
  - Option 0 (same probability because same mean): explains that mean only marks center while SD controls area near the center.
  - Option 1 (Standard higher because wider range): explains that larger SD pushes the fixed total area of 1.00 into the tails, leaving less inside 21–39 min.
  - Option 3 (neither has probability over a range): explains the opposite—exact single points have 0 area while intervals have positive area.
- **Shared code touched:** none. Existing lessons render unchanged (verified by full `npm test` suite).

## 4. Truth and fidelity log

| Claim or value | Verified fact or invented? | Source (URL, doc) | Where it is disclosed in the lesson |
| --- | --- | --- | --- |
| Probability distribution rules: non-negative values; discrete probabilities sum to 1; continuous PDF total area equals 1; exact single point has area 0; density height can exceed 1 | verified | Deisenroth, Faisal & Ong, *Mathematics for Machine Learning*, Ch. 6 (`mml-book.com`); Khan Academy Statistics & Probability (`khanacademy.org`) | `what-is-a-distribution`, `discrete-vs-continuous` |
| Normal empirical intervals (~68% within ±1 SD, ~95% within ±2 SD) and computed interval areas (`25–35 min`: 90.4% for SD 3 vs. 38.3% for SD 10; `21–39 min`: 99.7% vs. 63.2%; below-0 tail `<0.0001%` for SD 3, `~0.13%` for SD 10) | verified | Standard Normal CDF via `erf`, independently verified with Python `math.erfc` during review | `center-and-spread`, `explore-distributions`, `check` |
| Support-desk routing probabilities (`0.70 / 0.15 / 0.10 / 0.05`, `0.35 / 0.15 / 0.40 / 0.10`, `0.25` each) and courier Normal parameters (`mean 30, SD 3`, `mean 30, SD 10`, `mean 40, SD 6`) | illustrative | Invented running example for this lesson | `what-is-a-distribution`, `center-and-spread`, `explore-distributions` |
| `center-and-spread.webp` vertical curve ratio (~2.2:1 vs exact 3.33:1 for SD 3 vs SD 10) | illustrative (schematic) | Visual schematic for 390px readability | `center-and-spread` figcaption & alt text |

No unverified external empirical claims are included.

## 5. Decisions and deviations

- **Practitioner sources surveyed:**
  - *Deisenroth, Faisal & Ong — Mathematics for Machine Learning, Ch. 6* (`mml-book.com`): Used the clean separation of discrete PMF (sums to 1) vs. continuous PDF (area = 1, zero point probability, density height can exceed 1). Deliberately excluded measure-theoretic probability spaces, CDF derivatives, and multivariate Gaussian covariance derivations (too advanced for beginners).
  - *Khan Academy — Random Variables & Probability Distributions* (`khanacademy.org`): Used countable vs. measurable everyday framing and mean/SD intuition. Deliberately excluded algebraic variance transformation rules (`Var(aX+b)`) and geometric/binomial shortcut formulas (outside core scope).
  - *Brown University — Seeing Theory* (`seeing-theory.brown.edu`): Used interactive curve/interval shading to connect distribution shape to interval probability. Deliberately excluded simultaneous multi-parameter sliders without guided steps to keep the lab clear on 390px screens.
  - *Stanford CS109 — Probability for Computer Scientists* (`web.stanford.edu/class/cs109`): Used the AI connection to discrete token/label outputs and continuous uncertainty models. Deliberately excluded the full "Zoo" of 10+ named distributions so beginners master the foundational discrete/continuous distinction first.
- **Design decision:** Stored discrete lab shares as exact integer percentage points (0–100) with largest-remainder redistribution so repeated `+0.10` boosts can never drift from `1.00` or produce negative values.
- **Deviation:** None from `SKILL.md` or `AGENTS.md`.

## 6. Verification evidence

### Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run format:check` | pass | Clean on all matched files including `math-05` |
| `npm run typecheck` | pass | `check-curriculum.mjs` + `tsc --noEmit` clean |
| `TEST_PORT=3103 npm test` | pass | `test:mockup` 9/9 passed; `next build` 131/131 static pages; Playwright 758/758 passed (incl. 6 new `math-05.spec.ts` cases); `test:production` passed |
| `npm run test:production` | pass | Included in `npm test`: `/learn/mathematics-for-ai/math-05` returns 404, `/course/chapter-m5` returns 404, all published routes return 200 |
| CI run | see PR description | Final CI status recorded on PR |

### Review log

| Gate (plan / content) | Round | Provider and model | Finding | Action or reason rejected |
| --- | --- | --- | --- | --- |
| Plan | 1 | `codex: gpt-6.2-sol` | P2: Opening rule ("add to 1") conflicted with continuous area model; replace "smooth measured scale" criterion | Fixed: framed shared rule as non-negative + total probability = 1, immediately distinguishing discrete sums from continuous interval areas |
| Plan | 1 | `codex: gpt-6.2-sol` | P2: Repeated `+0.10` clicks could violate probability rules near 1.00; add worked click before lab | Fixed: capped transfer at `min(10, 100 - current)` with integer largest-remainder rounding, disabled button at 1.00, added worked click in prose |
| Plan | 1 | `codex: gpt-6.2-sol` | P3: Quiz repeated worked `24–36 min` window and echoed "tight spread" | Fixed: changed quiz to fresh `21–39 min` interval with parallel neutral options |
| Plan | 1 | `codex: gpt-6.2-sol` | P3: Image text too dense for 390px; clarify Image 1 discrete scope and Image 3 per-curve area | Fixed: shortened image labels, labeled Image 1 "Discrete example: 4 desks" and Image 3 "Each curve's area = 1.00" |
| Plan | 1 | `codex: gpt-6.2-sol` | P3: Lab uncertainty labels ("Concentrated/Moderate/Spread out") lacked stated criterion | Fixed: replaced with explicit `Top-desk share` and `Other desks combined` metrics plus explanatory note |
| Plan | 2 | `codex: gpt-6.2-sol` | No P2+ findings — clean | Accepted; proceeded to build |
| Content | 1 | `codex: gpt-6.3-astra` | P2: Incorrect justification for zero point probability ("infinitely many exact decimals") | Fixed: explained via zero width => zero area under PDF |
| Content | 1 | `codex: gpt-6.3-astra` | P2: Mean/SD overgeneralization ("without losing its uncertainty" and arbitrary-distribution claim) | Fixed: qualified summary wording and scoped Quick Questions comparison to Normal bell curves |
| Content | 1 | `codex: gpt-6.3-astra` | P2: Undefined AI jargon ("classifiers", "next tokens", "generative noise models") and unqualified confidence claim | Fixed: defined terms in plain language and noted model confidence can be misplaced |
| Content | 1 | `codex: gpt-6.3-astra` | P2: Bus example conflated arrival intervals with waiting times | Fixed: changed to observed passenger waits (14–16 vs. 5–25 min, both averaging 15 min) |
| Content | 1 | `codex: gpt-6.3-astra` | P3: Try-it Step 2 should reselect Clear message; disclose whole-percentage-point rounding; mark center-and-spread diagram as schematic | Fixed all three in `Lesson.tsx` and `DistributionLab.tsx` |
| Content | 2 | `codex: gpt-6.3-astra` | P2: Continuous densities need not be smooth (e.g., Uniform distribution has endpoint jumps) | Fixed: removed "smooth" from general density curve and PDF definitions, keeping it only for Normal bell curves |
| Content | 3 | `codex: gpt-6.3-astra` | No P2+ findings — clean | Accepted; re-ran full `format:check`, `typecheck`, and `npm test` |

Tooling (from `references/tooling.yaml`): reviewers tried in order — `codex` (preferred first provider) was available and used for all Plan (`gpt-6.2-sol`) and Content (`gpt-6.3-astra`) rounds; no earlier provider was skipped. Image provider and model: `agy generate_image (default model)` (first in `image_generation.order`), converted to 1200×800 WebP via `to_webp.py`.

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Gate 1 Round 2 clean; Gate 2 Round 3 clean).

Round count: 2 plan review rounds (clean on round 2); 3 content review rounds (clean on round 3).

Stacking: not stacked (branched directly from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 | pass | pass |
| 768 | pass | pass |
| 1440 | pass | pass |

Screenshots saved at: none committed to repo (captured and inspected in agent scratch directory during authoring).

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds
- [x] Conceptual diagrams (if any) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset
- [x] Wrong answer shows its specific feedback; retry works; correct answer is not always in the same position as other lessons
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (inline two-mode lab without modal/expanded overlay)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not tested (verified ARIA attributes, live regions, labels, and keyboard navigation via Playwright and code review).
- Real-device or other-browser checks: not tested (verified in Chromium headless at 390, 768, and 1440px in light and dark themes via Playwright).
- Known limitations of the simulation or content: Support-desk probabilities and courier Normal curves are simplified illustrative examples. Normal delivery-time curves mathematically extend below 0 minutes (disclosed in the lesson; area below 0 is `<0.0001%` for SD 3 and `~0.13%` for SD 10). Discrete `+0.10` redistribution rounds to whole percentage points to keep the sum strictly at `1.00`.

## 8. Publication readiness

- **Current status and route:** `draft`. `/learn/mathematics-for-ai/math-05` and `/course/chapter-m5` return `404` in production builds (`APP_ENV=production`).
- **Production navigation (separate from the lesson route):** In production builds (`test:production`), `/`, `/studio`, `/course/chapter-1` through `/course/chapter-12`, and `/course/chapter-p1` return `200`, while `/course` redirects (`308`) and `/course/chapter-m5` returns `404` until a lesson in Chapter M5 is published. The takeaway link to `/learn/genai-basics/c5-03` points to an already-published lesson (`200`).
- **Needed before publishing or linking:** Human content sign-off and manual screen-reader pass if desired.
- **Publish step (human decision):** A separate PR changing `webStatus` to `"published"` in `src/lessons/mathematics-for-ai/math-05/meta.json` with `test:production` passing.

## 9. Reviewer handoff

- **Look at first:** `src/lessons/mathematics-for-ai/math-05/Lesson.tsx`, `src/lessons/mathematics-for-ai/math-05/DistributionLab.tsx`, and the three WebP illustrations under `src/lessons/mathematics-for-ai/math-05/images/`.
- **Questions for the owner:** None blocking; ready for human review of depth, tone, and illustrations before publishing.
