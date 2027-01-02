import { maxLevel } from '../constants/max-level';
import { getExp } from '../helpers/get-exp';

export interface LevelingGoal {
  from: string;
  to: string;
}

function parseLevel(value: string) {
  const text = value.trim();
  return /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text) ? Number(text.replace(',', '.')) : Number.NaN;
}

export function calculateLeveling({ from, to }: LevelingGoal, expPerMinute: number | null) {
  const currentLevel = parseLevel(from);
  const targetLevel = parseLevel(to);
  const validFrom = (currentLevel === 0 || currentLevel >= 1) && currentLevel < maxLevel;
  const validTo = targetLevel >= 1 && targetLevel <= maxLevel;
  const validGoal = validFrom && validTo && targetLevel > currentLevel;
  const exp = validGoal ? getExp({ from: currentLevel, to: targetLevel }) : 0n;
  const validPace = expPerMinute !== null && expPerMinute > 0;
  const minutes = validGoal && validPace ? exp / BigInt(Math.max(1, Math.round(expPerMinute))) : null;

  return { currentLevel, targetLevel, validFrom, validTo, validGoal, exp, validPace, minutes };
}
