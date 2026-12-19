# TODO & Deferred Product Ideas

Tracked follow-ups for the GenPrimer ecosystem (`www.genprimer.com`, `academy.genprimer.com`, `quiz.genprimer.com`).

---

## 1. Academy Soft Sign-In Nudge (Post-Lesson)

- **Status:** Planned (optional later)
- **Decision (2026-12-19):** **Do not mandate login on Academy.** Keep all lessons open and ungated; keep mandatory Google Sign-In on Quiz only.

### Why Academy stays ungated

1. **Protects SEO & organic traffic:** Google Search Console has 137 discovered Academy pages. A login wall hurts search indexing and causes high bounce rates for visitors arriving from Google Search.
2. **Matches the product promise (*"Build understanding. Then test it."*):** Letting learners experience 1–2 interactive lessons builds trust first; signing in at Quiz to save a score feels earned rather than forced.
3. **Cross-subdomain analytics already works anonymously:** The first-party `gp_vid` cookie (`Domain=.genprimer.com`) tracks anonymous `Landing → Academy Lesson → Lesson Done` journeys and retroactively stitches them to the learner's Firebase `uid` as soon as they sign in at Quiz.

### Proposed UX (Best Middle Ground)

Add a lightweight, dismissible banner after a signed-out learner answers a Knowledge Check or completes a lesson:

> **Sign in with Google to save progress & take the Quiz**

- **Trigger:** Show only when `!user && authConfigured` **and** after a `CHECK_CORRECT_EVENT` (or completing a lesson) in `src/lessons/LessonVisitTracker.tsx` / `src/lessons/Check.tsx`.
- **Dismissal & restraint:**
  - Include a clear `Not now` / `×` dismiss control persisted in `localStorage` (e.g., cooldown of 7 days so returning readers aren't nagged on every lesson).
  - Never block reading, scrolling, or moving to the next lesson.
  - Reuse the existing Google-only sign-in flow (`useAuth().signInWithGoogle()`) and link directly to `https://quiz.genprimer.com` after sign-in if the learner clicks the Quiz CTA.
  - Support light and dark theme tokens (`app/tokens.css`), visible focus, and restrained live-region announcements.
- **How to measure impact:** Compare `lesson_completed → auth_signed_in → quiz_started` conversion rates before and after shipping in `https://quiz.genprimer.com/admin/analytics` (**Learner Funnel** tab).

---

## 2. Other Tracked Follow-Ups

- [ ] **Verify Cloudflare WAF rule hit counts (24–48h after 2026-12-19):** Check Cloudflare **Security → Events** for `Block PHP/WP scanners and audit bots` (Rule ID `2ef2963398f2446bbecaa8ea31d0653f`) to confirm scanner drops (`TLM-Audit-Scanner/2.0`, `l9scan/2.0`, `.php` probes) and zero false positives on legitimate traffic.
- [ ] **Enable live Vercel Web Analytics tab in production:** Create a personal API token at `https://vercel.com/account/tokens` and add it as `VERCEL_API_TOKEN` (Sensitive/Secret, Production & Preview) on the `genprimer-quiz` Vercel project (`VERCEL_TEAM_ID` is already set).
- [ ] **Review & roll out Quiz PR #9 (Grounded LLM Semantic Grading):** Held open intentionally at `https://github.com/murugadossp/genAI-Learner-App-WebApp-quiz/pull/9`. When ready: run live calibration (`node scripts/eval-explain-grader.mjs`), merge, configure `LLM_GRADING_MODE=shadow` → `live`, `LLM_GRADING_PROVIDER=gemini`, `LLM_GRADING_MODEL=gemini-3.5-flash-lite`, and `LLM_GRADING_API_KEY` on `genprimer-quiz`.
