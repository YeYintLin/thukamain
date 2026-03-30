import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { searchBook } from "../utils/searchBook.js";
import { generateAIExplanation } from "./ai_generate.js";
import Knowledge from "../models/knowledge.js";

const bookCache = new Map();
const myanmarDigits = "၀၁၂၃၄၅၆၇၈၉";

function normalizeForMatch(text) {
  if (!text) return "";
  return text
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[၀-၉]/g, d => String(myanmarDigits.indexOf(d)));
}

async function loadBookData(filePath) {
  try {
    const stats = await fs.promises.stat(filePath);
    const cache = bookCache.get(filePath);
    if (cache && cache.mtimeMs === stats.mtimeMs) {
      return cache.data;
    }

    const raw = await fs.promises.readFile(filePath, "utf-8");
    const json = JSON.parse(raw.replace(/^\uFEFF/, ""));
    bookCache.set(filePath, { data: json, mtimeMs: stats.mtimeMs });
    return json;
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.error("Failed to load book JSON:", err);
    }
    return null;
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function handleAI({ grade, subject, message, systemPrompt, temperature, restrictions }) {
  console.log("User input:", message);
  console.log("Grade:", grade, "Subject:", subject);

  // =========================
  // Validation
  // =========================
  if (!grade || !subject) {
    return {
      reply: { text: "Please select a grade and subject first.", videos: [] },
      reply_en: { text: "Please select a grade and subject first.", videos: [] }
    };
  }

  // =========================
  // Load book JSON safely
  // =========================
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const dataRoot = path.resolve(__dirname, "..", "data");
  const filePath = path.join(dataRoot, grade, `${subject}.json`);

  const bookData = await loadBookData(filePath);

  // =========================
  // Search book content
  // =========================
  let hit;
  if (bookData) {
    hit = searchBook(message, bookData);
  }

  // =========================
  // Load teacher knowledge (MongoDB)
  // =========================
  let teacherNotes = [];
  try {
    const escapeForRegex = str => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const gradeFilter = new RegExp(`^${escapeForRegex(grade)}$`, "i");
    const subjectFilter = new RegExp(`^${escapeForRegex(subject)}$`, "i");

    const items = await Knowledge.find({ grade: gradeFilter, subject: subjectFilter })
      .sort({ createdAt: -1 })
      .lean();
    const normalizedMessage = normalizeForMatch(message);

    let chapterCandidates = [];
    if (hit) {
      chapterCandidates = [
        hit.lesson_id?.toString(),
        hit.title_en,
        hit.title_my
      ].map(normalizeForMatch).filter(Boolean);
    }

    const matchedNotes = items.filter(item => {
      const chapter = normalizeForMatch(item.chapter);
      if (!chapter) return true;
      if (chapterCandidates.includes(chapter)) return true;
      if (normalizedMessage.includes(chapter)) return true;
      return false;
    });

    if (matchedNotes.length) {
      teacherNotes = matchedNotes.slice(0, 5);
    } else {
      teacherNotes = items.slice(0, 5);
    }
  } catch (err) {
    console.error("Failed to load teacher knowledge:", err);
  }

  const formatTeacherNotes = items => {
    if (!items.length) return "";
    return items.map(item => {
      const title = item.title ? `(${item.title}) ` : "";
      const chapter = item.chapter ? `[${item.chapter}] ` : "";
      const text = (item.text || item.fileText || "").trim();
      return `${chapter}${title}${text}`;
    }).filter(Boolean).join("\n\n");
  };

  const teacherNotesText = formatTeacherNotes(teacherNotes);

  // If a direct hit in book
  // =========================
  // Find related lessons
  // =========================
  let relatedLessons = [];
  if (bookData?.table_of_contents) {
    relatedLessons = bookData.table_of_contents.filter(
      l =>
        message.toLowerCase().includes(l.title_en?.toLowerCase()) ||
        message.toLowerCase().includes(l.title_my)
    );
  }

  const uniqueLessonIds = new Set();
  const lessonsForAI = [];
  if (hit) {
    if (hit.lesson_id) uniqueLessonIds.add(hit.lesson_id);
    lessonsForAI.push(hit);
  }
  for (const lesson of relatedLessons) {
    if (lesson.lesson_id && uniqueLessonIds.has(lesson.lesson_id)) {
      continue;
    }
    if (lesson.lesson_id) {
      uniqueLessonIds.add(lesson.lesson_id);
    }
    lessonsForAI.push(lesson);
  }

  const lessonReferenceTextMy = hit
    ? `${hit.title_my}${hit.page ? ` (Page ${hit.page})` : ""}\n${hit.about?.description_my || ""}`.trim()
    : "";
  const lessonReferenceTextEn = hit
    ? `${hit.title_en}${hit.page ? ` (Page ${hit.page})` : ""}\n${hit.about?.description_en || ""}`.trim()
    : "";

  // =========================
  // Call AI with context if no exact hit
  // =========================
  const aiReply = await generateAIExplanation({
    grade,
    subject,
    message,
    relatedLessons: lessonsForAI, // pass related lessons to AI for smarter explanation
    additionalKnowledge: teacherNotesText,
    systemPrompt,
    temperature,
    restrictions
  });

  // Format related lessons in reply
  const relatedLessonsTextMy = lessonsForAI.length
    ? "\n\nRelated lessons:\n" + lessonsForAI.map(l => `${l.title_my || l.title_en || "Lesson"} (Page ${l.page || "?"})`).join("\n")
    : "";
  const relatedLessonsTextEn = lessonsForAI.length
    ? "\n\nRelated lessons:\n" + lessonsForAI.map(l => `${l.title_en || l.title_my || "Lesson"} (Page ${l.page || "?"})`).join("\n")
    : "";

  const videos = lessonsForAI.flatMap(l => l.videos || []);

  const formatVideos = vids => {
    if (!vids.length) return "";
    return "Video links:\n" + vids.map(v => v.title || v.url || "Video").join("\n");
  };

  const buildResponseText = (aiText, lessonRef, lessonRel, teacherNotes, videosText) => {
    return [
      lessonRef && `Lesson reference:\n${lessonRef}`,
      teacherNotes && `Teacher Notes:\n${teacherNotes}`,
      lessonRel && (!lessonRef ? lessonRel : ""), // already includes header if needed
      videosText,
      aiText
    ].filter(Boolean).join("\n\n");
  };

  const videosText = formatVideos(videos);
  const englishResponseText = buildResponseText(
    aiReply.en,
    lessonReferenceTextEn,
    relatedLessonsTextEn,
    teacherNotesText,
    videosText
  );

  const myanmarResponseText = buildResponseText(
    aiReply.my,
    lessonReferenceTextMy,
    relatedLessonsTextMy,
    teacherNotesText,
    videosText
  );

  const reply = {
    text: myanmarResponseText,
    videos
  };

  const reply_en = {
    text: englishResponseText,
    videos
  };

  return { reply, reply_en };
}
