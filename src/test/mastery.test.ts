import { describe, expect, it } from 'vitest';
import { recordAttempt } from '../lib/mastery';
import { defaultProgress } from '../lib/storage';

describe('mastery and review scheduling', () => {
  it('records a strong completion, streak, reward and spaced review', () => {
    const now = new Date('2026-07-18T10:00:00.000Z');
    const result = recordAttempt(structuredClone(defaultProgress), 'j1-sample-lesson', 10, 10, 15, now);

    expect(result.completedLessonIds).toContain('j1-sample-lesson');
    expect(result.mastery['j1-sample-lesson']).toBeGreaterThanOrEqual(60);
    expect(result.streak).toBe(1);
    expect(result.stars).toBe(3);
    expect(result.reviewQueue[0]?.intervalDays).toBeGreaterThanOrEqual(3);
  });

  it('returns a weak attempt sooner and does not mark it complete', () => {
    const result = recordAttempt(
      structuredClone(defaultProgress),
      'j1-sample-weak-lesson',
      1,
      4,
      8,
      new Date('2026-07-18T10:00:00.000Z'),
    );
    expect(result.completedLessonIds).not.toContain('j1-sample-weak-lesson');
    expect(result.reviewQueue[0]?.intervalDays).toBe(1);
  });
});
