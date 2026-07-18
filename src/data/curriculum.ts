import type { CurriculumStage, LessonRef, Subject } from '../types';
import { entranceSubjects } from './entrance';
import { juniorCoreSubjects } from './juniorCore';
import { juniorCreativeSubjects } from './juniorCreative';
import { juniorHumanitiesSubjects } from './juniorHumanities';
import { sources } from './sources';

export { sources };

export const subjects: Subject[] = [
  ...entranceSubjects,
  ...juniorCoreSubjects,
  ...juniorHumanitiesSubjects,
  ...juniorCreativeSubjects,
];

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
  const entrance = getSubjectsByStage('entrance');
  const juniorOne = getSubjectsByStage('junior-one');
  return {
    subjects: subjects.length,
    lessons: lessonRefs.length,
    entranceSubjects: entrance.length,
    entranceLessons: entrance.reduce(
      (sum, subject) => sum + subject.modules.reduce((moduleSum, module) => moduleSum + module.lessons.length, 0),
      0,
    ),
    juniorOneSubjects: juniorOne.length,
    juniorOneLessons: juniorOne.reduce(
      (sum, subject) => sum + subject.modules.reduce((moduleSum, module) => moduleSum + module.lessons.length, 0),
      0,
    ),
  };
}

