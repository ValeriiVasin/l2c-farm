import { Minus, Plus, Target, TrendingUp } from 'lucide-react';
import { CalculatorField, type CalculatorFieldProps } from './calculator-field';
import { Button } from './ui/button';

interface LevelFieldProps
  extends Omit<CalculatorFieldProps, 'value' | 'onChange' | 'inputMode' | 'leading' | 'trailing'> {
  kind: 'current' | 'target';
  'data-testid': string;
  value: string;
  numericValue: number;
  min: number;
  max: number;
  onValueChange: (value: string) => void;
}

export function LevelField({
  kind,
  value,
  numericValue,
  min,
  max,
  onValueChange,
  label,
  'data-testid': testId,
  ...props
}: LevelFieldProps) {
  const hasLevel = Number.isFinite(numericValue);
  const Icon = kind === 'current' ? TrendingUp : Target;
  const step = (direction: -1 | 1) => {
    const raw = hasLevel
      ? direction === 1
        ? Math.floor(numericValue) + 1
        : Math.ceil(numericValue) - 1
      : Math.max(1, min);
    const next = Math.min(max, Math.max(min, raw));
    onValueChange(String(next));
  };

  return (
    <CalculatorField
      {...props}
      label={label}
      labelIcon={<Icon className="size-3.5 shrink-0 text-xp" aria-hidden="true" />}
      data-testid={testId}
      value={value}
      inputMode="decimal"
      onChange={(event) => onValueChange(event.target.value)}
      className="px-0.5 text-center text-base sm:text-lg"
      leading={
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 rounded-l-xl rounded-r-none border-r border-input bg-muted/40 text-foreground hover:text-foreground lg:w-10"
          aria-label={`Уменьшить: ${label.toLowerCase()}`}
          data-testid={`${testId}-decrement`}
          onClick={() => step(-1)}
          disabled={!hasLevel || numericValue <= min}
        >
          <Minus />
        </Button>
      }
      trailing={
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 rounded-l-none rounded-r-xl border-l border-input bg-muted/40 text-foreground hover:text-foreground lg:w-10"
          aria-label={`Увеличить: ${label.toLowerCase()}`}
          data-testid={`${testId}-increment`}
          onClick={() => step(1)}
          disabled={hasLevel && numericValue >= max}
        >
          <Plus />
        </Button>
      }
    />
  );
}
