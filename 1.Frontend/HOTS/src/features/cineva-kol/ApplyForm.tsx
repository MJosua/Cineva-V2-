import { useEffect, useRef, useState } from 'react';
import { answersPayload, formatCount, validateAnswers, type AccountSnapshot, type AnswerErrors, type AnswerValues, type FormField } from './kolPilotModel';

const inputClass = 'min-h-[44px] w-full rounded-md border border-input bg-background px-3 text-base';

/**
 * Application form built from the job's own questions. It validates like the server does for fast feedback,
 * shows the server's per-field errors, and never submits twice while a request is running.
 */
export function ApplyForm({ title, fee, account, fields, sending, serverErrors, onSubmit, onCancel }: {
  title: string; fee: string; account: AccountSnapshot | null; fields: FormField[]; sending: boolean;
  serverErrors: AnswerErrors; onSubmit: (answers: AnswerValues) => void; onCancel: () => void;
}) {
  const [values, setValues] = useState<AnswerValues>({});
  const [errors, setErrors] = useState<AnswerErrors>({});
  const firstRef = useRef<HTMLElement | null>(null);
  useEffect(() => { firstRef.current?.focus(); }, []);
  const shown = { ...serverErrors, ...errors };

  const submit = () => {
    const found = validateAnswers(fields, values);
    setErrors(found);
    if (Object.keys(found).length) { (document.getElementById(`answer-${Object.keys(found)[0]}`) as HTMLElement | null)?.focus(); return; }
    onSubmit(answersPayload(fields, values));
  };
  const set = (key: string, value: string) => { setValues(current => ({ ...current, [key]: value })); setErrors(current => { const { [key]: _gone, ...rest } = current; return rest; }); };

  return (
    <div role="dialog" aria-label="Form lamaran" className="space-y-3">
      <p className="text-sm">Kirim lamaran untuk <strong>{title}</strong> dengan fee {fee}?</p>
      {account && <p className="rounded-md bg-muted p-2 text-sm">Akun yang dipakai: <strong>{account.platform} {account.username}</strong>{account.followers != null && <> · {formatCount(account.followers)} pengikut</>}</p>}
      {fields.map((field, index) => {
        const id = `answer-${field.key}`, error = shown[field.key], describedBy = error ? `${id}-error` : undefined;
        const common = { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, value: values[field.key] ?? '', ref: index === 0 ? (node: HTMLElement | null) => { firstRef.current = node; } : undefined };
        return (
          <div key={field.key}>
            <label htmlFor={id} className="mb-1 block text-sm font-medium">{field.label}{field.required ? <span aria-hidden> *</span> : <span className="text-muted-foreground"> (opsional)</span>}</label>
            {field.type === 'textarea' && <textarea {...common} rows={3} maxLength={1000} onChange={event => set(field.key, event.target.value)} className={`${inputClass} py-2`} />}
            {field.type === 'select' && (
              <select {...common} onChange={event => set(field.key, event.target.value)} className={inputClass}>
                <option value="">Pilih…</option>
                {(field.options ?? []).map(option => <option key={option} value={option}>{option}</option>)}
              </select>
            )}
            {(field.type === 'text' || field.type === 'number') && <input {...common} type="text" inputMode={field.type === 'number' ? 'decimal' : 'text'} maxLength={200} onChange={event => set(field.key, event.target.value)} className={inputClass} />}
            {error && <p id={describedBy} className="mt-1 text-sm text-destructive">{error}</p>}
          </div>
        );
      })}
      <div className="flex gap-2">
        <button type="button" disabled={sending} onClick={submit} className="min-h-[44px] flex-1 rounded-md bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-60">{sending ? 'Mengirim…' : fields.length ? 'Kirim lamaran' : 'Ya, kirim lamaran'}</button>
        <button type="button" disabled={sending} onClick={onCancel} className="min-h-[44px] rounded-md border border-border px-4">Batal</button>
      </div>
    </div>
  );
}
