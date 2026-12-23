import type { MetadataRoute } from "next";
import webLessons from "../src/data/web-lessons.json";
import { labPath, labs } from "../src/labs/labs";
import { SITE_URL } from "../src/studio/metadata";
import { publishedChapters } from "../src/studio/publishedChapters";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/studio`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const chapterEntries: MetadataRoute.Sitemap = publishedChapters.map(
    (chapter) => ({
      url: `${SITE_URL}${chapter.href}`,
      changeFrequency: "weekly",
      priority: 0.8,
    }),
  );

  const labEntries: MetadataRoute.Sitemap = labs.map((lab) => ({
    url: `${SITE_URL}${labPath(lab)}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Only include published lessons so drafts never appear in sitemap.xml,
  // regardless of build environment.
  const lessonEntries: MetadataRoute.Sitemap = webLessons
    .filter((lesson) => lesson.webStatus === "published")
    .map((lesson) => ({
      url: `${SITE_URL}/learn/${lesson.module}/${lesson.lessonId}`,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...staticRoutes, ...chapterEntries, ...labEntries, ...lessonEntries];
}
