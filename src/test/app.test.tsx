import { cleanup, render, screen } from '@testing-library/react';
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
    expect(screen.getByText('2026 年 10 月 3 日评估')).toBeInTheDocument();
  });
});
