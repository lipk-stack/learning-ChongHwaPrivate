import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getLesson } from '../data/curriculum';
import { recordAttempt } from '../lib/mastery';
import {
  defaultProgress,
  loadProfile,
  loadProgress,
  persistSnapshot,
  resetProgress,
  saveProfile,
  saveProgress,
} from '../lib/storage';
import { answerQuestion } from '../lib/tutor';
import { readTransferLink } from '../lib/sync';
import type {
  AppProgress,
  AppRoute,
  AppSnapshot,
  ChatMessage,
  CurriculumStage,
  StudentProfile,
} from '../types';

interface AppContextValue {
  profile: StudentProfile;
  progress: AppProgress;
  route: AppRoute;
  stage: CurriculumStage;
  selectedSubjectId: string;
  selectedLessonId: string;
  tutorOpen: boolean;
  setRoute: (route: AppRoute) => void;
  setStage: (stage: CurriculumStage) => void;
  setSelectedSubjectId: (subjectId: string) => void;
  openLesson: (lessonId: string) => void;
  setTutorOpen: (open: boolean) => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  finishSetup: (updates: Partial<StudentProfile>) => void;
  completeLesson: (lessonId: string, score: number, total: number, durationMinutes?: number) => void;
  completeDiagnostic: (score: number, total: number) => void;
  sendTutorQuestion: (question: string, subjectId?: string) => ChatMessage;
  clearChats: () => void;
  setPersonalBest: (score: number) => void;
  importData: (snapshot: AppSnapshot) => void;
  clearProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile>(() => loadProfile());
  const [progress, setProgress] = useState<AppProgress>(() => loadProgress());
  const [route, setRoute] = useState<AppRoute>('today');
  const [stage, setStage] = useState<CurriculumStage>('entrance');
  const [selectedSubjectId, setSelectedSubjectId] = useState('entrance-math');
  const [selectedLessonId, setSelectedLessonId] = useState('entrance-math-word-problem');
  const [tutorOpen, setTutorOpen] = useState(false);

  useEffect(() => saveProfile(profile), [profile]);
  useEffect(() => saveProgress(progress), [progress]);

  useEffect(() => {
    try {
      const incoming = readTransferLink();
      if (!incoming) return;
      persistSnapshot(incoming);
      setProfile({ ...incoming.profile, setupComplete: true });
      setProgress({ ...defaultProgress, ...incoming.progress });
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    } catch {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  const updateProfile = useCallback((updates: Partial<StudentProfile>) => {
    setProfile((current) => ({ ...current, ...updates }));
  }, []);

  const finishSetup = useCallback((updates: Partial<StudentProfile>) => {
    setProfile((current) => ({ ...current, ...updates, setupComplete: true }));
  }, []);

  const openLesson = useCallback((lessonId: string) => {
    const match = getLesson(lessonId);
    if (!match) return;
    setSelectedLessonId(lessonId);
    setSelectedSubjectId(match.subject.id);
    setStage(match.subject.stage);
    setRoute('lesson');
    setTutorOpen(false);
  }, []);

  const completeLesson = useCallback(
    (lessonId: string, score: number, total: number, durationMinutes = 12) => {
      setProgress((current) => recordAttempt(current, lessonId, score, total, durationMinutes));
    },
    [],
  );

  const completeDiagnostic = useCallback((score: number, total: number) => {
    setProgress((current) => ({
      ...current,
      diagnosticCompleted: true,
      diagnosticScore: total > 0 ? Math.round((score / total) * 100) : 0,
      xp: current.xp + score * 5,
      stars: current.stars + Math.max(1, Math.round(score / 2)),
    }));
  }, []);

  const sendTutorQuestion = useCallback((question: string, subjectId?: string) => {
    const student: ChatMessage = {
      id: uid('student'),
      role: 'student',
      text: question,
      language: getLesson(selectedLessonId)?.lesson.language ?? 'zh',
      createdAt: new Date().toISOString(),
    };
    const answer = answerQuestion(question, subjectId ?? selectedSubjectId);
    const tutor: ChatMessage = {
      id: uid('tutor'),
      role: 'tutor',
      text: answer.text,
      language: answer.language,
      createdAt: new Date().toISOString(),
      citations: answer.citations,
      confidence: answer.confidence,
    };
    setProgress((current) => ({
      ...current,
      chatHistory: [...current.chatHistory, student, tutor].slice(-200),
    }));
    return tutor;
  }, [selectedLessonId, selectedSubjectId]);

  const clearChats = useCallback(() => {
    setProgress((current) => ({ ...current, chatHistory: [] }));
  }, []);

  const setPersonalBest = useCallback((score: number) => {
    setProgress((current) => ({ ...current, personalBest: Math.max(current.personalBest, score) }));
  }, []);

  const importData = useCallback((snapshot: AppSnapshot) => {
    persistSnapshot(snapshot);
    setProfile(snapshot.profile);
    setProgress({ ...defaultProgress, ...snapshot.progress });
  }, []);

  const clearProgress = useCallback(() => setProgress(resetProgress()), []);

  const value = useMemo<AppContextValue>(
    () => ({
      profile,
      progress,
      route,
      stage,
      selectedSubjectId,
      selectedLessonId,
      tutorOpen,
      setRoute,
      setStage,
      setSelectedSubjectId,
      openLesson,
      setTutorOpen,
      updateProfile,
      finishSetup,
      completeLesson,
      completeDiagnostic,
      sendTutorQuestion,
      clearChats,
      setPersonalBest,
      importData,
      clearProgress,
    }),
    [
      profile,
      progress,
      route,
      stage,
      selectedSubjectId,
      selectedLessonId,
      tutorOpen,
      openLesson,
      updateProfile,
      finishSetup,
      completeLesson,
      completeDiagnostic,
      sendTutorQuestion,
      clearChats,
      setPersonalBest,
      importData,
      clearProgress,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
