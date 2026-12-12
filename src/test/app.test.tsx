import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App';
import { getSubject, getSubjectsByStage } from '../data/curriculum';
import { getGuide } from '../data/guides';
import { buildDailyPlan } from '../lib/mastery';
import { defaultProfile, defaultProgress } from '../lib/storage';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function signIn(progress?: Partial<typeof defaultProgress>) {
  localStorage.setItem('zhixing-profile-v1', JSON.stringify({ ...defaultProfile, name: '小林', setupComplete: true }));
  if (progress) localStorage.setItem('zhixing-progress-v1', JSON.stringify({ ...defaultProgress, ...progress }));
}

const questionLabel = /第 1 \/ \d 题/;

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

describe('application entry', () => {
  it('opens with the learner setup and confirmed school context', () => {
    render(<App />);
    expect(screen.getByRole('dialog', { name: '欢迎来到知行伴学' })).toBeInTheDocument();
    expect(screen.getByText('吉隆坡校本部')).toBeInTheDocument();
    expect(screen.getByText('统考与 KSSM 双轨对照')).toBeInTheDocument();
  });
});

describe('Junior One home', () => {
  it('opens on Junior One and reaches the unit tests and games, with no primary-level bank', () => {
    signIn();
    render(<App />);
    expect(screen.getByText('初一课程完成')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /单元测验与游戏/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /单元测验与游戏/ }));
    expect(screen.getByRole('heading', { name: '初一单元测验' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '游戏练习' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '小学底子复习题库' })).not.toBeInTheDocument();
    expect(screen.queryByText(/小六/)).not.toBeInTheDocument();
  });

  it('shows that each planned lesson has a lesson and its questions', () => {
    signIn();
    render(<App />);
    const first = buildDailyPlan(defaultProgress, 4)[0];
    expect(screen.getAllByText(new RegExp(`课文 \\+ ${first.lesson.checks.length} 题`)).length).toBeGreaterThan(0);
  });
});

describe('Lesson-first flow', () => {
  it('shows the lesson before its questions, and the questions only after 开始练习', () => {
    signIn();
    render(<App />);
    const first = buildDailyPlan(defaultProgress, 4)[0];
    fireEvent.click(screen.getByRole('button', { name: /开始第一课/ }));

    // Learn comes first: the lesson is on screen and no question is.
    expect(screen.getByRole('heading', { level: 1, name: first.lesson.title })).toBeInTheDocument();
    const guide = getGuide(first.lesson.id);
    if (guide) {
      expect(screen.getByText(guide.hook)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: new RegExp(escapeRegExp(guide.sections[0].heading)) })).toBeInTheDocument();
    } else {
      expect(screen.getByText(first.lesson.summary)).toBeInTheDocument();
    }
    expect(screen.queryByText(questionLabel)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '检查答案' })).not.toBeInTheDocument();
    // A student who has not finished the lesson gets no shortcut to the questions.
    expect(screen.queryByRole('button', { name: /直接练习/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /开始练习/ }));
    expect(screen.getByText(questionLabel)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '检查答案' })).toBeInTheDocument();

    // And back to the lesson.
    fireEvent.click(screen.getByRole('button', { name: /回到课文/ }));
    expect(screen.queryByText(questionLabel)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /开始练习/ })).toBeInTheDocument();
  });

  it('lets a student who already completed the lesson jump to practice from the top', () => {
    const lesson = getSubject('j1-math-zh')!.modules[0].lessons[0];
    signIn({ completedLessonIds: [lesson.id] });
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '课程' }));
    const lessonButton = screen.getAllByRole('button').find((button) => within(button).queryByText(lesson.title));
    expect(lessonButton).toBeDefined();
    fireEvent.click(lessonButton!);
    fireEvent.click(screen.getByRole('button', { name: /直接练习/ }));
    expect(screen.getByText(questionLabel)).toBeInTheDocument();
  });

  it('falls back to the lesson summary and key points when a lesson has no guide yet', () => {
    const subject = getSubjectsByStage('junior-one')[1];
    const lesson = subject.modules[0].lessons[0];
    signIn();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '课程' }));
    fireEvent.click(screen.getByRole('tab', { name: new RegExp(subject.name) }));
    const lessonButton = screen.getAllByRole('button').find((button) => within(button).queryByText(lesson.title));
    fireEvent.click(lessonButton!);
    expect(screen.getByRole('heading', { level: 1, name: lesson.title })).toBeInTheDocument();
    if (getGuide(lesson.id)) return; // A guide was written for it; the guide path is tested elsewhere.
    expect(screen.getByText(lesson.summary)).toBeInTheDocument();
    if (lesson.keyPoints[0]) expect(screen.getAllByText(lesson.keyPoints[0]).length).toBeGreaterThan(0);
    expect(screen.queryByText(questionLabel)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /开始练习/ }));
    expect(screen.getByText(questionLabel)).toBeInTheDocument();
  });

  it('reveals a worked example one step at a time when the lesson has a guide', () => {
    signIn();
    render(<App />);
    const first = buildDailyPlan(defaultProgress, 4)[0];
    fireEvent.click(screen.getByRole('button', { name: /开始第一课/ }));
    const example = getGuide(first.lesson.id)?.examples.find((entry) => entry.steps.length > 0);
    if (!example) return; // No guide with steps yet for this lesson.
    expect(screen.queryByText(example.steps[0])).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /下一步/ })[0]);
    expect(screen.getAllByText(example.steps[0]).length).toBeGreaterThan(0);
  });
});

describe('Junior One lesson check', () => {
  it('runs a multi-question check and records the result', () => {
    signIn();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /开始第一课/ }));
    fireEvent.click(screen.getByRole('button', { name: /开始练习/ }));
    const label = screen.getByText(questionLabel).textContent ?? '';
    const count = Number(label.match(/第 1 \/ (\d) 题/)?.[1]);
    expect(count).toBeGreaterThanOrEqual(3);
    for (let question = 0; question < count; question += 1) {
      const choices = screen.getAllByRole('button').filter((button) => button.closest('.choice-list'));
      fireEvent.click(choices[0]);
      fireEvent.click(screen.getByRole('button', { name: '检查答案' }));
      fireEvent.click(screen.getByRole('button', { name: /下一题|看结果/ }));
    }
    expect(screen.getByRole('heading', { name: new RegExp(`答对 \\d / ${count} 题`) })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /再练一次/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /回到课程/ })).toBeInTheDocument();
    const progress = JSON.parse(localStorage.getItem('zhixing-progress-v1') ?? '{}');
    expect(progress.attempts).toHaveLength(1);
  });
});
