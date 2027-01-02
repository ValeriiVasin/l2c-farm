import { ArrowDown, ArrowUpLeft, Clock3, Gauge, Target } from 'lucide-react';
import { useMemo, useRef } from 'react';
import { maxLevel } from '../../constants/max-level';
import type { ConvertValuesInput } from '../../helpers/convert-values';
import { formatNumber } from '../../helpers/format-number';
import { getExp } from '../../helpers/get-exp';
import { parseNumber } from '../../helpers/parse-number';
import { parseTime } from '../../helpers/parse-time';
import { timeToString } from '../../helpers/time-to-string';
import { CalculatorSection } from '../calculator-section';
import { LevelField } from '../level-field';
import { Button } from '../ui/button';

const fiveYearsInMinutes = 5 * 60 * 24 * 365;
const durationToString = (minutes: bigint): string =>
  minutes > fiveYearsInMinutes ? 'более 5 лет' : timeToString(Number(minutes));

function parseLevel(value: string) {
  const text = value.trim();
  return /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text) ? Number(text.replace(',', '.')) : Number.NaN;
}

interface ExpProps {
  from: string;
  to: string;
  session: ConvertValuesInput;
  onChange: (goal: { from?: string; to?: string }) => void;
  onClear: () => void;
  expanded: boolean;
  onToggle: () => void;
  onShowFarm: () => void;
}

export function Exp({ from, to, session, onChange, onClear, expanded, onToggle, onShowFarm }: ExpProps) {
  const fromRef = useRef<HTMLInputElement>(null);
  const currentLevel = parseLevel(from);
  const targetLevel = parseLevel(to);
  const validFrom = (currentLevel === 0 || currentLevel >= 1) && currentLevel < maxLevel;
  const validTo = targetLevel >= 1 && targetLevel <= maxLevel;
  const validGoal = validFrom && validTo && targetLevel > currentLevel;
  const exp = validGoal ? getExp({ from: currentLevel, to: targetLevel }) : 0n;

  const parsedExp = parseNumber(session.exp);
  const parsedTime = parseTime(session.time);
  const validPace = Number.isFinite(parsedExp) && parsedExp > 0 && Number.isFinite(parsedTime) && parsedTime > 0;
  const hourlyPace = validPace ? formatNumber((parsedExp / parsedTime) * 60) : '';
  const minutes = validGoal && validPace ? exp / BigInt(Math.max(1, Math.round(parsedExp / parsedTime))) : null;
  const duration = minutes === null ? '' : durationToString(minutes);
  const estimatedAt = useMemo(() => {
    if (minutes === null || minutes > fiveYearsInMinutes) return null;
    return new Date(Date.now() + Number(minutes) * 60_000);
  }, [minutes]);
  const targetError =
    to.trim() && !validTo
      ? `От 1 до ${maxLevel}`
      : to.trim() && validFrom && targetLevel <= currentLevel
        ? 'Цель должна быть выше текущего уровня'
        : undefined;

  return (
    <CalculatorSection
      id="leveling"
      title="План прокачки"
      icon={<Target className="size-4 shrink-0 text-xp" aria-hidden="true" />}
      expanded={expanded}
      onToggle={onToggle}
      testId="exping"
      summary={validGoal ? `${from} → ${to}` : undefined}
      actions={
        <Button
          data-testid="clear-levels-button"
          variant="ghost"
          size="sm"
          className="h-11 px-2 lg:h-8 lg:px-1.5"
          aria-label="Сбросить цель"
          disabled={!from && !to}
          onClick={() => {
            onClear();
            fromRef.current?.focus();
          }}
        >
          Сбросить
        </Button>
      }
    >
      <div className="grid gap-2 min-[360px]:grid-cols-2 sm:gap-3">
        <LevelField
          ref={fromRef}
          kind="current"
          min={0}
          max={maxLevel - 1}
          numericValue={currentLevel}
          label="Текущий уровень"
          data-testid="level-from-input"
          placeholder="91.2493"
          value={from}
          onValueChange={(from) => onChange({ from })}
          error={from.trim() && !validFrom ? `От 1 до ${maxLevel - 1} (+ прогресс) или 0` : undefined}
        />
        <LevelField
          kind="target"
          min={1}
          max={maxLevel}
          numericValue={targetLevel}
          label="Целевой уровень"
          data-testid="level-to-input"
          placeholder="92"
          value={to}
          onValueChange={(to) => onChange({ to })}
          error={targetError}
        />
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="h-11 px-2.5 lg:h-7"
          disabled={!validFrom}
          onClick={() => onChange({ to: String(Math.floor(currentLevel) + 1) })}
        >
          След. уровень
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-11 px-2.5 lg:h-7"
          onClick={() => onChange({ to: String(maxLevel) })}
        >
          Макс. {maxLevel}
        </Button>
        <Button
          data-testid="show-farm-pace"
          variant="ghost"
          size="sm"
          className="ml-auto h-11 gap-1 px-1.5 text-xs lg:h-7"
          onClick={onShowFarm}
        >
          <Gauge className="size-3.5" /> {validPace ? `Фарм: ${hourlyPace}/ч` : 'Указать темп'}{' '}
          <ArrowDown className="size-3.5 lg:hidden" />
          <ArrowUpLeft className="hidden size-3.5 lg:block" />
        </Button>
      </div>
      <div
        className={`grid overflow-hidden rounded-lg border border-border ${validGoal && validPace ? 'grid-cols-2' : 'grid-cols-1'}`}
        aria-live="polite"
      >
        <div className="min-w-0 p-3">
          <div className="text-[13px] font-medium text-muted-foreground">Нужно опыта</div>
          <div
            className="mt-1 break-all text-lg font-semibold tracking-tight text-xp tabular-nums sm:text-xl"
            data-testid={validGoal ? 'exp-level-result' : undefined}
          >
            {validGoal ? formatNumber(exp) : '—'}
          </div>
          {validGoal && (
            <p className="mt-1 break-words text-xs leading-snug tabular-nums text-muted-foreground">
              {exp.toLocaleString('ru-RU')} EXP
            </p>
          )}
        </div>
        {validGoal && validPace && (
          <div className="min-w-0 border-l border-border bg-xp-soft p-3">
            <div className="flex items-center gap-1 text-[13px] font-medium text-xp">
              <Clock3 className="size-3.5 shrink-0" /> До цели
            </div>
            <div
              className="mt-1 break-words text-lg font-semibold tracking-tight tabular-nums sm:text-xl"
              data-testid="exp-speed-result"
            >
              {duration || '—'}
            </div>
            {estimatedAt && (
              <time
                data-testid="exp-target-date"
                dateTime={estimatedAt.toISOString()}
                title="Дата по часовому поясу вашего браузера"
                className="mt-1 block text-[13px] font-medium leading-snug tabular-nums"
              >
                ≈ {estimatedAt.toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })}
              </time>
            )}
          </div>
        )}
      </div>
      {validGoal && validPace && (
        <p className="text-right text-xs text-muted-foreground">При непрерывном фарме в текущем темпе</p>
      )}
    </CalculatorSection>
  );
}
