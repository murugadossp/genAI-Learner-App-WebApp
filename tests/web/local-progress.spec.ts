import { test, expect, type Page } from "@playwright/test";
import { publishedChapters } from "../../src/studio/publishedChapters";

const TOTAL_PUBLISHED_LESSONS = publishedChapters.reduce(
  (sum, chapter) => sum + chapter.lessonCount,
  0,
);

async function waitForLessonVisitRecorded(page: Page, href: string) {
  await expect
    .poll(() =>
      page.evaluate(
        () => localStorage.getItem("genai-learner-progress-v1") ?? "",
      ),
    )
    .toContain(href);
}

test("first-time visitor on /studio sees recommended starting point without demo copy", async ({
  page,
}) => {
  await page.goto("/studio");
  const resume = page.locator(".resume");
  await expect(resume).toContainText("Recommended starting point");
  await expect(resume).not.toContainText(/demo progress/i);
  await expect(page.locator("body")).not.toContainText(/Demo workspace/i);
  await expect(
    page.getByRole("button", { name: "In progress", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Reset progress", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: "Overall progress" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Saved lessons" }),
  ).toHaveCount(0);
});

test("visiting a lesson updates the studio resume card and sidebar count across reloads", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  await expect(
    page.getByRole("heading", { level: 1, name: "Vectors and similarity" }),
  ).toBeVisible();
  await waitForLessonVisitRecorded(page, "/learn/mathematics-for-ai/math-01");

  await page.goto("/studio");
  const resume = page.locator(".resume");
  await expect(resume).toContainText("Continue learning · Mathematics for AI");
  await expect(
    resume.getByRole("heading", { level: 2, name: "Vectors and similarity" }),
  ).toBeVisible();
  await expect(
    resume.locator('a.button[href="/learn/mathematics-for-ai/math-01"]'),
  ).toBeVisible();
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "1 lesson explored",
  );
  await expect(
    page.locator('a.card[href="/course/mathematics-for-ai"] .card-progress'),
  ).toContainText("1 explored");

  await page.reload();
  await expect(
    resume.getByRole("heading", { level: 2, name: "Vectors and similarity" }),
  ).toBeVisible();
  await expect(
    resume.locator('a.button[href="/learn/mathematics-for-ai/math-01"]'),
  ).toBeVisible();
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "1 lesson explored",
  );
  await expect(
    page.locator('a.card[href="/course/mathematics-for-ai"] .card-progress'),
  ).toContainText("1 explored");
});

test("chapter course page marks visited lessons as Explored", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  await expect(
    page.getByRole("heading", { level: 1, name: "Vectors and similarity" }),
  ).toBeVisible();
  await waitForLessonVisitRecorded(page, "/learn/mathematics-for-ai/math-01");

  await page.goto("/course/mathematics-for-ai");
  const math01Row = page.locator(
    'a.lesson-row[href="/learn/mathematics-for-ai/math-01"]',
  );
  await expect(math01Row).toBeVisible();
  await expect(math01Row).toContainText("Explored");
});

test("answering a knowledge check correctly marks the lesson completed and distinguishes Explored vs Completed", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  const toggle = page.locator(".lesson-complete-toggle");
  await expect(toggle).toHaveText("Mark complete");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");

  const checkSection = page.locator(".knowledge-check").first();
  await checkSection.getByLabel(/Only the dot-product ranking flips/).check();
  await checkSection.getByRole("button", { name: /Check answer/ }).click();

  await expect(toggle).toHaveText("✓ Completed");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  // Visit a second lesson without completing it.
  await page.goto("/learn/mathematics-for-ai/math-02");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await waitForLessonVisitRecorded(page, "/learn/mathematics-for-ai/math-02");

  await page.goto("/course/mathematics-for-ai");
  const math01Row = page.locator(
    'a.lesson-row[href="/learn/mathematics-for-ai/math-01"]',
  );
  const math02Row = page.locator(
    'a.lesson-row[href="/learn/mathematics-for-ai/math-02"]',
  );
  await expect(math01Row.locator(".pill.completed")).toContainText("Completed");
  await expect(math02Row.locator(".pill.explored")).toHaveText("Explored");

  await page.goto("/studio");
  const mathCardProgress = page.locator(
    'a.card[href="/course/mathematics-for-ai"] .card-progress',
  );
  await expect(mathCardProgress.locator(".pill.completed")).toContainText(
    "1 completed",
  );
  await expect(mathCardProgress.locator(".pill.explored")).toContainText(
    "2 explored",
  );
  await expect(page.locator(".sidebar-note")).toContainText(
    "2 lessons explored",
  );
  await expect(page.locator(".sidebar-note")).toContainText("1 completed");
});

test("lesson footer Mark complete button toggles completion and persists across reload", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-02");
  const toggle = page.locator(".lesson-complete-toggle");
  await expect(toggle).toHaveText("Mark complete");

  await toggle.click();
  await expect(toggle).toHaveText("✓ Completed");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(toggle).toHaveText("✓ Completed");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  await toggle.click();
  await expect(toggle).toHaveText("Mark complete");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");

  await page.goto("/course/mathematics-for-ai");
  const math02Row = page.locator(
    'a.lesson-row[href="/learn/mathematics-for-ai/math-02"]',
  );
  await expect(math02Row.locator(".pill.explored")).toHaveText("Explored");
  await expect(math02Row.locator(".pill.completed")).toHaveCount(0);
});

test("Studio In progress filter narrows to explored paths and reset progress supports cancel and confirm", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  await expect(
    page.getByRole("heading", { level: 1, name: "Vectors and similarity" }),
  ).toBeVisible();
  await waitForLessonVisitRecorded(page, "/learn/mathematics-for-ai/math-01");

  await page.goto("/studio");
  const inProgressBtn = page.getByRole("button", {
    name: "In progress",
    exact: true,
  });
  await expect(inProgressBtn).toBeVisible();
  await inProgressBtn.click();
  await expect(inProgressBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".grid a.card")).toHaveCount(1);
  await expect(
    page.locator('a.card[href="/course/mathematics-for-ai"]'),
  ).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveText("1 path match");

  // Cancel reset preserves progress.
  await page
    .getByRole("button", { name: "Reset progress", exact: true })
    .click();
  await expect(page.locator(".reset-confirm")).toContainText("Reset progress?");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "1 lesson explored",
  );
  await expect(page.locator(".grid a.card")).toHaveCount(1);

  // Confirm reset clears local progress and restores default Studio state.
  await page
    .getByRole("button", { name: "Reset progress", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm reset", exact: true })
    .click();
  await expect(page.locator(".resume")).toContainText(
    "Recommended starting point",
  );
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "Saved on this device",
  );
  await expect(inProgressBtn).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Reset progress", exact: true }),
  ).toHaveCount(0);

  await page.reload();
  await expect(page.locator(".resume")).toContainText(
    "Recommended starting point",
  );
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "Saved on this device",
  );
});

test("legacy v1 progress payload without completed field loads cleanly", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "genai-learner-progress-v1",
      JSON.stringify({
        lastLesson: {
          href: "/learn/mathematics-for-ai/math-01",
          title: "Vectors and similarity",
          number: "01",
          chapterLabel: "Mathematics for AI",
          chapterHref: "/course/mathematics-for-ai",
          visitedAt: 1700000000000,
        },
        visited: {
          "/learn/mathematics-for-ai/math-01": {
            href: "/learn/mathematics-for-ai/math-01",
            title: "Vectors and similarity",
            number: "01",
            chapterLabel: "Mathematics for AI",
            chapterHref: "/course/mathematics-for-ai",
            visitedAt: 1700000000000,
          },
        },
      }),
    );
  });

  await page.goto("/studio");
  await expect(page.locator(".resume")).toContainText(
    "Continue learning · Mathematics for AI",
  );
  await expect(page.locator(".sidebar-note .pill")).toHaveText(
    "1 lesson explored",
  );
  await expect(
    page.getByRole("region", { name: "Overall progress" }),
  ).toContainText(`0 of ${TOTAL_PUBLISHED_LESSONS} lessons completed`);
  await expect(
    page.getByRole("heading", { name: "Saved lessons" }),
  ).toHaveCount(0);
});

test("bookmarking a lesson persists across reloads, appears in Studio Saved lessons, can be removed, and resets cleanly", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  const saveBtn = page.getByRole("button", { name: "Save", exact: true });
  await expect(saveBtn).toBeVisible();
  await expect(saveBtn).toHaveAttribute("aria-pressed", "false");

  await saveBtn.click();
  const savedBtn = page.getByRole("button", { name: "★ Saved", exact: true });
  await expect(savedBtn).toBeVisible();
  await expect(savedBtn).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(savedBtn).toBeVisible();
  await expect(savedBtn).toHaveAttribute("aria-pressed", "true");

  await page.goto("/studio");
  const savedSection = page.getByRole("region", { name: "Saved lessons" });
  await expect(savedSection).toBeVisible();
  const savedLink = savedSection.locator(
    'a[href="/learn/mathematics-for-ai/math-01"]',
  );
  await expect(savedLink).toContainText("Vectors and similarity");
  await expect(savedLink).toContainText("Mathematics for AI");

  // Removing bookmark from Studio hides the Saved lessons section.
  await savedSection
    .getByRole("button", {
      name: "Remove Vectors and similarity from saved lessons",
    })
    .click();
  await expect(savedSection).toHaveCount(0);

  // Re-bookmark from the lesson footer and verify Reset progress clears bookmarks too.
  await page.goto("/learn/mathematics-for-ai/math-01");
  await expect(
    page.getByRole("button", { name: "Save", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "★ Saved", exact: true }),
  ).toBeVisible();

  await page.goto("/studio");
  await expect(savedSection).toBeVisible();
  await page
    .getByRole("button", { name: "Reset progress", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm reset", exact: true })
    .click();
  await expect(savedSection).toHaveCount(0);

  await page.goto("/learn/mathematics-for-ai/math-01");
  await expect(
    page.getByRole("button", { name: "Save", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("overall progress bar and chapter card progress bar update when lessons are explored and completed", async ({
  page,
}) => {
  await page.goto("/learn/mathematics-for-ai/math-01");
  await waitForLessonVisitRecorded(page, "/learn/mathematics-for-ai/math-01");

  await page.goto("/studio");
  const overall = page.getByRole("region", { name: "Overall progress" });
  await expect(overall).toBeVisible();
  await expect(overall).toContainText(
    `0 of ${TOTAL_PUBLISHED_LESSONS} lessons completed`,
  );
  await expect(overall).toContainText("1 lesson explored");
  const overallBar = overall.getByRole("progressbar", {
    name: "Overall lesson completion",
  });
  await expect(overallBar).toHaveAttribute("aria-valuenow", "0");
  await expect(overallBar).toHaveAttribute(
    "aria-valuemax",
    String(TOTAL_PUBLISHED_LESSONS),
  );

  const mathCardBar = page
    .locator('a.card[href="/course/mathematics-for-ai"] .card-progress')
    .getByRole("progressbar");
  await expect(mathCardBar).toHaveAttribute("aria-valuenow", "0");
  await expect(mathCardBar).toHaveAttribute("aria-valuemax", "8");

  // Complete the lesson and verify both progress bars update.
  await page.goto("/learn/mathematics-for-ai/math-01");
  await page.locator(".lesson-complete-toggle").click();
  await expect(page.locator(".lesson-complete-toggle")).toHaveText(
    "✓ Completed",
  );

  await page.goto("/studio");
  await expect(overall).toContainText(
    `1 of ${TOTAL_PUBLISHED_LESSONS} lessons completed`,
  );
  await expect(overallBar).toHaveAttribute("aria-valuenow", "1");
  await expect(mathCardBar).toHaveAttribute("aria-valuenow", "1");
});
