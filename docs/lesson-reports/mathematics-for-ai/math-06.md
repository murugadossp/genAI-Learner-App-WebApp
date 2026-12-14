# Lesson report: math-06 Statistics and sampling

## 1. Summary

- **Module / lesson ID:** `mathematics-for-ai` / `math-06` (Chapter M6, Lesson M6.1)
- **Branch and PR:** see PR description
- **Head commit:** see PR description
- **webStatus (read from `meta.json` at the reviewed commit):** `draft`
- **Status changed by this work:** no (new lesson created as `draft`)
- **Date and author:** 2026-12-14, Antigravity (subagent)

## 2. Curriculum alignment

- **Learner outcome:** Distinguish a population (and parameter) from a sample (and statistic); explain how increasing the number of fair random draws per sample shrinks typical sample-to-sample spread; distinguish sampling error from sampling bias and explain why increasing draws from a biased selection method tightens spread around the wrong center rather than closing the bias gap.
- **Misconception addressed:** "A larger sample always gives a more accurate estimate of the population."
- **Prerequisites and adjacent lessons:** Prerequisites: `M5.1` (`math-05`, Probability distributions). Pairs with `5.1` (`c5-01`, Collecting representative data).
- **Out of scope (deliberately left to other lessons):** Probability distribution formulas (`M5.1`), qualitative data-collection auditing (`5.1`), ML model bias-variance tradeoff and overfitting (`5.7`, `M8.1`), hypothesis tests (p-values, t-tests), confidence intervals, Central Limit Theorem proofs, and Bessel's `n - 1` variance derivation.

## 3. What was built

- **Files added or changed:**
  - `src/lessons/mathematics-for-ai/math-06/meta.json`
  - `src/lessons/mathematics-for-ai/math-06/Lesson.tsx`
  - `src/lessons/mathematics-for-ai/math-06/SamplingLab.tsx`
  - `src/lessons/mathematics-for-ai/math-06/lesson.module.css`
  - `src/lessons/mathematics-for-ai/math-06/population-vs-sample.webp` (1200x800, 61 KB)
  - `src/lessons/mathematics-for-ai/math-06/sampling-error-size.webp` (1200x800, 52 KB)
  - `src/lessons/mathematics-for-ai/math-06/sampling-bias.webp` (1200x800, 58 KB)
  - `tests/web/math-06.spec.ts`
  - `docs/lesson-reports/mathematics-for-ai/math-06.md`
- **Content added after user feedback (if any):** none (new draft lesson).
- **Interaction:** `SamplingLab` lets learners switch between `Fair random sample` (60% quick / 40% complex) and `Biased draw (quick-help widget)` (90% quick / 10% complex), pick `10`, `40`, or `100 draws` per sample (independent draws with replacement), draw 1 or 20 samples at a time, and reset. Switching method or draws per sample clears previous bars so settings are never pooled. A 20-bin proportional histogram (`0.25 min` bins across `2.0–7.0 min`) compares repeated sample means against the `True mean: 4.0 min` marker (and `Widget: 2.5` marker in biased mode), accompanied by summary tiles and a polite live status region.
- **Knowledge check:**
  - Quick check 1 (`#population-sample`, correct option index `1`): distinguishes sample statistic (`3.5 min`) from population parameter (`4.0 min`) and sampling bias.
  - Quick check 2 (`#sampling-error`, correct option index `0`): distinguishes tighter typical spread at 100 draws from exact guarantees or shifting the fixed population parameter.
  - Main check (`#check`, correct option index `2`): asks what happens when increasing from 100 to 400 independent draws (with replacement) from the 90%-quick chat widget (center `2.5 min`, true population mean `4.0 min`). Wrong feedback:
    - Option 0: more draws from the same skewed widget cannot shift the center from `2.5 min` to `4.0 min`.
    - Option 1: increasing independent draws narrows sample-to-sample spread; the issue is the biased center at `2.5 min`.
    - Option 3: larger samples reduce random spread without eliminating it completely, and they do not fix sampling bias at all.
- **Shared code touched:** none. Existing lessons render unchanged.

## 4. Truth and fidelity log

| Claim or value | Verified fact or invented? | Source (URL, doc) | Where it is disclosed in the lesson |
| --- | --- | --- | --- |
| 1,000 weekly AI support tickets (600 quick at 2 min, 400 complex at 7 min; true mean 4.0 min) | illustrative (invented) | Lesson running example | `#roadmap`, `#lab` simulation note |
| Quick-help widget mix (90% quick, 10% complex; center 2.5 min; -1.5 min bias gap) | illustrative (invented) | Lesson running example | `#sampling-bias`, `#lab` simulation note |
| Independent draws with replacement and fixed per-setting PRNG seed | illustrative (simulation rule) | `SamplingLab.tsx` | `#roadmap`, `#lab` simulation note |
| Population vs. sample, parameter vs. statistic, sampling error vs. sampling bias definitions | verified | OpenStax Introductory Statistics Ch. 1; Khan Academy AP Statistics | `#population-sample`, `#sampling-error`, `#sampling-bias` |
| Increasing independent draws reduces typical sample-to-sample spread around the method's center without removing systematic selection bias | verified | OpenStax Introductory Statistics Ch. 1; Khan Academy Sampling Distributions | `#sampling-error`, `#sampling-bias`, `#check` |

No unverified empirical claims depend on secondary sources.

## 5. Decisions and deviations

- **Practitioner sources surveyed:**
  - *OpenStax Introductory Statistics, Ch. 1 (Sampling and Data):* adopted the population/sample, parameter/statistic, and sampling error vs. sampling bias distinctions. Deliberately omitted cluster/systematic sampling taxonomies and nonsampling equipment-error catalogs to keep the lesson beginner-focused.
  - *Khan Academy (High School / AP Statistics — Sampling & Sampling Distributions):* adopted the repeated-sampling intuition showing how repeated sample means cluster more tightly as sample size grows. Deliberately omitted Central Limit Theorem proofs and `n - 1` variance derivations as too advanced for M6.1.
  - *Stanford CS109 & MIT OCW (Probability & Statistics for ML):* adopted framing finite AI evaluation datasets as samples from an unseen population. Deliberately omitted ML model bias-variance decomposition (underfitting vs. overfitting) because that belongs to `5.7` / `M8.1` and would blur sampling bias with model bias.
- **Independent draws with replacement:** chosen over without-replacement sampling so the main check (`100` vs `400` widget draws) and repeated lab draws remain mathematically consistent with a fixed `60/40` or `90/10` probability per draw.
- **20-bin uniform histogram in `SamplingLab`:** replaced initial point-positioned dots/bars after content review showed that 100-draw sample means (0.05 min apart) overlapped horizontally at mobile widths and a 10px floor distorted low counts. Uniform `0.25 min` bins (`calc(5% - 2px)`) with strictly proportional bar heights keep every viewport overlap-free and visually faithful.
- **Deviations from skill/template:** none.

## 6. Verification evidence

### Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run format:check` | pass | Prettier check passed across all matched files |
| `npm run typecheck` | pass | Curriculum check + `tsc --noEmit` (strict) passed |
| `TEST_PORT=3101 npm test` | pass | 9 mockup tests passed; production build succeeded; 758 Playwright tests passed (including 6 new `tests/web/math-06.spec.ts` viewport/theme tests); `test:production` passed |
| `npm run test:production` | pass | Executed as part of `npm test`: draft `/learn/mathematics-for-ai/math-06` and `/course/chapter-m6` returned `404`; all published lessons returned `200` |
| CI run | see PR description | Recorded in the PR description after pushing |

### Review log

| Gate (plan / content) | Round | Provider and model | Finding | Action or reason rejected |
| --- | --- | --- | --- | --- |
| plan | 1 | codex: gpt-6.2-sol | P1: Replacement rule and widget pool unspecified (1,000 distinct widget draws impossible with 600 quick tickets). | Fixed: specified independent draws with replacement everywhere and used 100 vs 400 draws in main check. |
| plan | 1 | codex: gpt-6.2-sol | P1: Define sampling bias by where repeated estimates center; note sampling error also occurs around biased center. | Fixed: updated category criterion, prose plan, and diagram takeaways consistently. |
| plan | 1 | codex: gpt-6.2-sol | P2: Remove guarantees from sample-size claims and coin-flip analogy. | Fixed: reframed around typical spread across repeated samples and noted individual samples can hit or miss 4.0. |
| plan | 1 | codex: gpt-6.2-sol | P2: Write out all quiz options and feedback verbatim before sign-off. | Fixed: wrote all 3 checks verbatim in plan rev 2. |
| plan | 1 | codex: gpt-6.2-sol | P3: Distinguish one draw vs repeated draws in diagrams; use shared scale and illustrative spread note. | Fixed: shared 2.0–7.0 min scale, "Illustrative spreads", and "Repeat samples of 200 draws". |
| plan | 2 | codex: gpt-6.2-sol | P2: Bias diagram subtitle ("A skewed draw misses the true mean even when large") still implies a guarantee. | Fixed: changed subtitle to "Repeated skewed samples center at 2.5 min, even when large". |
| plan | 2 | codex: gpt-6.2-sol | P2: Lab behavior when changing method or sample size unspecified (risk of pooling settings). | Fixed: switching method or draws per sample clears previous results and announces the reset. |
| plan | 2 | codex: gpt-6.2-sol | P3: Use "sample-to-sample" and "collection of draws" for with-replacement wording. | Fixed across prose, quiz feedback, and image labels. |
| content | 1 | codex: gpt-6.3-astra | P2: 3 fixed dot lanes in `SamplingLab.tsx` obscured identical sample means. | Fixed: replaced fixed lanes with vertical stacking by bin. |
| content | 1 | codex: gpt-6.3-astra | P2: Gym analogy ("will not make the estimate match the whole city") overstated a guarantee. | Fixed: changed to "still leaves the selection bias in place." |
| content | 1 | codex: gpt-6.3-astra | P3: Replacement wording, terms before definition, and deterministic replay disclosure. | Fixed all three in `Lesson.tsx` and `SamplingLab.tsx`. |
| content | 2 | codex: gpt-6.3-astra | P2: `Math.floor(82 / maxStack)` collapsed vertical stacking to 0 for large repeated runs (e.g., 200 biased samples). | Fixed: switched to proportional frequency bars above 8 stacked dots. |
| content | 3 | codex: gpt-6.3-astra | P2: With 100 draws (0.05 min spacing), 10px marks still overlapped horizontally; P3: 10px minimum height distorted low counts. | Fixed: replaced with 20 uniform `0.25 min` histogram bins (`calc(5% - 2px)`) and strictly linear percentage heights. |
| content | 4 | codex: gpt-6.3-astra | Clean at P2+ (no P1/P2 findings). P3: widget and true-mean marker labels could overlap on narrow mobile screens. | Fixed P3 by left-aligning `.markerLabel` to the right of the 4.0 min dashed line and verified on 390px screenshot. |

Tooling (from `references/tooling.yaml`): reviewers tried in order and why any earlier provider was skipped: `codex` was first in order and available for all plan and content rounds (no provider skipped). Image provider and model: `agy-gemini`: `agy generate_image (default model)` (first in order; all 3 images generated, visually verified, converted to 1200px WebP, and originals deleted).

Gate checklist: [x] reviewer and image providers follow the `tooling.yaml` order (skips explained above) [x] plan review handled [x] checks pass [x] content review done [x] every plan and content round logged (the final review is recorded in the PR description, not in this report)

Stopped after: clean round (Content Review Round 4 returned no P1/P2 findings; remaining P3 label overlap also fixed and re-verified).

Round count: 4 content review rounds; clean round reached on Round 4.

Stacking: not stacked (branched from `origin/main`).

### Rendered checks (mark each cell: pass, fail, or not tested)

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 | pass | pass |
| 768 | pass | pass |
| 1440 | pass | pass |

Screenshots saved at: scratch folder during verification (not committed to the repository).

### Behaviour checklist

- [x] Sections render in the same order as `meta.json`
- [x] No horizontal overflow; text readable; contrast acceptable in both themes
- [x] Active interactive controls maintain high contrast on hover without falling back to light panel backgrounds (verified WCAG AA > 4.5:1 in Playwright)
- [x] Conceptual diagrams (if any) load, have descriptive alt text (>40 chars), and are verified in Playwright tests
- [x] Interaction responds meaningfully, including reset
- [x] Wrong answer shows its specific feedback; retry works; correct answer is not always in the same position as other lessons (positions 1, 0, and 2 across the three checks)
- [x] Keyboard operation and visible focus throughout
- [x] Expanded workspace (if any): not applicable (no expanded workspace modal)
- [x] Theme switch does not reset lab or quiz state
- [x] Internal links use `next/link`
- [x] Production route matches `webStatus`: draft returns 404, published returns 200

## 7. Not tested / limitations

- Manual screen-reader pass: not done (ARIA roles, `aria-pressed`, `aria-describedby`, and `aria-live="polite"` verified in Playwright and code review).
- Real-device or other-browser checks: not done (verified in headless Chromium via Playwright at 390, 768, and 1440px in light and dark themes).
- Known limitations of the simulation or content: the 1,000-ticket dataset uses two discrete durations (`2 min` and `7 min`) and a fixed deterministic PRNG seed per setting to keep arithmetic transparent and reproducible; real support resolution times vary continuously and include nonsampling errors not modeled here.

## 8. Publication readiness

- **Current status and route:** `draft`. `/learn/mathematics-for-ai/math-06` is gated to `404` in production (`test:production` verified).
- **Production navigation (separate from the lesson route):** `/`, `/studio`, and `/course/chapter-1` through `/course/chapter-12` and `/course/chapter-p1` return `200` in production, while `/course/chapter-m6` returns `404` because `math-06` is still a draft (no published lessons in Chapter M6 yet). While `math-06` remains `draft`, neither the lesson route nor `/course/chapter-m6` is live in production.
- **Needed before publishing or linking:** human content/owner review, optional manual screen-reader pass, and approval to publish `math-06` (which will also make `/course/chapter-m6` live).
- **Publish step (human decision):** a separate PR changing `webStatus` to `published` in `src/lessons/mathematics-for-ai/math-06/meta.json` with `test:production` passing.

## 9. Reviewer handoff

- **Look at first:** `src/lessons/mathematics-for-ai/math-06/Lesson.tsx`, `src/lessons/mathematics-for-ai/math-06/SamplingLab.tsx`, and the three WebP explainer diagrams (`population-vs-sample.webp`, `sampling-error-size.webp`, `sampling-bias.webp`).
- **Questions for the owner:** None; ready for draft review.
