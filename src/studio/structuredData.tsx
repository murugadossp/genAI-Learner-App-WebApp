import { serializeJsonLd } from "../lib/serializeJsonLd";
import {
  chapterInfo,
  lessonInfo,
  type ChapterRef,
  type LessonRef,
} from "./metadata";
import { ORGANIZATION_URL, SITE_NAME, SITE_URL, shareImagePath } from "./site";

const provider = {
  "@type": "Organization",
  name: SITE_NAME,
  url: ORGANIZATION_URL,
};

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

export function LessonJsonLd(ref: LessonRef) {
  const { title, description, path, chapter } = lessonInfo(ref);
  const url = `${SITE_URL}${path}`;
  const crumbs = [
    { name: "Academy", url: `${SITE_URL}/` },
    { name: chapter.title, url: `${SITE_URL}${chapter.path}` },
    { name: title, url },
  ];
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "LearningResource",
            name: title,
            description,
            url,
            image: `${SITE_URL}${shareImagePath(path)}`,
            learningResourceType: "Interactive lesson",
            inLanguage: "en",
            isAccessibleForFree: true,
            provider,
            isPartOf: {
              "@type": "Course",
              name: chapter.title,
              description: chapter.description,
              url: `${SITE_URL}${chapter.path}`,
              provider,
            },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((crumb, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: crumb.name,
              item: crumb.url,
            })),
          },
        ],
      }}
    />
  );
}

export function ChapterJsonLd(ref: ChapterRef) {
  const { title, description, path } = chapterInfo(ref);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Course",
        name: title,
        description,
        url: `${SITE_URL}${path}`,
        image: `${SITE_URL}${shareImagePath(path)}`,
        inLanguage: "en",
        isAccessibleForFree: true,
        provider,
      }}
    />
  );
}
