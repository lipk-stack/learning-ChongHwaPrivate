import { describe, expect, it } from 'vitest';
import { recordAttempt } from '../lib/mastery';
import { defaultProgress } from '../lib/storage';

describe('mastery and review scheduling', () => {
  it('records a strong completion, streak, reward and spaced review', () => {
    const now = new Date('2026-07-18T10:00:00.000Z');
    const result = recordAttempt(structuredClone(defaultProgress), 'entrance-math-fractions', 10, 10, 15, now);

    expect(result.completedLessonIds).toContain('entrance-math-fractions');
    expect(result.mastery['entrance-math-fractions']).toBeGreaterThanOrEqual(60);
    expect(result.streak).toBe(1);
    expect(result.stars).toBe(3);
    expect(result.reviewQueue[0]?.intervalDays).toBeGreaterThanOrEqual(3);
  });

  it('returns a weak attempt sooner and does not mark it complete', () => {
    const result = recordAttempt(
      structuredClone(defaultProgress),
      'entrance-science-data',
      1,
      4,
      8,
      new Date('2026-07-18T10:00:00.000Z'),
    );
    expect(result.completedLessonIds).not.toContain('entrance-science-data');
    expect(result.reviewQueue[0]?.intervalDays).toBe(1);
  });
});
