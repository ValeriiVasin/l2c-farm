import { useLocation, useNavigate } from 'react-router-dom';
import type { LevelingGoal } from '../calculations/leveling';
import type { SessionInput } from '../calculations/session';

type CalculatorParams = SessionInput & LevelingGoal;

const defaults: CalculatorParams = { exp: '', adena: '', time: '', from: '', to: '' };

export function useCalculatorParams() {
  const location = useLocation();
  const navigate = useNavigate();
  const query = Object.fromEntries(new URLSearchParams(location.search));
  const inputs = { ...defaults, ...query };

  const searchFor = (updates: Partial<CalculatorParams>) => {
    const next = new URLSearchParams({ ...query, ...updates });
    for (const key of Object.keys(defaults)) {
      if (next.get(key) === '') next.delete(key);
    }
    const search = next.toString();
    return search ? `?${search}` : '';
  };

  return {
    inputs,
    update: (updates: Partial<CalculatorParams>) => {
      navigate({ pathname: location.pathname, search: searchFor(updates), hash: location.hash }, { replace: true });
    },
    sectionUrl: (target: string) => `/${location.search}#${target}`,
    clearTarget: () => navigate({ pathname: '/', search: location.search, hash: '' }, { replace: true }),
    sessionUrl: ({ exp, adena, time }: SessionInput, target: string) => `/${searchFor({ exp, adena, time })}#${target}`,
  };
}
