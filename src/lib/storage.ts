import type { AppProgress, AppSnapshot, StudentProfile } from '../types';

const PROFILE_KEY = 'zhixing-profile-v1';
const PROGRESS_KEY = 'zhixing-progress-v1';

export const defaultProfile: StudentProfile = {
  name: '同学',
  age: 12,
  currentSchool: 'SRJK (C) Chung Hwa (P)',
  targetCampus: '吉隆坡中华独立中学校本部',
  goal: 'entrance-and-junior-one',
  dailyMinutes: 35,
  mathScienceMode: 'zh-first-en-terms',
  interests: ['故事', '解谜', '竞赛', '音乐'],
  parentPin: '',
  parentCanViewChats: true,
  syncEnabled: true,
  setupComplete: false,
};

export const defaultProgress: AppProgress = {
  xp: 0,
  stars: 0,
  streak: 0,
  lastStudyDate: null,
  completedLessonIds: [],
  mastery: {},
  attempts: [],
  reviewQueue: [],
  personalBest: 0,
  diagnosticCompleted: false,
  diagnosticScore: 0,
  chatHistory: [],
  earnedAchievements: [],
};

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return { ...fallback, ...(JSON.parse(value) as Partial<T>) };
  } catch {
    return fallback;
  }
}

export function loadProfile(): StudentProfile {
  return safeParse(localStorage.getItem(PROFILE_KEY), defaultProfile);
}

export function saveProfile(profile: StudentProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function loadProgress(): AppProgress {
  return safeParse(localStorage.getItem(PROGRESS_KEY), defaultProgress);
}

export function saveProgress(progress: AppProgress): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function resetProgress(): AppProgress {
  localStorage.removeItem(PROGRESS_KEY);
  return structuredClone(defaultProgress);
}

export function exportSnapshot(profile: StudentProfile, progress: AppProgress): AppSnapshot {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    deviceName: navigator.userAgent.includes('iPhone') ? 'iPhone' : 'Laptop / browser',
    profile,
    progress,
  };
}

export function snapshotToText(snapshot: AppSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}

export function parseSnapshot(text: string): AppSnapshot {
  const parsed = JSON.parse(text) as Partial<AppSnapshot>;
  if (
    parsed.schemaVersion !== 1 ||
    !parsed.profile ||
    !parsed.progress ||
    !Array.isArray(parsed.progress.completedLessonIds)
  ) {
    throw new Error('这不是有效的知行伴学备份档。');
  }
  return parsed as AppSnapshot;
}

export function persistSnapshot(snapshot: AppSnapshot): void {
  saveProfile({ ...defaultProfile, ...snapshot.profile });
  saveProgress({ ...defaultProgress, ...snapshot.progress });
}

