import ChapterPage from "./ChapterPage";

export const DEFAULT_CHAPTER_ID = 2;
export const DEFAULT_MODULE = "genai-basics";

export type CourseProps = {
  chapterId?: number | string;
  module?: string;
};

export default function Course({
  chapterId = DEFAULT_CHAPTER_ID,
  module = DEFAULT_MODULE,
}: CourseProps = {}) {
  return <ChapterPage chapterId={chapterId} module={module} />;
}
