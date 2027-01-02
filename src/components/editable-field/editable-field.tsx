import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { EditFieldInline } from '../edit-field-inline/edit-field-inline';
import { Button } from '../ui/button';

interface EditableFieldProps {
  field: 'character' | 'comment';
  timestamp: number;
  value?: string;
  defaultDisplayValue: string;
  onChange: (timestamp: number, value: string) => void;
}

export function EditableField({ field, timestamp, value, defaultDisplayValue, onChange }: EditableFieldProps) {
  const [isEdit, setIsEdit] = useState(false);
  const label = field === 'character' ? 'Персонаж' : 'Комментарий';

  if (isEdit)
    return (
      <EditFieldInline
        initialValue={value}
        label={label}
        testId={`edit-${field}-input-${timestamp}`}
        onChange={(updatedValue) => {
          onChange(timestamp, updatedValue);
          setIsEdit(false);
        }}
        onCancel={() => setIsEdit(false)}
      />
    );

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-auto min-h-11 w-full min-w-0 max-w-full justify-start gap-1.5 whitespace-normal px-1 text-left lg:min-h-8 lg:w-auto"
      aria-label={`Изменить: ${label}`}
      data-testid={`edit-${field}-button-${timestamp}`}
      onClick={() => setIsEdit(true)}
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
            <span className="hidden whitespace-nowrap lg:inline">{defaultDisplayValue}</span>
          </span>
        )}
      </span>
      <Pencil className="size-3.5 shrink-0" />
    </Button>
  );
}
