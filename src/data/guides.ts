import type { LessonGuide } from '../types';

/**
 * Detailed lessons ("guides") live in src/content/lessons/<subjectId>.json and are shown before a
 * lesson's questions. The daily top-up adds a guide with every new lesson (docs/CONTENT_TOPUP.md);
 * scripts/validate-content.mjs checks them.
 */
interface GuideFile {
  subjectId: string;
  guides: LessonGuide[];
}

const loaded = import.meta.glob<GuideFile>('../content/lessons/*.json', { eager: true, import: 'default' });

export const guideFiles: GuideFile[] = Object.values(loaded);

export const guidesByLesson = new Map<string, LessonGuide>(
  guideFiles.flatMap((file) => file.guides.map((guide) => [guide.lessonId, guide] as const)),
);

export function getGuide(lessonId: string | null | undefined): LessonGuide | undefined {
  return lessonId ? guidesByLesson.get(lessonId) : undefined;
}
