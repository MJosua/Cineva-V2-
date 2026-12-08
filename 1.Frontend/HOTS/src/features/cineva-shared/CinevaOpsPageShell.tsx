import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CinevaVendorTheme } from './CinevaVendorTheme';

export interface CinevaOpsKpi {
  key: string;
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'default' | 'accent' | 'warning' | 'destructive';
  active?: boolean;
  onClick?: () => void;
}

export interface CinevaOpsFilterPill {
  key: string;
  label: string;
  count?: number;
}

export interface CinevaOpsBreadcrumb {
  label: string;
  to?: string;
}

export interface CinevaOpsPageShellProps {
  title: string;
  hint?: string;
  breadcrumbs?: CinevaOpsBreadcrumb[];
  actions?: ReactNode;
  kpis?: CinevaOpsKpi[];
  filters?: CinevaOpsFilterPill[];
  activeFilter?: string;
  onFilterChange?: (key: string) => void;
  filterAriaLabel?: string;
  toolbarExtra?: ReactNode;
  children: ReactNode;
  wrapTheme?: boolean;
}

const TONE_CLASSES: Record<NonNullable<CinevaOpsKpi['tone']>, string> = {
  default: 'border-border bg-card',
  accent: 'border-primary/40 bg-accent/40',
  warning: 'border-amber-500/40 bg-amber-50/50 dark:bg-amber-950/20',
  destructive: 'border-destructive/50 bg-destructive/5',
};

/**
 * Uniform 4-band operational page anatomy for Cineva desks:
 * 1. Header + Primary CTA
 * 2. KPI Tile Strip (clickable quick-filters)
 * 3. Pipeline / Status Filter Pills with (N) counters
 * 4. Actionable Content / Table
 */
export function CinevaOpsPageShell({
  title,
  hint,
  breadcrumbs,
  actions,
  kpis,
  filters,
  activeFilter,
  onFilterChange,
  filterAriaLabel = 'Filter status',
  toolbarExtra,
  children,
  wrapTheme = true,
}: CinevaOpsPageShellProps) {
  const body = (
    <section className="space-y-4">
      {/* Band 1: Header + Primary CTA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {breadcrumbs.map((crumb, index) => (
                <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                  {index > 0 && <span aria-hidden="true">/</span>}
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-foreground hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>

      {/* Band 2: KPI Tile Strip */}
      {kpis && kpis.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Ringkasan metrik">
          {kpis.map((kpi) => {
            const toneClass = TONE_CLASSES[kpi.tone ?? 'default'];
            const activeClass = kpi.active ? 'ring-2 ring-primary border-primary' : '';
            const card = (
              <Card className={`${toneClass} ${activeClass} transition-colors`}>
                <CardContent className="p-3 sm:p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{kpi.label}</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{kpi.value}</p>
                  {kpi.hint && <p className="mt-0.5 text-xs text-muted-foreground">{kpi.hint}</p>}
                </CardContent>
              </Card>
            );
            return kpi.onClick ? (
              <button
                key={kpi.key}
                type="button"
                onClick={kpi.onClick}
                aria-pressed={Boolean(kpi.active)}
                className="min-h-[44px] w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {card}
              </button>
            ) : (
              <div key={kpi.key}>{card}</div>
            );
          })}
        </div>
      )}

      {/* Band 3: Pipeline / Status Filter Pills with (N) counters + optional toolbar controls */}
      {((filters && filters.length > 0) || toolbarExtra) && (
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {filters && filters.length > 0 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label={filterAriaLabel}>
              {filters.map((item) => {
                const pressed = activeFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => onFilterChange?.(item.key)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      pressed
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground hover:bg-accent/50'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.count !== undefined && (
                      <Badge
                        variant={pressed ? 'secondary' : 'outline'}
                        className={pressed ? 'bg-primary-foreground/20 text-primary-foreground border-0' : ''}
                      >
                        {item.count}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {toolbarExtra && <div className="flex flex-wrap items-center gap-2">{toolbarExtra}</div>}
        </div>
      )}

      {/* Band 4: Actionable Content / Table */}
      <div>{children}</div>
    </section>
  );

  return wrapTheme ? <CinevaVendorTheme>{body}</CinevaVendorTheme> : body;
}
