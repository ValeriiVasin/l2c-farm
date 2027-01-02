export function parseTime(time: string): number {
  const value = time.toLowerCase().replace(/д/g, 'd').replace(/ч/g, 'h').replace(/м/g, 'm').replace(/\s+/g, '');

  if (/^\d+$/.test(value)) {
    const minutes = Number(value);
    return Number.isFinite(minutes) && minutes > 0 ? minutes : Number.NaN;
  }

  // Each unit may appear once, in descending order.
  const match = /^(?:(\d+)d)?(?:(\d+)h)?(?:(\d+)m)?$/.exec(value);
  if (!match) return Number.NaN;

  const [, days = '0', hours = '0', minutes = '0'] = match;
  const result = Number(days) * (24 * 60) + Number(hours) * 60 + Number(minutes);
  return result === 0 ? Number.NaN : result;
}
