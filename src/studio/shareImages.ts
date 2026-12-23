import webLessons from "../data/web-lessons.json";
import { labs, labPath } from "../labs/labs";
import { lessonInfo } from "./metadata";

export type ShareImage = {
  label: string;
  title: string;
  text?: string;
  chapter?: string;
};

// Share images by page path. web-lessons.json leaves drafts out of production
// builds, so a draft lesson, or a chapter with only drafts, has no entry there.
export const shareImages = new Map<string, ShareImage>();

for (const lesson of webLessons) {
  const { title, path, summary, chapter } = lessonInfo(lesson);
  shareImages.set(path, {
    label: "INTERACTIVE LESSON",
    title,
    text: summary,
    chapter: chapter.title,
  });
  shareImages.set(chapter.path, {
    label: "LEARNING PATH",
    title: chapter.title,
    text: chapter.description,
  });
}
for (const lab of labs) {
  shareImages.set(labPath(lab), {
    label: "INTERACTIVE LAB",
    title: lab.title,
    text: lab.description,
    chapter: lessonInfo(lab.lesson).chapter.title,
  });
}
