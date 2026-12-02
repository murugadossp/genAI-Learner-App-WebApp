import curriculum from "../data/curriculum/curriculum.json";
import webLessons from "../data/web-lessons.json";

export type PublishedChapter = {
  id: string;
  title: string;
  purpose?: string;
  module: string;
  lessonCount: number;
  href: string;
};

// Every curriculum chapter with at least one published web lesson, in
// curriculum order. The Studio cards and the chapter routes both come from
// the same curriculum and web-lessons data, so they cannot drift apart.
export const publishedChapters: PublishedChapter[] =
  curriculum.chapters.flatMap((chapter) => {
    const published = chapter.lessons.flatMap((lesson) =>
      webLessons.filter(
        (webLesson) =>
          webLesson.lessonId === lesson.slug &&
          webLesson.webStatus === "published",
      ),
    );
    if (published.length === 0) return [];
    return [
      {
        id: String(chapter.id),
        title: chapter.title,
        purpose: (chapter as { purpose?: string }).purpose,
        module: published[0].module,
        lessonCount: published.length,
        href: `/course/chapter-${String(chapter.id).toLowerCase()}`,
      },
    ];
  });
