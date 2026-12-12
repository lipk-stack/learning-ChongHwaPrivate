import type { QuizItem } from '../components/QuizRunner';
import bank from '../content/bridge/primary6-bank.json';
import { lessonRefs } from './curriculum';
import { latestContentDate } from './content';

/** Primary 6 bridge bank, carried over from the earlier version of the app. */
interface BankQuestion {
  id: string;
  prompt: string;
  type: 'mcq' | 'fill';
  choices?: string[];
  answer?: number;
  accept?: string[];
  explanation: string;
}

interface BankSubject {
  id: string;
  title?: string;
  icon?: string;
  questions: BankQuestion[];
}

interface BankPassage {
  id: string;
  subjectId?: string;
  title: string;
  icon?: string;
  intro?: string;
  body: string;
  questions: BankQuestion[];
}

const bridge = bank as unknown as { subjects: BankSubject[]; passages: BankPassage[] };

function toItem(question: BankQuestion, context?: string): QuizItem {
  if (question.type === 'fill') {
    return { id: question.id, prompt: question.prompt, accept: question.accept ?? [], explanation: question.explanation, points: 10, context };
  }
  const choices = (question.choices ?? []).map((text, index) => ({ id: String.fromCharCode(97 + index), text }));
  return {
    id: question.id,
    prompt: question.prompt,
    choices,
    answerId: choices[question.answer ?? 0]?.id,
    explanation: question.explanation,
    points: 10,
    context,
  };
}

export const bridgeSubjects = bridge.subjects.map((subject) => ({
  id: subject.id,
  title: subject.title ?? subject.id,
  icon: subject.icon ?? '📘',
  items: subject.questions.map((question) => toItem(question)),
}));

export const bridgePassages = bridge.passages.map((passage) => ({
  id: passage.id,
  title: passage.title,
  icon: passage.icon ?? '📖',
  items: passage.questions.map((question) => toItem(question, passage.body)),
}));

/** Junior One questions per subject (only the real content questions, not lesson placeholders). */
export function juniorQuestionPool(subjectId: string): QuizItem[] {
  return lessonRefs
    .filter((entry) => entry.subject.id === subjectId)
    .flatMap((entry) => entry.lesson.checks.filter((check) => check.addedOn).map((check) => ({ ...check, context: undefined })));
}

/** Questions added on the most recent content day, across every subject. */
export function newestQuestions(): { day: string | null; items: QuizItem[] } {
  const day = latestContentDate();
  if (!day) return { day, items: [] };
  return {
    day,
    items: lessonRefs.flatMap((entry) => entry.lesson.checks.filter((check) => check.addedOn === day)),
  };
}

/** Sprint games: four answer buttons, 30 seconds per round. */
export interface GameRound {
  prompt: string;
  answer: string;
  wrongs: string[];
  hint?: string;
  chips?: Array<number | string>;
  addedOn?: string;
}

export interface GameDefinition {
  id: string;
  title: string;
  icon: string;
  howto: string;
  subjectId: string;
  rounds: GameRound[];
}

const gameFiles = import.meta.glob<GameDefinition>('../content/games/*.json', { eager: true, import: 'default' });

export const games: GameDefinition[] = Object.values(gameFiles).sort((a, b) => a.title.localeCompare(b.title));
