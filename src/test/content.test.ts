import { describe, expect, it } from 'vitest';
import { lessonRefs, getLesson, subjects } from '../data/curriculum';
import { contentFiles, toKnowledgeCheck } from '../data/content';
import { bridgePassages, bridgeSubjects, games } from '../data/practice';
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

  it('spreads correct answers across positions', () => {
    const slots = new Set(questions.map((question) => toKnowledgeCheck(question).answerId));
    expect(slots.size).toBeGreaterThanOrEqual(3);
  });

  it('keeps Junior One subjects ahead of the Primary 6 bridge', () => {
    expect(subjects[0].stage).toBe('junior-one');
    const plan = buildDailyPlan(structuredClone(defaultProgress), 4, new Date('2026-12-13T09:00:00+08:00'));
    expect(plan).toHaveLength(4);
    plan.forEach((entry) => expect(entry.subject.stage).toBe('junior-one'));
    expect(new Set(plan.map((entry) => entry.subject.id)).size).toBe(4);
  });
});

describe('bridge bank and games', () => {
  it('carries the Primary 6 question bank and reading passages', () => {
    const total = bridgeSubjects.reduce((sum, subject) => sum + subject.items.length, 0);
    expect(total).toBe(283);
    expect(bridgePassages).toHaveLength(4);
    for (const item of [...bridgeSubjects.flatMap((subject) => subject.items), ...bridgePassages.flatMap((passage) => passage.items)]) {
      if (item.choices) expect(item.choices.some((choice) => choice.id === item.answerId), item.id).toBe(true);
      else expect(item.accept?.length, item.id).toBeGreaterThan(0);
    }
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
