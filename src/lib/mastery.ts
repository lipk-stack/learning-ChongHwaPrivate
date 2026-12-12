import { lessonRefs } from '../data/curriculum';
import type { AppProgress, LessonAttempt, LessonRef, ReviewItem } from '../types';

const DAY = 86_400_000;

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function calculateStreak(lastStudyDate: string | null, currentStreak: number, now: Date): number {
  if (!lastStudyDate) return 1;
  const today = dateKey(now);
  if (lastStudyDate === today) return Math.max(currentStreak, 1);
  const yesterday = dateKey(new Date(now.getTime() - DAY));
  return lastStudyDate === yesterday ? currentStreak + 1 : 1;
}

function nextInterval(previousDays: number, ratio: number): number {
  if (ratio < 0.5) return 1;
  if (ratio < 0.8) return Math.max(2, previousDays);
  return Math.min(30, Math.max(3, Math.round(previousDays * 1.8)));
}

export function recordAttempt(
  progress: AppProgress,
  lessonId: string,
  score: number,
  total: number,
  durationMinutes: number,
  now = new Date(),
): AppProgress {
  const ratio = total > 0 ? score / total : 0;
  const previousReview = progress.reviewQueue.find((item) => item.lessonId === lessonId);
  const intervalDays = nextInterval(previousReview?.intervalDays ?? 1, ratio);
  const review: ReviewItem = {
    lessonId,
    intervalDays,
    dueAt: new Date(now.getTime() + intervalDays * DAY).toISOString(),
  };
  const attempt: LessonAttempt = {
    lessonId,
    score,
    total,
    durationMinutes,
    completedAt: now.toISOString(),
  };
  const currentMastery = progress.mastery[lessonId] ?? 0;
  const updatedMastery = Math.round(Math.max(currentMastery * 0.65 + ratio * 35, ratio * 60));
  const earnedStars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : 1;
  const completedLessonIds = ratio >= 0.7
    ? Array.from(new Set([...progress.completedLessonIds, lessonId]))
    : progress.completedLessonIds;
  const xpGain = Math.round(score * 2 + durationMinutes);
  const achievements = new Set(progress.earnedAchievements);
  if (completedLessonIds.length >= 1) achievements.add('first-step');
  if (completedLessonIds.length >= 10) achievements.add('ten-lessons');
  if (updatedMastery >= 90) achievements.add('mastery-90');

  return {
    ...progress,
    xp: progress.xp + xpGain,
    stars: progress.stars + earnedStars,
    streak: calculateStreak(progress.lastStudyDate, progress.streak, now),
    lastStudyDate: dateKey(now),
    completedLessonIds,
    mastery: { ...progress.mastery, [lessonId]: Math.min(100, updatedMastery) },
    attempts: [...progress.attempts, attempt].slice(-500),
    reviewQueue: [...progress.reviewQueue.filter((item) => item.lessonId !== lessonId), review],
    earnedAchievements: [...achievements],
  };
}

export function dueReviews(progress: AppProgress, now = new Date()): LessonRef[] {
  const dueIds = new Set(
    progress.reviewQueue
      .filter((item) => new Date(item.dueAt).getTime() <= now.getTime())
      .map((item) => item.lessonId),
  );
  return lessonRefs.filter((entry) => dueIds.has(entry.lesson.id));
}

/** Core subjects rotate first in the daily plan; humanities and creative subjects follow. */
const coreJuniorSubjects = [
  'j1-math-zh',
  'j1-chinese',
  'j1-english',
  'j1-bm',
  'j1-science-zh',
  'j1-mathematics-en',
  'j1-science-en',
];

function hasQuestions(entry: LessonRef): boolean {
  return entry.lesson.checks.some((check) => check.addedOn);
}

export function buildDailyPlan(progress: AppProgress, count = 4, now = new Date()): LessonRef[] {
  const reviews = dueReviews(progress, now);
  const today = dateKey(now);
  const unfinished = lessonRefs.filter(
    (entry) => entry.subject.stage === 'junior-one' && !progress.completedLessonIds.includes(entry.lesson.id),
  );
  // Newly added lessons, and lessons that got new questions today, come first.
  const freshToday = unfinished
    .filter((entry) => entry.lesson.addedOn === today || entry.lesson.checks.some((check) => check.addedOn === today))
    .filter((entry, index, array) => array.findIndex((item) => item.subject.id === entry.subject.id) === index);
  // Then one unfinished lesson per core subject, so a day mixes subjects instead of finishing one.
  const perSubject = coreJuniorSubjects
    .map((subjectId) => unfinished.find((entry) => entry.subject.id === subjectId && hasQuestions(entry)))
    .filter((entry): entry is LessonRef => Boolean(entry));
  const rest = unfinished.filter(hasQuestions);
  return [...reviews, ...freshToday, ...perSubject, ...rest]
    .filter((entry, index, array) => array.findIndex((item) => item.lesson.id === entry.lesson.id) === index)
    .slice(0, count);
}

export function subjectMastery(progress: AppProgress, subjectId: string): number {
  const entries = lessonRefs.filter((entry) => entry.subject.id === subjectId);
  if (entries.length === 0) return 0;
  return Math.round(
    entries.reduce((sum, entry) => sum + (progress.mastery[entry.lesson.id] ?? 0), 0) / entries.length,
  );
}

