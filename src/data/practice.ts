import type { QuizItem } from '../components/QuizRunner';
import { lessonRefs } from './curriculum';
import { latestContentDate } from './content';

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
