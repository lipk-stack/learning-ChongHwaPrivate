import type { CurriculumStage, LessonRef, Subject } from '../types';
import { juniorCoreSubjects } from './juniorCore';
import { juniorCreativeSubjects } from './juniorCreative';
import { juniorHumanitiesSubjects } from './juniorHumanities';
import { sources } from './sources';
import { applyContent } from './content';

export { sources };

// The app covers high school only, starting with Junior One. Primary-level material was removed on 2026-12-12.
export const subjects: Subject[] = applyContent([
  ...juniorCoreSubjects,
  ...juniorHumanitiesSubjects,
  ...juniorCreativeSubjects,
]);

export const lessonRefs: LessonRef[] = subjects.flatMap((subject) =>
  subject.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({ subject, module, lesson })),
  ),
);

export const lessonsById = new Map(lessonRefs.map((entry) => [entry.lesson.id, entry]));

export function getSubjectsByStage(stage: CurriculumStage): Subject[] {
  return subjects.filter((subject) => subject.stage === stage);
}

export function getSubject(subjectId: string): Subject | undefined {
  return subjects.find((subject) => subject.id === subjectId);
}

export function getLesson(lessonId: string): LessonRef | undefined {
  return lessonsById.get(lessonId);
}

export function getCurriculumStats() {
  const juniorOne = getSubjectsByStage('junior-one');
  return {
    subjects: subjects.length,
    lessons: lessonRefs.length,
    juniorOneSubjects: juniorOne.length,
    juniorOneLessons: juniorOne.reduce(
      (sum, subject) => sum + subject.modules.reduce((moduleSum, module) => moduleSum + module.lessons.length, 0),
      0,
    ),
  };
}

