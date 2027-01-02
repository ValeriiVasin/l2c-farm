import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

interface CalculatorSectionProps {
  id: 'farm' | 'leveling';
  title: string;
  icon: ReactNode;
  expanded: boolean;
  onToggle: () => void;
  summary?: string;
  actions?: ReactNode;
  children: ReactNode;
  testId?: string;
}

export function CalculatorSection({
  id,
  title,
  icon,
  expanded,
  onToggle,
  summary,
  actions,
  children,
  testId,
}: CalculatorSectionProps) {
  const headingId = `${id}-heading`;
  const contentId = `${id}-content`;
  const pointsLeft = (id === 'farm' && expanded) || (id === 'leveling' && !expanded);
  const DesktopChevron = pointsLeft ? ChevronLeft : ChevronRight;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-testid={testId}
      className={cn(
        'min-w-0 p-3 sm:p-4',
        id === 'farm' && 'border-t border-border lg:order-first lg:border-t-0 lg:border-r',
        !expanded && 'lg:bg-muted/35',
      )}
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <h2 id={headingId} className="min-w-0 flex-1 text-base font-semibold">
          <button
            type="button"
            data-testid={`${id}-toggle`}
            aria-label={title}
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={onToggle}
            className={cn(
              'flex min-h-11 lg:min-h-8 w-full min-w-0 items-center gap-1.5 rounded-md text-left hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              !expanded && 'lg:flex-col lg:items-stretch lg:gap-1',
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {icon}
              <span className={cn('min-w-0 truncate', !expanded && 'lg:hidden')}>{title}</span>
              {!expanded && (
                <span className="hidden min-w-0 truncate lg:inline">{id === 'farm' ? 'Фарм' : 'Прокачка'}</span>
              )}
              <ChevronDown
                className={cn(
                  'size-4 shrink-0 text-muted-foreground transition-transform lg:hidden',
                  !expanded && '-rotate-90',
                )}
                aria-hidden="true"
              />
              <DesktopChevron className="hidden size-4 shrink-0 text-muted-foreground lg:block" aria-hidden="true" />
            </span>
            {!expanded && summary && (
              <span className="ml-auto truncate text-xs font-medium tabular-nums text-muted-foreground lg:ml-0 lg:pl-6">
                {summary}
              </span>
            )}
          </button>
        </h2>
        {expanded && actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      </div>
      <div id={contentId} hidden={!expanded} className="mx-auto mt-2 max-w-[740px] space-y-2 lg:mt-3 lg:space-y-3">
        {children}
      </div>
    </section>
  );
}
