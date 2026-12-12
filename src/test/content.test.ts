import { describe, expect, it } from 'vitest';
import { lessonRefs, getLesson, subjects } from '../data/curriculum';
import { contentFiles, toKnowledgeCheck } from '../data/content';
import { games } from '../data/practice';
import { buildDailyPlan } from '../lib/mastery';
import { defaultProgress } from '../lib/storage';

describe('daily content files', () => {
  const questions = contentFiles.flatMap((file) => file.questions);

  it('merges every question into its lesson as a knowledge check', () => {
    expect(questions.length).toBeGreaterThan(200);
    for (const question of questions) {
      const match = getLesson(question.lessonId);
      expect(match, question.id).toBeDefined();
      const check = match!.lesson.checks.find((entry) => entry.id === question.id);
      expect(check, question.id).toBeDefined();
      const chosen = check!.choices.find((choice) => choice.id === check!.answerId);
      expect(chosen?.text, question.id).toBe(question.choices[question.answer]);
    }
  });

  it('puts content lessons in the right subject and keeps placeholders out of lessons with real questions', () => {
    for (const file of contentFiles) {
      for (const lesson of file.lessons) {
        expect(getLesson(lesson.id)?.subject.id, lesson.id).toBe(file.subjectId);
      }
    }
    const withQuestions = lessonRefs.filter((entry) => entry.lesson.checks.some((check) => check.addedOn));
    for (const entry of withQuestions) {
      expect(entry.lesson.checks.every((check) => check.addedOn), entry.lesson.id).toBe(true);
    }
  });

  it('gives every 历史 and 地理 lesson a detailed lesson and at least three questions', () => {
    for (const subjectId of ['j1-history-zh', 'j1-geography-zh']) {
      const subject = subjects.find((entry) => entry.id === subjectId);
      expect(subject, subjectId).toBeDefined();
      const lessons = subject!.modules.flatMap((module) => module.lessons);
      expect(lessons.length, subjectId).toBeGreaterThanOrEqual(15);
      for (const lesson of lessons) {
        expect(lesson.checks.length, lesson.id).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('spreads correct answers across positions', () => {
    const slots = new Set(questions.map((question) => toKnowledgeCheck(question).answerId));
    expect(slots.size).toBeGreaterThanOrEqual(3);
  });

  it('covers high school only, starting with Junior One', () => {
    subjects.forEach((subject) => expect(subject.stage, subject.id).toBe('junior-one'));
    const plan = buildDailyPlan(structuredClone(defaultProgress), 4, new Date('2026-12-13T09:00:00+08:00'));
    expect(plan).toHaveLength(4);
    plan.forEach((entry) => expect(entry.subject.stage).toBe('junior-one'));
    expect(new Set(plan.map((entry) => entry.subject.id)).size).toBe(4);
  });
});

describe('games', () => {
  it('ties every game to a Junior One subject', () => {
    const subjectIds = new Set(subjects.map((subject) => subject.id));
    games.forEach((game) => expect(subjectIds.has(game.subjectId), game.id).toBe(true));
  });

  it('loads the sprint games with one right answer per round', () => {
    expect(games.map((game) => game.id).sort()).toEqual(['idiom-chain', 'peribahasa', 'spelling-bee', 'twenty-four']);
    for (const game of games) {
      expect(game.rounds.length).toBeGreaterThanOrEqual(4);
      for (const round of game.rounds) {
        expect(new Set([round.answer, ...round.wrongs]).size, round.prompt).toBe(4);
      }
    }
  });
});
