import { Coins, Sparkles } from 'lucide-react';
import { CalculatorField, type CalculatorFieldProps } from './calculator-field';

interface AmountFieldProps extends Omit<CalculatorFieldProps, 'value' | 'onChange' | 'leading'> {
  kind: 'exp' | 'adena';
  value: string;
  onValueChange: (value: string) => void;
}

export function AmountField({ kind, value, onValueChange, ...props }: AmountFieldProps) {
  const isExperience = kind === 'exp';
  const Icon = isExperience ? Sparkles : Coins;

  return (
    <CalculatorField
      {...props}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      leading={
        <span className={isExperience ? 'ml-2.5 shrink-0 text-xp' : 'ml-2.5 shrink-0 text-gold'}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      }
    />
  );
}
