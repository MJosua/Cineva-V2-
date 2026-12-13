import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';

/**
 * F4/F5 (cineva_focus_hierarchy_audit_2026_12_13): satu kartu "langkah berikutnya" per layar.
 * - Judul adalah informasi paling menonjol di layar (F4). Halaman lain tidak boleh punya teks setara.
 * - Progres opsional ("2 dari 4 langkah") memanfaatkan goal gradient: makin dekat selesai, makin terdorong.
 * - `action` = tepat satu tombol berkelas `focusAction` (F1). Aksi lain lewat `secondary` (link/outline).
 * - Garis emas di kiri adalah aksen non-teks (F3); emas tidak dipakai sebagai warna teks.
 */
export function NextStepCard({
  eyebrow = 'Langkah berikutnya',
  title,
  detail,
  progress,
  action,
  secondary,
  testId,
}: {
  eyebrow?: string;
  title: ReactNode;
  detail?: ReactNode;
  progress?: { done: number; total: number; label: string };
  action?: ReactNode;
  secondary?: ReactNode;
  testId?: string;
}) {
  const pct = progress && progress.total > 0 ? Math.round((100 * progress.done) / progress.total) : 0;
  return (
    <Card className="min-w-0 border-l-4 border-l-[hsl(var(--cineva-focus))]" data-cineva-surface="next-step" data-testid={testId}>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{eyebrow}</p>
          <h2 className="break-words text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{title}</h2>
          {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
          {progress && (
            <div className="space-y-1 pt-1">
              <div
                role="progressbar"
                aria-label={progress.label}
                aria-valuemin={0}
                aria-valuemax={progress.total}
                aria-valuenow={progress.done}
                className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-muted"
              >
                <div className="h-full rounded-full bg-[hsl(var(--cineva-focus))] transition-[width] duration-300" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-muted-foreground">{progress.label}</p>
            </div>
          )}
        </div>
        {(action || secondary) && (
          <div className="flex flex-wrap items-center gap-3 sm:shrink-0 sm:justify-end">
            {action}
            {secondary}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
