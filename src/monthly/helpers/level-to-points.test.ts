import { describe, test } from '@jest/globals';
import { levelToPoints } from './level-to-points';

describe('level to points', () => {
  test('zero is zero', () => {
    expect(levelToPoints(0)).toBe(0);
  });

  test('level above the max returns the max amount of points', () => {
    expect(levelToPoints(25)).toBe(2_000);
  });

  describe('correct values without percents', () => {
    test('level 1', () => {
      expect(levelToPoints(1)).toBe(20);
    });

    test('level 10', () => {
      expect(levelToPoints(10)).toBe(500);
    });

    test('level 20', () => {
      expect(levelToPoints(20)).toBe(2_000);
    });
  });

  describe('level with percents', () => {
    test('points value without frac', () => {
      expect(levelToPoints(10.5)).toBe(550);
    });

    test('points value rounded', () => {
      expect(levelToPoints(11.3)).toBe(638);
    });
  });
});
