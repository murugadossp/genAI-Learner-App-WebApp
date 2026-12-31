import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, resolve } from "node:path";
import { lessons } from "./lesson-registry.mjs";

const ACADEMY_ORIGIN = "https://academy.genprimer.com";
const MODULE_BASE = {
  "genai-basics": 1000,
  "python-for-ai": 3000,
  "mathematics-for-ai": 4000,
  "rag-advanced": 5000,
};
const VALID_CURRICULUM_TAGS = new Set(["Core", "Deep", "Optional", "Capstone"]);

function parseOutArg(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--out") {
      const value = argv[i + 1];
      if (!value) throw new Error("--out requires a file path");
      return resolve(value);
    }
    if (arg.startsWith("--out=")) {
      const value = arg.slice("--out=".length);
      if (!value) throw new Error("--out requires a file path");
      return resolve(value);
    }
    throw new Error(`Unknown argument: ${arg}`);
  }
  return null;
}

function readSourceCommit() {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], {
      encoding: "utf8",
    }).trim();
  } catch {
    return "unknown";
  }
}

function chapterOrderFromId(chapterId) {
  const match = String(chapterId).match(/(\d+)$/);
  if (!match) {
    throw new Error(`Cannot extract numeric chapterOrder from ${chapterId}`);
  }
  return Number.parseInt(match[1], 10);
}

function nullableText(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function loadLabs() {
  const source = readFileSync("src/labs/labs.ts", "utf8");
  const js = stripTypeScriptTypes(source);
  const encoded = Buffer.from(js, "utf8").toString("base64");
  const mod = await import(`data:text/javascript;base64,${encoded}`);
  if (!Array.isArray(mod.labs)) {
    throw new Error("Expected exported labs array in src/labs/labs.ts");
  }
  return mod.labs;
}

function computeGlobalOrder(moduleName, chapterId, lessonOrder) {
  const base = MODULE_BASE[moduleName];
  if (base === undefined) {
    throw new Error(`Missing MODULE_BASE entry for module ${moduleName}`);
  }
  if (!Number.isInteger(lessonOrder) || lessonOrder < 0 || lessonOrder >= 100) {
    throw new Error(
      `Lesson order ${lessonOrder} in ${moduleName} chapter ${chapterId} is out of range [0, 99]`,
    );
  }
  return base + chapterOrderFromId(chapterId) * 100 + lessonOrder;
}

const outPath = parseOutArg(process.argv.slice(2));
const curriculum = JSON.parse(
  readFileSync("src/data/curriculum/curriculum.json", "utf8"),
);
const lessonBySlug = new Map();
for (const chapter of curriculum.chapters) {
  for (const lesson of chapter.lessons) {
    if (lessonBySlug.has(lesson.slug)) {
      throw new Error(
        `Duplicate lesson slug in curriculum.json: ${lesson.slug}`,
      );
    }
    lessonBySlug.set(lesson.slug, { chapter, lesson });
  }
}

const publishedMeta = lessons().filter(
  (meta) => meta.webStatus === "published",
);
const seenOrders = new Map();
const lessonItemsByKey = new Map();
const items = [];

for (const meta of publishedMeta) {
  // Join curriculum.lesson.slug <-> meta.json.lessonId (meta.json has no slug field).
  const match = lessonBySlug.get(meta.lessonId);
  if (!match) {
    throw new Error(
      `Published lesson ${meta.module}/${meta.lessonId} missing from curriculum.json`,
    );
  }
  const { chapter, lesson } = match;
  if (!VALID_CURRICULUM_TAGS.has(lesson.tag)) {
    throw new Error(
      `Invalid curriculum tag ${JSON.stringify(lesson.tag)} for ${meta.lessonId}`,
    );
  }
  const globalOrder = computeGlobalOrder(meta.module, chapter.id, lesson.order);
  if (seenOrders.has(globalOrder)) {
    throw new Error(
      `Duplicate globalOrder ${globalOrder}: ${seenOrders.get(globalOrder)} and ${meta.module}/${meta.lessonId}`,
    );
  }
  seenOrders.set(globalOrder, `${meta.module}/${meta.lessonId}`);

  const item = {
    id: meta.lessonId,
    kind: "lesson",
    module: meta.module,
    lessonId: meta.lessonId,
    chapterId: String(chapter.id),
    chapterTitle: chapter.title,
    globalOrder,
    curriculumTag: lesson.tag,
    title: lesson.title,
    lessonTitle: lesson.title,
    url: `${ACADEMY_ORIGIN}/learn/${meta.module}/${meta.lessonId}`,
    summary: nullableText(lesson.learner_summary),
    misconception: nullableText(lesson.misconception),
    isStandaloneLab: false,
  };
  lessonItemsByKey.set(`${meta.module}/${meta.lessonId}`, item);
  items.push(item);
}

const labs = await loadLabs();
const seenLabSlugs = new Set();
for (const lab of labs) {
  if (seenLabSlugs.has(lab.slug)) {
    throw new Error(`Duplicate lab slug in src/labs/labs.ts: ${lab.slug}`);
  }
  seenLabSlugs.add(lab.slug);
  const key = `${lab.lesson.module}/${lab.lesson.lessonId}`;
  const backing = lessonItemsByKey.get(key);
  if (!backing) {
    throw new Error(
      `Standalone lab ${lab.slug} references unpublished or missing lesson ${key}`,
    );
  }
  items.push({
    id: lab.slug,
    kind: "lab",
    module: backing.module,
    lessonId: backing.lessonId,
    chapterId: backing.chapterId,
    chapterTitle: backing.chapterTitle,
    globalOrder: backing.globalOrder,
    curriculumTag: backing.curriculumTag,
    title: lab.title,
    lessonTitle: backing.lessonTitle,
    url: `${ACADEMY_ORIGIN}/labs/${lab.slug}`,
    summary: backing.summary,
    misconception: backing.misconception,
    isStandaloneLab: true,
  });
}

items.sort((a, b) => {
  if (a.globalOrder !== b.globalOrder) return a.globalOrder - b.globalOrder;
  if (a.kind !== b.kind) return a.kind === "lab" ? -1 : 1;
  return a.id.localeCompare(b.id);
});

const payload = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  sourceCommit: readSourceCommit(),
  publishedLessonCount: publishedMeta.length,
  labCount: labs.length,
  items,
};
const json = JSON.stringify(payload, null, 2) + "\n";

if (outPath) {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, json, "utf8");
} else {
  process.stdout.write(json);
}
