import { formatNumber } from '../helpers/format-number';
import { parseNumber } from '../helpers/parse-number';
import { parseTime } from '../helpers/parse-time';

export interface SessionInput {
  exp: string;
  adena: string;
  time: string;
}

function calculateMetric(input: string, durationMinutes: number | null) {
  const amount = parseNumber(input);
  const valid = Number.isFinite(amount);
  const perMinute = valid && durationMinutes !== null ? amount / durationMinutes : null;

  return {
    valid,
    perMinute,
    hourly: perMinute === null ? '-' : formatNumber(perMinute * 60),
    daily: perMinute === null ? '-' : formatNumber(perMinute * 60 * 24),
  };
}

export function calculateSession(session: SessionInput) {
  const time = parseTime(session.time);
  const durationMinutes = Number.isFinite(time) && time > 0 ? time : null;
  const exp = calculateMetric(session.exp, durationMinutes);
  const adena = calculateMetric(session.adena, durationMinutes);

  return {
    durationMinutes,
    exp,
    adena,
    canSave: durationMinutes !== null && (exp.valid || adena.valid),
  };
}

export type SessionCalculation = ReturnType<typeof calculateSession>;
