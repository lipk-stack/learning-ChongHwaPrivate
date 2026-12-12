import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('application entry', () => {
  it('opens with the learner setup and confirmed school context', () => {
    render(<App />);
    expect(screen.getByRole('dialog', { name: '欢迎来到知行伴学' })).toBeInTheDocument();
    expect(screen.getByText('吉隆坡校本部')).toBeInTheDocument();
    expect(screen.getByText('统考与 KSSM 双轨对照')).toBeInTheDocument();
  });
});

describe('Junior One home', () => {
  it('opens on Junior One and reaches the unit tests, games and Primary 6 bank', async () => {
    const { defaultProfile } = await import('../lib/storage');
    localStorage.setItem('zhixing-profile-v1', JSON.stringify({ ...defaultProfile, name: '小林', setupComplete: true }));
    render(<App />);
    expect(screen.getByText('初一课程完成')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /单元测验与游戏/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /单元测验与游戏/ }));
    expect(screen.getByRole('heading', { name: '初一单元测验' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '游戏练习' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '小学底子复习题库' })).toBeInTheDocument();
  });
});

describe('Junior One lesson check', () => {
  it('runs a multi-question check and records the result', async () => {
    const { defaultProfile } = await import('../lib/storage');
    localStorage.setItem('zhixing-profile-v1', JSON.stringify({ ...defaultProfile, name: '小林', setupComplete: true }));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /开始第一课/ }));
    for (let step = 0; step < 3; step += 1) fireEvent.click(screen.getByRole('button', { name: /下一步/ }));
    const label = screen.getByText(/第 1 \/ \d 题/).textContent ?? '';
    const count = Number(label.match(/第 1 \/ (\d) 题/)?.[1]);
    expect(count).toBeGreaterThanOrEqual(3);
    for (let question = 0; question < count; question += 1) {
      const choices = screen.getAllByRole('button').filter((button) => button.closest('.choice-list'));
      fireEvent.click(choices[0]);
      fireEvent.click(screen.getByRole('button', { name: '检查答案' }));
      fireEvent.click(screen.getByRole('button', { name: /下一题|看结果/ }));
    }
    expect(screen.getByRole('heading', { name: new RegExp(`答对 \\d / ${count} 题`) })).toBeInTheDocument();
    const progress = JSON.parse(localStorage.getItem('zhixing-progress-v1') ?? '{}');
    expect(progress.attempts).toHaveLength(1);
  });
});
