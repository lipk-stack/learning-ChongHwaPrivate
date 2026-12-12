import { describe, expect, it } from 'vitest';
import { getSubjectsByStage } from '../data/curriculum';
import { getGuide, guideFiles } from '../data/guides';

describe('lesson guides', () => {
  const juniorLessons = getSubjectsByStage('junior-one').flatMap((subject) =>
    subject.modules.flatMap((module) => module.lessons.map((lesson) => ({ subject, lesson }))),
  );

  it('gives every Junior One lesson a detailed lesson before its questions', () => {
    const missing = juniorLessons.filter(({ lesson }) => !getGuide(lesson.id)).map(({ lesson }) => lesson.id);
    expect(missing).toEqual([]);
  });

  it('keeps each guide in its own subject file with worked examples and a summary', () => {
    for (const file of guideFiles) {
      for (const guide of file.guides) {
        const owner = juniorLessons.find(({ lesson }) => lesson.id === guide.lessonId);
        expect(owner?.subject.id, guide.lessonId).toBe(file.subjectId);
        expect(guide.sections.length).toBeGreaterThanOrEqual(3);
        expect(guide.examples.length).toBeGreaterThanOrEqual(2);
        expect(guide.summary.length).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
