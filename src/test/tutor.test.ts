import { describe, expect, it } from 'vitest';
import { answerQuestion } from '../lib/tutor';

describe('grounded tutor', () => {
  it('answers a covered Chinese mathematics question with lesson citations', () => {
    const answer = answerQuestion('为什么方程移项后符号会改变？', 'j1-math-zh');
    expect(answer.confidence).not.toBe('low');
    expect(answer.citations.length).toBeGreaterThan(0);
    expect(answer.matches[0]?.subject.id).toBe('j1-math-zh');
    expect(answer.text).toContain('关键步骤');
  });

  it('uses the question language for BM and English explanations', () => {
    expect(answerQuestion('Bagaimanakah mengenal pasti isi utama petikan?', 'j1-bm').language).toBe('ms');
    expect(answerQuestion('How do cells use the nucleus?', 'j1-science-en').language).toBe('en');
  });

  it('refuses an unrelated question even when a subject is selected', () => {
    const answer = answerQuestion('Who won the football World Cup on Mars?', 'entrance-math');
    expect(answer.confidence).toBe('low');
    expect(answer.citations).toEqual([]);
    expect(answer.matches).toEqual([]);
    expect(answer.text).toContain('could not find enough evidence');
  });
});
