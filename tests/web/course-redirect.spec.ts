import { test, expect } from "@playwright/test";
import Course, {
  DEFAULT_CHAPTER_ID,
  DEFAULT_MODULE,
} from "../../src/studio/Course";
import ChapterPage, { buildChapterCopy } from "../../src/studio/ChapterPage";

test("/course permanently redirects to the chapter 2 course page", async ({
  request,
}) => {
  const response = await request.get("/course", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers()["location"]).toBe("/course/chapter-2");
});

test("/course/chapter-2 renders the chapter page", async ({ page }) => {
  await page.goto("/course/chapter-2");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("Course defaults to Chapter 2 in genai-basics and forwards custom chapter/module props", () => {
  const defaultElement = Course();
  expect(defaultElement.type).toBe(ChapterPage);
  expect(defaultElement.props).toEqual({
    chapterId: DEFAULT_CHAPTER_ID,
    module: DEFAULT_MODULE,
  });

  const customElement = Course({ chapterId: "P1", module: "python-for-ai" });
  expect(customElement.type).toBe(ChapterPage);
  expect(customElement.props).toEqual({
    chapterId: "P1",
    module: "python-for-ai",
  });
});

test("buildChapterCopy builds curriculum-driven copy for default and other modules", () => {
  const chapter2 = buildChapterCopy({
    chapterId: DEFAULT_CHAPTER_ID,
    module: DEFAULT_MODULE,
  });
  expect(chapter2.chapterId).toBe(2);
  expect(chapter2.eyebrow).toBe("GenAI Basics / Chapter 2");
  expect(chapter2.asideTitle).toBe("A peek inside the model");
  expect(chapter2.startHref).toBe("/learn/genai-basics/c2-01");

  const chapter2FromString = buildChapterCopy({
    chapterId: "2",
    module: DEFAULT_MODULE,
  });
  expect(chapter2FromString).toEqual(chapter2);

  const pythonChapter = buildChapterCopy({
    chapterId: "P1",
    module: "python-for-ai",
  });
  expect(pythonChapter.chapterId).toBe("P1");
  expect(pythonChapter.eyebrow).toBe("Python for AI / Chapter P1");
  expect(pythonChapter.icon).toBe("{ }");
  expect(pythonChapter.startHref).toBe("/learn/python-for-ai/p1-01");

  const mathCourse = buildChapterCopy({
    module: "mathematics-for-ai",
  });
  expect(mathCourse.title).toBe("Mathematics for AI");
  expect(mathCourse.icon).toBe("∑");
  expect(mathCourse.lessons).toHaveLength(8);
  expect(mathCourse.startHref).toBe("/learn/mathematics-for-ai/math-01");
});
