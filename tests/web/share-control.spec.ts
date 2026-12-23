import { test, expect, type Page } from "@playwright/test";

const LESSON = "/learn/genai-basics/c2-01";
const LESSON_URL = `https://academy.genprimer.com${LESSON}`;

type ShareWindow = Window & { shared: unknown[]; copied: string[] };

// Replaces the browser's share and clipboard functions with recorders.
async function stubSharing(
  page: Page,
  share: "works" | "cancelled" | "missing",
  clipboard: "works" | "blocked" = "works",
) {
  await page.addInitScript(
    ({ share, clipboard }) => {
      const state = window as unknown as ShareWindow;
      state.shared = [];
      state.copied = [];
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value:
          share === "missing"
            ? undefined
            : async (data: unknown) => {
                state.shared.push(data);
                if (share === "cancelled")
                  throw new DOMException("Cancelled", "AbortError");
              },
      });
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            if (clipboard === "blocked") throw new Error("Blocked");
            state.copied.push(text);
          },
        },
      });
      if (clipboard === "blocked") document.execCommand = () => false;
    },
    { share, clipboard },
  );
}

const recorded = (page: Page) =>
  page.evaluate(() => {
    const { shared, copied } = window as unknown as ShareWindow;
    return { shared, copied };
  });

test("share control passes the lesson's canonical link to the share sheet", async ({
  page,
}) => {
  await stubSharing(page, "works");
  await page.goto(`${LESSON}?utm_source=test`);
  await page.getByRole("button", { name: "Share this lesson" }).click();
  await expect
    .poll(() => recorded(page))
    .toEqual({
      shared: [{ title: "What is a token?", url: LESSON_URL }],
      copied: [],
    });
});

test("cancelling the share sheet copies nothing and says nothing", async ({
  page,
}) => {
  await stubSharing(page, "cancelled");
  await page.goto(LESSON);
  await page.getByRole("button", { name: "Share this lesson" }).click();
  await expect.poll(async () => (await recorded(page)).shared.length).toBe(1);
  expect((await recorded(page)).copied).toEqual([]);
  await expect(page.getByText("Link copied.")).toHaveCount(0);
});

test("without a share sheet the link is copied and announced", async ({
  page,
}) => {
  await stubSharing(page, "missing");
  await page.goto(LESSON);
  const button = page.getByRole("button", { name: "Share this lesson" });
  await button.focus();
  await page.keyboard.press("Enter");
  const status = page.getByText("Link copied.");
  await expect(status).toBeVisible();
  await expect(status).toHaveAttribute("aria-live", "polite");
  expect((await recorded(page)).copied).toEqual([LESSON_URL]);
  await expect(button).toBeFocused();
});

test("when copying is blocked the link is shown instead", async ({ page }) => {
  await stubSharing(page, "missing", "blocked");
  await page.goto(LESSON);
  await page.getByRole("button", { name: "Share this lesson" }).click();
  await expect(page.getByText(`Copy this link: ${LESSON_URL}`)).toBeVisible();
});

test("every lesson layout has one share control", async ({ page }) => {
  for (const path of [
    "/learn/genai-basics/c1-01",
    "/learn/genai-basics/c2-02",
    "/learn/python-for-ai/p1-01",
    "/learn/mathematics-for-ai/math-01",
    "/learn/rag-advanced/ra-14",
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("button", { name: "Share this lesson" }),
    ).toHaveCount(1);
  }
});
