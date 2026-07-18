import { describe, expect, it } from 'vitest';
import { createTransferLink, readTransferLink } from '../lib/sync';
import { defaultProfile, defaultProgress, parseSnapshot, snapshotToText } from '../lib/storage';
import type { AppSnapshot } from '../types';

const snapshot: AppSnapshot = {
  schemaVersion: 1,
  exportedAt: '2026-07-18T08:00:00.000Z',
  deviceName: 'Test laptop',
  profile: { ...defaultProfile, name: '小华', setupComplete: true },
  progress: { ...defaultProgress, xp: 42, completedLessonIds: ['entrance-math-fractions'] },
};

describe('free device transfer', () => {
  it('round-trips a Unicode snapshot through a URL fragment', () => {
    const link = createTransferLink(snapshot);
    const hash = new URL(link).hash;
    expect(readTransferLink(hash)).toEqual(snapshot);
  });

  it('round-trips a JSON backup and rejects invalid data', () => {
    expect(parseSnapshot(snapshotToText(snapshot))).toEqual(snapshot);
    expect(() => parseSnapshot('{"schemaVersion": 1}')).toThrow('有效');
  });
});
