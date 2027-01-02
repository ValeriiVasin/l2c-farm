import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-11 w-full min-w-0 rounded-lg border border-input bg-field px-3.5 text-base font-medium tabular-nums text-foreground outline-none transition-colors placeholder:font-normal placeholder:text-placeholder focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive disabled:bg-muted disabled:text-disabled-foreground',
        className,
      )}
      {...props}
      autoComplete="off"
    />
  );
}
