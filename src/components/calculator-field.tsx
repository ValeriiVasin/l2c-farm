import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Input } from './ui/input';

export interface CalculatorFieldProps extends ComponentProps<'input'> {
  label: string;
  hint?: string;
  error?: string;
  labelIcon?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  afterControl?: ReactNode;
}

export function CalculatorField({
  label,
  hint,
  error,
  id,
  labelIcon,
  leading,
  trailing,
  afterControl,
  className,
  ...props
}: CalculatorFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;

  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={inputId} className="flex items-center gap-1.5 text-sm font-medium">
        {labelIcon}
        {label}
      </label>
      <div className="flex min-w-0 items-center gap-2">
        <div
          className={cn(
            'flex min-w-0 flex-1 items-center rounded-xl border border-input bg-field transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring',
            error && 'border-destructive',
          )}
        >
          {leading}
          <Input
            id={inputId}
            className={cn(
              'h-11 flex-1 rounded-xl border-0 bg-transparent px-3 text-lg font-semibold shadow-none focus-visible:border-0 focus-visible:ring-0',
              leading && 'pl-2',
              trailing && 'pr-2',
              className,
            )}
            aria-invalid={Boolean(error)}
            aria-describedby={hint || error ? descriptionId : undefined}
            {...props}
          />
          {trailing}
        </div>
        {afterControl}
      </div>
      {(hint || error) && (
        <p id={descriptionId} className={error ? 'text-[13px] text-destructive' : 'text-[13px] text-muted-foreground'}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
