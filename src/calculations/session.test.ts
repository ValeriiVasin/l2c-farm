import { describe, expect, test } from 'vitest';
import { calculateLeveling } from './leveling';
import { calculateSession } from './session';

const session = { exp: '10kkk', adena: '1kk', time: '1h' };

describe('farm session', () => {
  test('converts to hourly and daily', () => {
    const result = calculateSession(session);
    expect(result).toEqual({
      durationMinutes: 60,
      exp: { valid: true, perMinute: 10_000_000_000 / 60, hourly: '10kkk', daily: '240kkk' },
      adena: { valid: true, perMinute: 1_000_000 / 60, hourly: '1kk', daily: '24kk' },
      canSave: true,
    });
  });

  test('incorrect time', () => {
    const result = calculateSession({ ...session, time: 'hello world' });
    expect(result.durationMinutes).toBeNull();
    expect(result.exp).toEqual({ valid: true, perMinute: null, hourly: '-', daily: '-' });
    expect(result.adena).toEqual(result.exp);
    expect(result.canSave).toBe(false);
  });

  test('incorrect adena', () => {
    const result = calculateSession({ ...session, adena: 'hello world' });
    expect(result.adena).toEqual({ valid: false, perMinute: null, hourly: '-', daily: '-' });
    expect(result.exp.hourly).toBe('10kkk');
    expect(result.canSave).toBe(true);
  });

  test('incorrect exp', () => {
    const result = calculateSession({ ...session, exp: 'hello world' });
    expect(result.exp).toEqual({ valid: false, perMinute: null, hourly: '-', daily: '-' });
    expect(result.adena.daily).toBe('24kk');
    expect(result.canSave).toBe(true);
  });

  test.each(['0', '-10'])('preserves %s experience without producing a leveling date', (exp) => {
    const result = calculateSession({ ...session, exp });
    expect(result.exp.valid).toBe(true);
    expect(result.canSave).toBe(true);
    const goal = calculateLeveling({ from: '0', to: '80' }, result.exp.perMinute);
    expect(goal.validGoal).toBe(true);
    expect(goal.exp).toBeGreaterThan(0n);
    expect(goal.validPace).toBe(false);
    expect(goal.minutes).toBeNull();
  });
});
