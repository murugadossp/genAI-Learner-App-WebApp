# AGENTS.md

Guidance for AI coding agents working in this repository. `CLAUDE.md` imports this file, so keep it the single source of truth.

## What this repo is

The GenAI Learner web app: a Next.js 16 (App Router) + strict TypeScript learning studio with interactive lessons. `mockups/` is the original static design reference, not app source. Curriculum identity comes from the separate content repo (`genAI-Learner-App`); web lessons are authored independently of the mobile apps.

## Commands

- `npm ci`: install.
- `npm run dev`: dev server at http://localhost:3000 (runs `check-curriculum` and `prepare-routes` first). Use the npm scripts, not `next` directly.
- `npm run format:check`: Prettier check (`src`, `scripts/*.mjs`, `tests/web/*.ts`, `app/layout.tsx`, `app/labs`, `app/share-image`, `playwright.config.ts`). Fix with `npx prettier --write <file>`.
- `npm run typecheck`: curriculum check plus `tsc --noEmit` (strict).
- `npm test`: mockup tests, production build, Playwright (`tests/web/*.spec.ts`) and `test:production`. This is what CI runs after `format:check`.
- `npm run test:production`: builds in a temp copy with `APP_ENV=production` and checks that draft lessons return 404 and published ones 200.

Run `format:check` and `typecheck` before opening a PR. New code must be Prettier-formatted or CI fails.

## Layout

- `src/lessons/<module>/<lessonId>/`: one lesson (`Lesson.tsx`, `meta.json`, optional client components). Shared `src/lessons/LessonFrame.tsx` and `Check.tsx`.
- `src/studio/`: landing, studio, course pages and `data.ts`.
- `src/labs/` and `app/labs/<slug>/page.tsx`: standalone, shareable pages around a lesson's lab component (import it from the lesson; do not copy it). These page files are hand-written and committed.
- `app/share-image/[...path]/route.tsx`: draws the share image of every lesson, chapter and lab at build time, from `src/studio/shareImages.ts`.
- `src/data/curriculum/`: read-only snapshot of the content repo (`curriculum.json`, `module_registry.json`, `source.json`). Refresh with `scripts/sync-curriculum.py`; do not edit by hand.
- `scripts/`: `lesson-registry.mjs` (reads and validates every `meta.json`), `prepare-routes.mjs` (generates `app/**/page.tsx`), `check-curriculum.mjs`, `test-production-gating.mjs`.
- `app/`: layout and CSS (`tokens.css`, `studio.css`). Route `page.tsx` files for home, studio, course and learn are generated and gitignored. Never edit them.
- `tests/web/`: Playwright specs. `tests/*.test.mjs`: mockup tests.
- `docs/`: `plans/web-implementation-plan.md`, `decisions/001-web-architecture.md`, `design/` (tokens, themes, review checklist).
- `skills/`: reusable agent skills (see below). `.claude/skills` and `.agents/skills` link to it, and `.claude/commands/` holds slash commands.
- `docs/lesson-reports/`: one report per lesson (`<module>/<lessonId>.md`).

## Conventions

- `meta.json` fields: `module`, `lessonId`, `title`, `webStatus` (`draft` or `published`), `sections[]` (`id`, `title`, unique ids matching rendered section ids). `module` and `lessonId` must match the folder names and the registry slug pattern, and the lesson must exist in the curriculum snapshot.
- New lessons start as `draft`. Only change `webStatus` to `published` when the user asks; publishing goes through a PR and `test:production`.
- Lesson images are WebP. New lessons use WebP. When a lesson's images are modified, convert that lesson's JPEG or PNG images to WebP and update their references and tests. Shipped images in lessons that are not modified stay as they are. The conversion script is in `skills/write-web-lesson/scripts/to_webp.py`.
- `Check` props: `question`, `options`, `correct` (index), `explanation`, `wrongFeedback` (array indexed by option), optional `id`, `title`. Vary the correct answer's position.
- Use `next/link` for internal links, semantic theme tokens (`app/tokens.css`) and visible focus. Keep live regions restrained and support light and dark themes.
- `LessonFrame` accepts `chapter` (`{ label, href }`), `chapterLabel`, `courseHref`, and `courseLabel` (defaulting to "How GenAI works" and `/course`). `src/studio/Course.tsx` delegates to `ChapterPage` with optional `chapterId` and `module` props (defaulting to chapter `2` and `genai-basics`); chapter course routes (`/course/chapter-*`) are generated from the curriculum by `scripts/prepare-routes.mjs`.

## Boundaries

- Do not merge, mark a PR ready, publish or deploy without the user's instruction. Pushing is allowed only where a workflow says so: the lesson commands push their own `lessons/<lessonId>` branch and open a draft PR, and `/vercel-deploy` pushes its own `publish/*` branch, merges it after green CI and deploys to production. Otherwise do not push without being asked.
- Do not copy content between lessons or from mobile lesson files.
- Do not commit generated route files, `node_modules` or secrets.
- New curriculum content authoring and syncing are deferred until other components in the main app are completed.

## Skills and commands

Reusable skills live in `skills/<name>/SKILL.md`. Read the relevant one before the task it covers. Claude Code finds them through the `.claude/skills` link and Codex through `.agents/skills`; other tools can read the files directly. A separately installed global copy of a skill can be older than this one, so prefer the repo copy.

- `skills/write-web-lesson`: plan, build, verify and report on an interactive web lesson from a curriculum module and lesson ID. The report template is `skills/write-web-lesson/references/report-template.md`; save each report to `docs/lesson-reports/<module>/<lessonId>.md`.
- `skills/vercel-deploy`: sync the latest `main`, optionally publish named lessons through a PR, merge, deploy to Vercel production and verify it live.

Authoring and review are done by these skills and their slash commands. There are no separate shell scripts for them.

Slash commands (`.claude/commands/`):

- `/vercel-deploy [--publish <lessonId,...>]`: autonomous release of the latest `main` to production, with a final report.
- `/write-web-lesson <module> <lessonId>`: author a lesson as a draft with its report, in its own worktree (`../genai-learner-<lessonId>`, branch `lessons/<lessonId>`), and open a draft PR.
- `/review-web-lesson <module> <lessonId>` or `<PR number>`: read-only review in the lesson's worktree (or a detached review worktree); returns findings in chat and posts to the PR only with `--post` or an explicit request.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
