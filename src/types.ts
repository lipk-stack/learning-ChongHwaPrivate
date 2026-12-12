export type LanguageCode = 'zh' | 'ms' | 'en' | 'zh-en';
export type CurriculumStage = 'entrance' | 'junior-one';
export type ActivityKind =
  | 'story'
  | 'puzzle'
  | 'quiz'
  | 'balance'
  | 'sort'
  | 'match'
  | 'listen'
  | 'create'
  | 'reflect';

export interface SourceReference {
  id: string;
  title: string;
  url?: string;
  note: string;
  verifiedAt: string;
}

export interface VocabularyItem {
  term: string;
  meaning: string;
  translation?: string;
}

export interface QuizChoice {
  id: string;
  text: string;
}

export interface KnowledgeCheck {
  id: string;
  prompt: string;
  choices: QuizChoice[];
  answerId: string;
  explanation: string;
  points: number;
  difficulty?: 1 | 2 | 3;
  addedOn?: string;
}

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  language: LanguageCode;
  minutes: number;
  activity: ActivityKind;
  summary: string;
  story?: string;
  objectives: string[];
  keyPoints: string[];
  vocabulary: VocabularyItem[];
  workedExample?: string;
  checks: KnowledgeCheck[];
  sourceIds: string[];
  tags: string[];
  syllabus?: string[];
  addedOn?: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  englishName: string;
  stage: CurriculumStage;
  language: LanguageCode;
  answerLanguage: string;
  accent: string;
  description: string;
  officialScope: string[];
  modules: Module[];
}

export interface LessonRef {
  subject: Subject;
  module: Module;
  lesson: Lesson;
}

export interface StudentProfile {
  name: string;
  age: number;
  currentSchool: string;
  targetCampus: string;
  goal: 'entrance-and-junior-one';
  dailyMinutes: number;
  mathScienceMode: 'zh-first-en-terms';
  interests: string[];
  parentPin: string;
  parentCanViewChats: boolean;
  syncEnabled: boolean;
  setupComplete: boolean;
}

export interface LessonAttempt {
  lessonId: string;
  score: number;
  total: number;
  completedAt: string;
  durationMinutes: number;
}

export interface ReviewItem {
  lessonId: string;
  dueAt: string;
  intervalDays: number;
}

export interface ChatCitation {
  subjectId: string;
  lessonId: string;
  label: string;
}

export interface ChatMessage {
  id: string;
  role: 'student' | 'tutor';
  text: string;
  language: LanguageCode;
  createdAt: string;
  citations?: ChatCitation[];
  confidence?: 'high' | 'medium' | 'low';
}

export interface AppProgress {
  xp: number;
  stars: number;
  streak: number;
  lastStudyDate: string | null;
  completedLessonIds: string[];
  mastery: Record<string, number>;
  attempts: LessonAttempt[];
  reviewQueue: ReviewItem[];
  personalBest: number;
  diagnosticCompleted: boolean;
  diagnosticScore: number;
  chatHistory: ChatMessage[];
  earnedAchievements: string[];
}

export interface AppSnapshot {
  schemaVersion: 1;
  exportedAt: string;
  deviceName: string;
  profile: StudentProfile;
  progress: AppProgress;
}

export type AppRoute =
  | 'today'
  | 'courses'
  | 'lesson'
  | 'practice'
  | 'tutor'
  | 'progress'
  | 'parent'
  | 'settings';


/** A detailed lesson shown before a lesson's questions. Files: src/content/lessons/<subjectId>.json */
export interface GuideTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  heading: string;
  body: string[];
  bullets?: string[];
  table?: GuideTable;
  note?: string;
}

export interface GuideExample {
  title: string;
  problem: string;
  steps: string[];
  answer: string;
}

export interface LessonGuide {
  lessonId: string;
  addedOn: string;
  hook: string;
  sections: GuideSection[];
  examples: GuideExample[];
  terms: Array<[string, string, string?]>;
  mistakes: string[];
  summary: string[];
}
