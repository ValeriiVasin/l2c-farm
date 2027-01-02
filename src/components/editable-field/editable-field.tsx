import { Check, Pencil, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface EditableFieldProps {
  field: 'character' | 'comment';
  timestamp: number;
  value?: string;
  onSave: (value: string) => void;
}

export function EditableField({ field, timestamp, value, onSave }: EditableFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editing = draft !== null;
  const label = field === 'character' ? 'Персонаж' : 'Комментарий';
  const cancel = () => setDraft(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  if (draft !== null) {
    return (
      <form
        className="flex min-w-0 items-center gap-1"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft);
          cancel();
        }}
      >
        <Input
          ref={inputRef}
          aria-label={label}
          data-testid={`edit-${field}-input-${timestamp}`}
          className="h-11 min-w-0 flex-1 px-2 text-base lg:h-9 lg:min-w-20 lg:text-sm"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              cancel();
            }
          }}
        />
        <Button type="submit" variant="ghost" size="icon" className="size-11 text-xp lg:size-9" aria-label="Сохранить">
          <Check />
        </Button>
        <Button variant="ghost" size="icon" className="size-11 lg:size-9" aria-label="Отменить" onClick={cancel}>
          <X />
        </Button>
      </form>
    );
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-auto min-h-11 w-full min-w-0 max-w-full justify-start gap-1.5 whitespace-normal px-1 text-left lg:min-h-8 lg:w-auto"
      aria-label={`Изменить: ${label}`}
      data-testid={`edit-${field}-button-${timestamp}`}
      onClick={() => setDraft(value ?? '')}
    >
      <span className="min-w-0 flex-1">
        {value ? (
          <>
            <span className="block text-xs text-muted-foreground lg:hidden">{label}</span>
            <span
              className="block [overflow-wrap:anywhere] text-sm text-foreground"
              data-testid={`${field}-${timestamp}`}
            >
              {value}
            </span>
          </>
        ) : (
          <span data-testid={`${field}-${timestamp}`}>
            <span className="lg:hidden">{field === 'comment' ? 'Добавить комментарий' : 'Персонаж'}</span>
            <span className="hidden whitespace-nowrap lg:inline">не указан</span>
          </span>
        )}
      </span>
      <Pencil className="size-3.5 shrink-0" />
    </Button>
  );
}
