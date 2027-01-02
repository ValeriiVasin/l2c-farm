import { Bookmark, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { calculateSession } from '../../calculations/session';
import { defaultCharacterName } from '../../constants/default-character-name';
import { defaultComment } from '../../constants/default-comment';
import type { PinnedResult } from '../../hooks/use-pinned-results';
import { EditableField } from '../editable-field/editable-field';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface PinnedResultsProps {
  items: PinnedResult[];
  storageFailed: boolean;
  sessionUrl: (item: PinnedResult) => string;
  onApply: () => void;
  onChange: (timestamp: number, field: 'character' | 'comment', value: string) => void;
  onRemove: (timestamp: number) => void;
  onClear: () => void;
}

function formatDate(timestamp: number) {
  const date = new Date(timestamp);
  return `${date.toLocaleDateString('ru-RU')} ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
}

export function PinnedResults({
  items,
  storageFailed,
  sessionUrl,
  onApply,
  onChange,
  onRemove,
  onClear,
}: PinnedResultsProps) {
  const rows = useMemo(() => items.map((item) => ({ ...item, calculation: calculateSession(item) })), [items]);

  return (
    <Card id="history" aria-labelledby="history-heading" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
            <Bookmark className="size-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="history-heading" className="text-sm font-semibold sm:text-base tracking-tight">
                История фарма
              </h2>
              {items.length > 0 && (
                <span className="rounded-md bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
                  {items.length}
                </span>
              )}
            </div>
          </div>
        </div>
        {items.length > 0 && (
          <Button
            data-testid="clear-pinned-results-button"
            variant="ghost"
            size="sm"
            className="h-11 lg:h-9"
            onClick={() => {
              if (window.confirm('Удалить все сохранённые сессии?')) onClear();
            }}
          >
            <Trash2 /> Очистить историю
          </Button>
        )}
      </div>
      {storageFailed && (
        <p className="px-5 pb-3 text-sm text-destructive" role="alert">
          Не удалось записать данные в память браузера.
        </p>
      )}
      {rows.length === 0 ? (
        <div className="border-t border-border bg-muted/30 px-4 py-4 text-center text-[13px] text-muted-foreground">
          Нет сохранённых сессий
        </div>
      ) : (
        <table className="history-table" data-testid="pinned-results-table">
          <thead>
            <tr>
              {['Дата сессии', 'Персонаж', 'Опыт / сутки', 'Адена / сутки', 'Комментарий', ''].map((label, index) => (
                <th key={label || 'actions'} scope="col" className={index === 5 ? 'w-36' : undefined}>
                  {label || <span className="sr-only">Действия</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.timestamp}>
                <td className="history-date font-medium tabular-nums lg:whitespace-nowrap">
                  <time dateTime={new Date(item.timestamp).toISOString()}>{formatDate(item.timestamp)}</time>
                </td>
                <td className="history-meta" data-label="Персонаж">
                  <EditableField
                    field="character"
                    timestamp={item.timestamp}
                    value={item.character}
                    defaultDisplayValue={defaultCharacterName}
                    onChange={(timestamp, value) => onChange(timestamp, 'character', value)}
                  />
                </td>
                <td data-label="Опыт / сутки" className="history-metric font-semibold tabular-nums text-xp">
                  {item.calculation.exp.daily}
                </td>
                <td data-label="Адена / сутки" className="history-metric font-semibold tabular-nums text-gold">
                  {item.calculation.adena.daily}
                </td>
                <td className={item.comment ? 'history-meta history-comment' : 'history-meta'} data-label="Комментарий">
                  <EditableField
                    field="comment"
                    timestamp={item.timestamp}
                    value={item.comment}
                    defaultDisplayValue={defaultComment}
                    onChange={(timestamp, value) => onChange(timestamp, 'comment', value)}
                  />
                </td>
                <td className="history-actions">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      data-testid={`results-link-${item.timestamp}`}
                      aria-label={`Применить сессию от ${formatDate(item.timestamp)}`}
                      to={sessionUrl(item)}
                      onClick={(event) => {
                        if (
                          event.button === 0 &&
                          !event.metaKey &&
                          !event.ctrlKey &&
                          !event.shiftKey &&
                          !event.altKey
                        ) {
                          onApply();
                        }
                      }}
                      className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-input px-2 text-xs font-medium text-xp hover:bg-accent lg:h-8"
                    >
                      Применить
                    </Link>
                    <Button
                      data-testid={`remove-item-${item.timestamp}`}
                      variant="ghost"
                      size="icon"
                      className="size-11 hover:text-destructive lg:size-9"
                      aria-label="Удалить сессию"
                      onClick={() => onRemove(item.timestamp)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}
