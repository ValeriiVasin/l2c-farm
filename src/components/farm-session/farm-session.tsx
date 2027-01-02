import { Check, Clock3, Coins, Gauge, Pin, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { SessionCalculation, SessionInput } from '../../calculations/session';
import { timeToString } from '../../helpers/time-to-string';
import { AmountField } from '../amount-field';
import { CalculatorField } from '../calculator-field';
import { CalculatorSection } from '../calculator-section';
import { Button } from '../ui/button';

interface FarmSessionProps {
  session: SessionInput;
  values: SessionCalculation;
  onChange: (updates: Partial<SessionInput>) => void;
  onClear: () => void;
  onPin: () => boolean;
  expanded: boolean;
  onToggle: () => void;
}

const durationIncrements = [
  { label: '+10м', minutes: 10 },
  { label: '+20м', minutes: 20 },
  { label: '+1ч', minutes: 60 },
];

export function FarmSession({ session, values, onChange, onClear, onPin, expanded, onToggle }: FarmSessionProps) {
  const expRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ session: string; saved: boolean } | null>(null);
  const sessionKey = JSON.stringify(session);
  const currentFeedback = feedback?.session === sessionKey ? feedback : null;

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(null), 2200);
    return () => window.clearTimeout(timeout);
  }, [feedback]);
  const showResults = values.canSave;

  const addTime = (minutes: number) => {
    onChange({ time: timeToString((values.durationMinutes ?? 0) + minutes) });
  };

  return (
    <CalculatorSection
      id="farm"
      title="Сессия фарма"
      icon={<Gauge className="size-4 shrink-0 text-gold" aria-hidden="true" />}
      expanded={expanded}
      onToggle={onToggle}
      summary={showResults && values.exp.valid ? `${values.exp.hourly} опыта / ч` : undefined}
      actions={
        <>
          <Button
            data-testid="clear-button"
            variant="ghost"
            size="sm"
            className="h-11 px-2 lg:h-8 lg:px-1.5"
            aria-label="Сбросить сессию"
            disabled={!session.exp && !session.adena && !session.time}
            onClick={() => {
              onClear();
              expRef.current?.focus();
            }}
          >
            Сбросить
          </Button>
          <Button
            data-testid="pin-button"
            size="sm"
            className="h-11 min-w-28 lg:h-8"
            disabled={!showResults}
            aria-disabled={currentFeedback?.saved || undefined}
            onClick={() => {
              if (currentFeedback?.saved) return;
              setFeedback({ session: sessionKey, saved: onPin() });
            }}
          >
            {currentFeedback?.saved ? <Check /> : <Pin />}
            {currentFeedback ? (currentFeedback.saved ? 'Сохранено' : 'Не сохранено') : 'Сохранить'}
          </Button>
          <span role="status" className="sr-only">
            {currentFeedback
              ? currentFeedback.saved
                ? 'Сессия сохранена в истории'
                : 'Не удалось сохранить сессию'
              : ''}
          </span>
        </>
      }
    >
      <div className="grid gap-2 min-[360px]:grid-cols-2 sm:gap-3">
        <AmountField
          ref={expRef}
          kind="exp"
          label="Опыт за сессию"
          data-testid="exp"
          placeholder="250kk"
          value={session.exp}
          onValueChange={(exp) => onChange({ exp })}
          error={session.exp.trim() && !values.exp.valid ? 'Например, 250kk' : undefined}
        />
        <AmountField
          kind="adena"
          label="Адена"
          data-testid="adena"
          placeholder="15kk"
          value={session.adena}
          onValueChange={(adena) => onChange({ adena })}
          error={session.adena.trim() && !values.adena.valid ? 'Например, 15kk' : undefined}
        />
      </div>
      <CalculatorField
        label="Длительность, мин"
        data-testid="time"
        placeholder="80 или 1ч 20м"
        value={session.time}
        leading={<Clock3 className="ml-2.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
        onChange={(event) => onChange({ time: event.target.value })}
        error={session.time.trim() && values.durationMinutes === null ? 'Например, 80 или 1ч 20м' : undefined}
        afterControl={
          <fieldset className="flex shrink-0 gap-1">
            <legend className="sr-only">Прибавить время</legend>
            {durationIncrements.map(({ label, minutes }) => (
              <Button
                key={minutes}
                variant="outline"
                size="sm"
                className="h-11 min-w-11 px-2 text-xs tabular-nums"
                aria-label={`Прибавить ${minutes} минут`}
                onClick={() => addTime(minutes)}
              >
                {label}
              </Button>
            ))}
          </fieldset>
        }
      />
      <div
        className="overflow-hidden rounded-lg border border-border"
        data-testid={showResults ? 'results' : undefined}
        aria-live="polite"
      >
        <div className="grid grid-cols-[minmax(4rem,0.65fr)_1fr_1fr] items-center gap-2 bg-muted/60 px-3 py-1.5 text-[13px] font-medium text-muted-foreground">
          <span>Темп</span>
          <span className="text-right">За 1 час</span>
          <span className="text-right">За 24 часа</span>
        </div>
        <div className="grid grid-cols-[minmax(4rem,0.65fr)_1fr_1fr] items-center gap-2 px-3 py-2">
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            <Sparkles className="size-4 text-xp" /> Опыт
          </span>
          <span
            className="min-w-0 break-all text-right text-base font-semibold tabular-nums text-xp"
            data-testid={showResults ? 'section-exp-hourly' : undefined}
          >
            {showResults ? values.exp.hourly : '—'}
          </span>
          <span
            className="min-w-0 break-all text-right text-base font-semibold tabular-nums text-xp"
            data-testid={showResults ? 'section-exp-daily' : undefined}
          >
            {showResults ? values.exp.daily : '—'}
          </span>
        </div>
        <div className="grid grid-cols-[minmax(4rem,0.65fr)_1fr_1fr] items-center gap-2 border-t border-border px-3 py-2">
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            <Coins className="size-4 text-gold" /> Адена
          </span>
          <span
            className="min-w-0 break-all text-right text-base font-semibold tabular-nums text-gold"
            data-testid={showResults ? 'section-adena-hourly' : undefined}
          >
            {showResults ? values.adena.hourly : '—'}
          </span>
          <span
            className="min-w-0 break-all text-right text-base font-semibold tabular-nums text-gold"
            data-testid={showResults ? 'section-adena-daily' : undefined}
          >
            {showResults ? values.adena.daily : '—'}
          </span>
        </div>
      </div>
    </CalculatorSection>
  );
}
