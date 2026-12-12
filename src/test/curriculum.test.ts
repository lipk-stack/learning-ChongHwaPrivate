import { describe, expect, it } from 'vitest';
import { getCurriculumStats, lessonRefs, sources, subjects } from '../data/curriculum';
import { contentFiles } from '../data/content';

// Lessons written in TypeScript; daily top-ups in src/content add to these.
const contentLessons = contentFiles.reduce((sum, file) => sum + file.lessons.length, 0);

describe('curriculum integrity', () => {
  it('covers entrance preparation and the mapped Junior One subject set', () => {
    const stats = getCurriculumStats();
    expect(stats.entranceSubjects).toBe(5);
    expect(stats.juniorOneSubjects).toBe(17);
    expect(stats.entranceLessons).toBe(27);
    expect(stats.juniorOneLessons).toBe(96 + contentLessons);
    expect(stats.lessons).toBe(123 + contentLessons);
    expect(stats.lessons).toBe(stats.entranceLessons + stats.juniorOneLessons);
  });

  it('has unique subject, module, lesson and knowledge-check IDs', () => {
    const subjectIds = subjects.map((subject) => subject.id);
    const moduleIds = subjects.flatMap((subject) => subject.modules.map((module) => module.id));
    const lessonIds = lessonRefs.map(({ lesson }) => lesson.id);
    const checkIds = lessonRefs.flatMap(({ lesson }) => lesson.checks.map((check) => check.id));

    expect(new Set(subjectIds).size).toBe(subjectIds.length);
    expect(new Set(moduleIds).size).toBe(moduleIds.length);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
    expect(new Set(checkIds).size).toBe(checkIds.length);
  });

  it('keeps every lesson teachable, answerable and traceable', () => {
    const sourceIds = new Set(sources.map((source) => source.id));

    lessonRefs.forEach(({ lesson, subject }) => {
      expect(lesson.title.length, lesson.id).toBeGreaterThan(2);
      expect(lesson.objectives.length, lesson.id).toBeGreaterThanOrEqual(2);
      expect(lesson.keyPoints.length, lesson.id).toBeGreaterThanOrEqual(2);
      expect(lesson.checks.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.sourceIds.length, lesson.id).toBeGreaterThan(0);
      lesson.sourceIds.forEach((id) => expect(sourceIds.has(id), `${lesson.id}: ${id}`).toBe(true));
      lesson.checks.forEach((check) => {
        expect(check.choices.some((choice) => choice.id === check.answerId), check.id).toBe(true);
        expect(check.explanation.length, check.id).toBeGreaterThan(8);
      });
      if (subject.id.includes('bm')) expect(['ms', 'zh-en']).toContain(lesson.language);
      if (subject.id.includes('english')) expect(['en', 'zh-en']).toContain(lesson.language);
    });
  });
});
