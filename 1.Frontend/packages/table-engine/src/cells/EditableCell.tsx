/**
 * @hots/table-engine — inline editable cell
 * Head (assembles all parts): src/ReusableTableEngine.tsx
 * Source: HOTS/src/components/report/ReusableTableEngine.tsx via the package monolith, lines 164–216 (split 2026-10-06).
 */

import { useEffect, useRef, useState } from 'react';
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@hots/ui-kit';
import { ExternalLink } from 'lucide-react';

import type { ReusableColumn } from '../types';

export function EditableCell<T extends Record<string, any>>({
  row,
  column,
  current,
  onSave,
}: {
  row: T;
  column: ReusableColumn<T>;
  current: unknown;
  onSave: (row: T, field: string, value: string) => Promise<void> | void;
}) {
  const [value, setValue] = useState(String(current ?? ''));
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const skipBlurSave = useRef(false);
  const editType = column.editType ?? 'text';
  const fieldKey = column.onSaveField || String(column.key);

  useEffect(() => {
    setValue(String(current ?? ''));
    setFailed(false);
  }, [current]);

  const commit = async (nextValue: string) => {
    if (nextValue === String(current ?? '')) return;
    setPending(true);
    setFailed(false);
    try {
      await onSave(row, fieldKey, nextValue);
    } catch (_error) {
      setValue(String(current ?? ''));
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  if (editType === 'select') {
    const options = column.editOptions ?? [];
    return (
      <Select
        value={value}
        disabled={pending}
        onValueChange={(nextValue) => {
          setValue(nextValue);
          void commit(nextValue);
        }}
      >
        <SelectTrigger
          aria-invalid={failed}
          title={failed ? 'Save failed. The previous value was restored.' : undefined}
          className="h-8 min-w-28 bg-white aria-[invalid=true]:border-red-500"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  const inputEl = (
    <Input
      type={editType === 'date' ? 'date' : editType === 'url' ? 'url' : 'text'}
      value={value}
      disabled={pending}
      aria-invalid={failed}
      title={failed ? 'Save failed. The previous value was restored.' : undefined}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => {
        if (skipBlurSave.current) { skipBlurSave.current = false; return; }
        void commit(value);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          skipBlurSave.current = true;
          setValue(String(current ?? ''));
          event.currentTarget.blur();
        }
      }}
      className="h-8 min-w-20 bg-white aria-[invalid=true]:border-red-500"
    />
  );

  if (editType === 'url' && value.trim()) {
    return (
      <div className="flex items-center gap-1">
        {inputEl}
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          title="Open link"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return inputEl;
}
