import { test, expect } from "@playwright/test";
import { guidedTracks } from "../../src/studio/tracks";

test("guided learning tracks render on /studio with valid chapter links and progress bars", async ({
  page,
  request,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));

  await page.goto("/studio");

  const section = page.getByRole("region", { name: "Guided learning tracks" });
  await expect(section).toBeVisible();

  const cards = section.locator("[data-track-id]");
  await expect(cards).toHaveCount(3);

  const uniqueHrefs = new Set<string>();
  for (const track of guidedTracks) {
    const card = section.locator(`[data-track-id="${track.id}"]`);
    await expect(card).toBeVisible();
    await expect(
      card.getByRole("heading", { level: 3, name: track.title }),
    ).toBeVisible();
    await expect(card).toContainText(track.audience);
    await expect(card).toContainText(`${track.chapters.length} chapters`);
    await expect(card).toContainText(`0 of ${track.totalLessons} lessons`);

    const progressBar = card.getByRole("progressbar", {
      name: `${track.title} progress`,
    });
    await expect(progressBar).toHaveAttribute("aria-valuenow", "0");
    await expect(progressBar).toHaveAttribute(
      "aria-valuemax",
      String(track.totalLessons),
    );

    const chapterList = card.getByRole("list", {
      name: `${track.title} chapters`,
    });
    const links = chapterList.locator("a");
    await expect(links).toHaveCount(track.chapters.length);
    for (const chapter of track.chapters) {
      await expect(
        chapterList.locator(`a[href="${chapter.href}"]`),
      ).toHaveCount(1);
      uniqueHrefs.add(chapter.href);
    }

    // Primary CTA links to the first incomplete chapter in the track.
    await expect(
      card.locator(`a[href="${track.chapters[0].href}"]`).last(),
    ).toContainText(`Start: ${track.chapters[0].shortLabel}`);
  }

  for (const href of uniqueHrefs) {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
  }

  expect(consoleErrors).toEqual([]);
});

test("completing a lesson updates the relevant guided track progress counter", async ({
  page,
}) => {
  const productionTrack = guidedTracks.find(
    (track) => track.id === "production-applied-ai",
  );
  expect(productionTrack).toBeDefined();

  // Complete a lesson in Mathematics for AI (part of Production & Applied AI track).
  await page.goto("/learn/mathematics-for-ai/math-01");
  const toggle = page.locator(".lesson-complete-toggle");
  await toggle.click();
  await expect(toggle).toHaveText("✓ Completed");

  await page.goto("/studio");
  const card = page.locator('[data-track-id="production-applied-ai"]');
  await expect(card).toContainText(
    `1 of ${productionTrack!.totalLessons} lessons`,
  );
  const progressBar = card.getByRole("progressbar", {
    name: "Production & Applied AI progress",
  });
  await expect(progressBar).toHaveAttribute("aria-valuenow", "1");

  // Other tracks that do not contain Mathematics for AI remain at 0.
  const foundationsBar = page
    .locator('[data-track-id="ai-foundations"]')
    .getByRole("progressbar", { name: "AI Foundations progress" });
  await expect(foundationsBar).toHaveAttribute("aria-valuenow", "0");
});

test("Share progress opens an accessible dialog, copies summary, exports PNG, and closes on Escape", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));

  // Seed one completed lesson so milestone values are non-zero.
  await page.goto("/learn/mathematics-for-ai/math-01");
  await page.locator(".lesson-complete-toggle").click();
  await expect(page.locator(".lesson-complete-toggle")).toHaveText(
    "✓ Completed",
  );

  await page.goto("/studio");

  const shareTrigger = page.getByRole("button", {
    name: "Share progress",
    exact: true,
  });
  await expect(shareTrigger).toBeVisible();
  await shareTrigger.click();

  const dialog = page.getByRole("dialog", { name: "Share your progress" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("GenPrimer Academy");
  await expect(dialog).toContainText("academy.genprimer.com");
  await expect(dialog).toContainText(/1 of \d+ lessons completed/);
  await expect(dialog).toContainText("Production & Applied AI");

  // Copy summary shows accessible copied feedback.
  const copyBtn = dialog.getByRole("button", { name: "Copy summary" });
  await copyBtn.click();
  await expect(dialog.getByRole("button", { name: "Copied" })).toBeVisible();
  await expect(dialog).toContainText("Copied summary to clipboard");

  // Download card (PNG) triggers a client-side PNG download.
  const downloadPromise = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Download card (PNG)" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("genprimer-academy-progress.png");

  // Escape closes the dialog cleanly and restores focus to trigger.
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(shareTrigger).toBeFocused();

  expect(consoleErrors).toEqual([]);
});

test("guided tracks and share progress have clean layout on desktop and mobile without console errors", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));

  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/studio");
    await expect(
      page.getByRole("region", { name: "Guided learning tracks" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Share progress", exact: true }),
    ).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(
      overflow,
      `viewport ${viewport.width}x${viewport.height}`,
    ).toBeLessThanOrEqual(0);
  }

  expect(consoleErrors).toEqual([]);
});
