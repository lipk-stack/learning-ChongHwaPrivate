import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LessonGuide } from '../types';

// A guide for whichever lesson is opened, so the Learn page's guide layout is tested
// whether or not real guides have been written yet.
const guide: Omit<LessonGuide, 'lessonId'> = {
  addedOn: '2026-12-12',
  hook: '测试引入：为什么要学这一课？',
  sections: [
    {
      heading: '第一部分',
      body: ['第一段讲解。'],
      bullets: ['要点甲', '要点乙'],
      table: { caption: '对照表', headers: ['名称', '意思'], rows: [['甲', '一'], ['乙', '二']] },
      note: '记住这条规则。',
    },
    { heading: '第二部分', body: ['第二段讲解。'] },
  ],
  examples: [{ title: '示范题', problem: '算 1 + 1。', steps: ['先看两个数。', '把它们加起来。'], answer: '2' }],
  terms: [['加法', '把数合起来', 'addition']],
  mistakes: ['忘记进位。'],
  summary: ['小结一句话。'],
};

vi.mock('../data/guides', () => ({
  getGuide: (lessonId: string | null | undefined) => (lessonId ? { ...guide, lessonId } : undefined),
  guideFiles: [],
  guidesByLesson: new Map(),
}));

const { default: App } = await import('../App');
const { defaultProfile } = await import('../lib/storage');

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('Learn page with a guide', () => {
  it('shows every part of the guide, reveals example steps one by one, then the questions', () => {
    localStorage.setItem('zhixing-profile-v1', JSON.stringify({ ...defaultProfile, name: '小林', setupComplete: true }));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /开始第一课/ }));

    expect(screen.getByText(guide.hook)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /第一部分/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /第二部分/ })).toBeInTheDocument();
    expect(screen.getByText('要点甲')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: '对照表' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: '意思' })).toBeInTheDocument();
    expect(screen.getByText('记住 / Remember')).toBeInTheDocument();
    expect(screen.getByText('记住这条规则。')).toBeInTheDocument();
    expect(screen.getByText('addition')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /常见错误/ })).toBeInTheDocument();
    expect(screen.getByText('忘记进位。')).toBeInTheDocument();
    expect(screen.getByText('小结一句话。')).toBeInTheDocument();

    // Worked example: steps one at a time, then the answer.
    expect(screen.queryByText('先看两个数。')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /下一步/ }));
    expect(screen.getByText('先看两个数。')).toBeInTheDocument();
    expect(screen.queryByText('把它们加起来。')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /下一步/ }));
    expect(screen.getByText('把它们加起来。')).toBeInTheDocument();
    expect(screen.queryByText('答案')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /看答案/ }));
    expect(screen.getByText('答案')).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: '检查答案' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /开始练习/ }));
    expect(screen.getByRole('button', { name: '检查答案' })).toBeInTheDocument();
  });
});
