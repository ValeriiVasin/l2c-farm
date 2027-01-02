import { Check, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface EditFieldInlineProps {
  initialValue?: string;
  testId: string;
  label: string;
  onChange: (value: string) => void;
  onCancel: () => void;
}

export function EditFieldInline({ initialValue = '', testId, label, onChange, onCancel }: EditFieldInlineProps) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  return (
    <form
      className="flex min-w-0 items-center gap-1"
      onSubmit={(event) => {
        event.preventDefault();
        onChange(value);
      }}
    >
      <Input
        ref={inputRef}
        aria-label={label}
        data-testid={testId}
        className="h-11 min-w-0 flex-1 px-2 text-base lg:h-9 lg:min-w-20 lg:text-sm"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            onCancel();
          }
        }}
      />
      <Button type="submit" variant="ghost" size="icon" className="size-11 text-xp lg:size-9" aria-label="Сохранить">
        <Check />
      </Button>
      <Button variant="ghost" size="icon" className="size-11 lg:size-9" aria-label="Отменить" onClick={onCancel}>
        <X />
      </Button>
    </form>
  );
}
