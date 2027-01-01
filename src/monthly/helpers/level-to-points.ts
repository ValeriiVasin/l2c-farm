import { points } from '../constants/points';

const pointsToLevel = points.reduce(
  (acc, value) => {
    acc.push(acc[acc.length - 1] + value);
    return acc;
  },
  [0],
);

export function levelToPoints(level: number): number {
  if (level >= pointsToLevel.length - 1) {
    return pointsToLevel[pointsToLevel.length - 1];
  }

  const numericLevel = Math.floor(level);
  const percentsOnLevel = level - numericLevel;

  return pointsToLevel[numericLevel] + Math.round(points[numericLevel] * percentsOnLevel);
}
