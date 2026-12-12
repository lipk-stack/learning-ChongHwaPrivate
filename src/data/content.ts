import type { KnowledgeCheck, LanguageCode, Lesson, Module, Subject } from '../types';
import { defaultPrompt } from './factory';
import syllabusRegistry from '../content/syllabus.json';

/**
 * Loads the daily-topped-up content in src/content/junior-one/*.json and merges it into the
 * TypeScript curriculum. New questions, lessons and modules appear in the app without code
 * changes. The format and the daily routine are documented in docs/CONTENT_TOPUP.md and are
 * checked by scripts/validate-content.mjs before anything is committed.
 */

export interface ContentQuestion {
  id: string;
  lessonId: string;
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
  difficulty: 1 | 2 | 3;
  syllabus: string[];
  addedOn: string;
}

export interface ContentLesson {
  id: string;
  moduleId: string;
  title: string;
  summary: string;
  points: string[];
  terms?: Array<[string, string, string?]>;
  example?: string;
  story?: string;
  activity: Lesson['activity'];
  minutes: number;
  syllabus: string[];
  addedOn: string;
}

export interface ContentModule {
  id: string;
  title: string;
  description: string;
  syllabus: string[];
  addedOn?: string;
}

export interface SubjectContentFile {
  subjectId: string;
  modules: ContentModule[];
  lessons: ContentLesson[];
  questions: ContentQuestion[];
}

interface SyllabusCode {
  code: string;
  track: string;
  subjects: string[];
  title: string;
  sourceId: string;
}

export const syllabusCodes: SyllabusCode[] = (syllabusRegistry as { codes: SyllabusCode[] }).codes;
const sourceByCode = new Map(syllabusCodes.map((entry) => [entry.code, entry.sourceId]));

const loaded = import.meta.glob<SubjectContentFile>('../content/junior-one/*.json', {
  eager: true,
  import: 'default',
});

export const contentFiles: SubjectContentFile[] = Object.values(loaded);

const choiceIds = ['a', 'b', 'c', 'd', 'e', 'f'];
const genericPrompts = new Set(Object.values(defaultPrompt));

function hash(text: string): number {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

/** Stable per-question order, so the right answer is not always in the same slot. */
function stableShuffle<T>(items: T[], seed: string): T[] {
  const result = [...items];
  let state = hash(seed) || 1;
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = Math.imul(state ^ (state >>> 15), 2246822519) >>> 0;
    const swap = state % (index + 1);
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function toKnowledgeCheck(question: ContentQuestion): KnowledgeCheck {
  const labelled = question.choices.map((text, index) => ({ text, correct: index === question.answer }));
  const ordered = stableShuffle(labelled, question.id).map((choice, index) => ({ ...choice, id: choiceIds[index] }));
  return {
    id: question.id,
    prompt: question.prompt,
    choices: ordered.map(({ id, text }) => ({ id, text })),
    answerId: ordered.find((choice) => choice.correct)?.id ?? 'a',
    explanation: question.explanation,
    points: 10 + (question.difficulty - 1) * 5,
    difficulty: question.difficulty,
    addedOn: question.addedOn,
  };
}

function sourcesFor(codes: string[], fallback: string[]): string[] {
  const ids = codes.map((code) => sourceByCode.get(code)).filter((id): id is string => Boolean(id));
  return [...new Set([...ids, ...fallback])];
}

function toLesson(item: ContentLesson, language: LanguageCode, moduleTitle: string, fallbackSources: string[]): Lesson {
  return {
    id: item.id,
    title: item.title,
    subtitle: moduleTitle,
    language,
    minutes: item.minutes,
    activity: item.activity,
    summary: item.summary,
    story: item.story,
    objectives: item.points.slice(0, 2),
    keyPoints: item.points,
    vocabulary: (item.terms ?? []).map(([term, meaning, translation]) => ({ term, meaning, translation })),
    workedExample: item.example,
    checks: [],
    sourceIds: sourcesFor(item.syllabus, fallbackSources),
    tags: [],
    syllabus: item.syllabus,
    addedOn: item.addedOn,
  };
}

/** Returns new Subject objects with the JSON content merged in; the inputs are not changed. */
export function applyContent(baseSubjects: Subject[], files: SubjectContentFile[] = contentFiles): Subject[] {
  const bySubject = new Map(files.map((file) => [file.subjectId, file]));
  return baseSubjects.map((subject) => {
    const file = bySubject.get(subject.id);
    if (!file) return subject;
    const fallbackSources = subject.modules[0]?.lessons[0]?.sourceIds ?? [];
    const modules: Module[] = subject.modules.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) => ({ ...lesson, checks: [...lesson.checks] })),
    }));
    for (const module of file.modules ?? []) {
      modules.push({ id: module.id, title: module.title, description: module.description, lessons: [] });
    }
    for (const item of file.lessons ?? []) {
      const module = modules.find((entry) => entry.id === item.moduleId);
      if (!module) continue;
      module.lessons.push(toLesson(item, subject.language, module.title, fallbackSources));
    }
    const lessonIndex = new Map(modules.flatMap((module) => module.lessons.map((lesson) => [lesson.id, lesson] as const)));
    for (const question of file.questions ?? []) {
      const lesson = lessonIndex.get(question.lessonId);
      if (!lesson) continue;
      // A real question replaces the placeholder check that factory.ts builds for older lessons.
      lesson.checks = lesson.checks.filter((check) => !genericPrompts.has(check.prompt));
      lesson.checks.push(toKnowledgeCheck(question));
      if (question.syllabus.length) {
        lesson.syllabus = [...new Set([...(lesson.syllabus ?? []), ...question.syllabus])];
      }
    }
    return { ...subject, modules: modules.filter((module) => module.lessons.length > 0) };
  });
}

/** Lesson and question ids added on a given day (YYYY-MM-DD), for the "new today" badges. */
export function contentAddedOn(day: string, files: SubjectContentFile[] = contentFiles) {
  return {
    lessons: files.flatMap((file) => file.lessons.filter((lesson) => lesson.addedOn === day).map((lesson) => lesson.id)),
    questions: files.flatMap((file) => file.questions.filter((question) => question.addedOn === day).map((question) => question.id)),
  };
}

/** The most recent addedOn date across all content, or null when there is none. */
export function latestContentDate(files: SubjectContentFile[] = contentFiles): string | null {
  const dates = files.flatMap((file) => [...file.lessons, ...file.questions].map((item) => item.addedOn));
  return dates.length ? dates.sort().at(-1) ?? null : null;
}
