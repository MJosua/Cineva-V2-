import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CalendarDays, UserRound } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkspace } from '../cineva-shared/WorkspaceContext';
import { jobDate, type Job } from '../cineva-shared/model';
import { creatorReferenceClock, formatWib, upcomingJobs } from './CreatorViews';

const iconButton =
  'relative inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
const WEEK = 7 * 24 * 60 * 60 * 1000;

/** K23: pengingat = pola notifikasi di kanan atas header, bukan halaman menu. */
export function ReminderBell({ base, onSelect }: { base: string; onSelect: (job: Job) => void }) {
  const { data } = useWorkspace();
  const [open, setOpen] = useState(false);
  if (!data) return null;

  const upcoming = upcomingJobs(data.jobs);
  const thisWeek = upcoming.filter(
    (job) => jobDate(job.scheduledAt).getTime() - creatorReferenceClock.getTime() <= WEEK
  ).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={iconButton}
        aria-label={thisWeek ? `Pengingat, ${thisWeek} jadwal minggu ini` : 'Pengingat'}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {thisWeek > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 min-w-[1.125rem] rounded-full bg-primary px-1 text-center text-xs font-semibold leading-[1.125rem] text-primary-foreground"
          >
            {thisWeek}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(20rem,calc(100vw-1.5rem))] p-0">
        <p className="border-b border-border px-4 py-3 text-sm font-semibold">Jadwal mendatang</p>
        {upcoming.length ? (
          <ul className="max-h-80 overflow-y-auto py-1">
            {upcoming.slice(0, 5).map((job) => (
              <li key={job.id}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-start gap-2 px-4 py-2 text-left hover:bg-muted"
                  onClick={() => {
                    setOpen(false);
                    onSelect(job);
                  }}
                >
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block break-words text-sm font-medium">{job.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatWib(job.scheduledAt)} WIB · {job.platform}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-3 text-sm text-muted-foreground">Tidak ada jadwal mendatang.</p>
        )}
        <div className="flex border-t border-border">
          <Link
            to={`${base}/reminders`}
            onClick={() => setOpen(false)}
            className="flex min-h-11 flex-1 items-center justify-center text-sm font-medium text-primary hover:bg-muted"
          >
            Semua pengingat
          </Link>
          <Link
            to={`${base}/calendar`}
            onClick={() => setOpen(false)}
            className="flex min-h-11 flex-1 items-center justify-center border-l border-border text-sm font-medium text-primary hover:bg-muted"
          >
            Buka kalender
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** K24: pengaturan setingkat akun (paket, data referensi demo) keluar dari menu utama. */
export function AccountMenu({ base }: { base: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={iconButton} aria-label="Akun">
        <UserRound className="h-5 w-5" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Akun</DropdownMenuLabel>
        <DropdownMenuItem asChild className="min-h-11">
          <Link to={`${base}/subscription`}>Paket Creator</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11">
          <Link to={`${base}/reference`}>Akun referensi Excel</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
