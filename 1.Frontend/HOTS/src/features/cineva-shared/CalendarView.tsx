import { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { PageActions } from './PageActions';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { JobCards } from './JobCards';
import { JobEditor } from './JobEditor';
import { NextStepCard } from './NextStepCard';
import { focusAction } from './focus';
import { useWorkspace } from './WorkspaceContext';
import type { Job } from './model';
import { ResourceScheduler } from '../cineva-hq/ResourceScheduler';

const STORAGE_KEY = 'cineva_calendar_day';
const todayWib = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
const isValidDay = (value: unknown): value is string => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
        return false;
    const [y, m, d] = value.split('-').map(Number), date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};
const initialDay = () => {
    try {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (isValidDay(stored))
            return stored;
    }
    catch { /* sessionStorage unavailable */ }
    return todayWib();
};
/** Shift a yyyy-mm month by delta months, clamping the day to the target month length. */
const shiftDay = (day: string, delta: number) => {
    const [y, m, d] = day.split('-').map(Number), target = new Date(Date.UTC(y, m - 1 + delta, 1));
    const ty = target.getUTCFullYear(), tm = target.getUTCMonth() + 1, last = new Date(Date.UTC(ty, tm, 0)).getUTCDate();
    return `${ty}-${String(tm).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
};
const monthTitle = (month: string) => {
    const [y, m] = month.split('-').map(Number);
    return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
};
export function CalendarView({ onSelect, actorId }: {
    onSelect: (job: Job) => void;
    actorId?: string;
}) {
    const { data } = useWorkspace(), [selected, setSelected] = useState(initialDay), month = selected.slice(0, 7);
    useEffect(() => {
        try {
            sessionStorage.setItem(STORAGE_KEY, selected);
        }
        catch { /* sessionStorage unavailable */ }
    }, [selected]);
    const [adding, setAdding] = useState(false);
    if (!data)
        return null;
    // F4/F5: titik fokus kalender = tanggal terpilih + aksi menambah job di tanggal itu.
    const dayJobs = data.jobs.filter(j => !j.archived && j.scheduledAt.startsWith(selected)).sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
    const [sy, sm, sd] = selected.split('-').map(Number);
    const dayLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(sy, sm - 1, sd)));
    const dayCard = <NextStepCard testId="calendar-day" eyebrow="Tanggal terpilih" title={dayLabel} detail={dayJobs.length ? `${dayJobs.length} job terjadwal · mulai ${dayJobs[0].scheduledAt.slice(11, 16)} WIB` : 'Belum ada job di tanggal ini.'} action={<Button className={`min-h-11 ${focusAction}`} onClick={() => setAdding(true)}><Plus className="mr-2 h-4 w-4"/>Tambah job</Button>}/>;
    const [year, m] = month.split('-').map(Number), days = new Date(Date.UTC(year, m, 0)).getUTCDate(), offset = (new Date(Date.UTC(year, m - 1, 1)).getUTCDay() + 6) % 7;
    const setMonth = (next: string) => {
        const [ny, nm] = next.split('-').map(Number), delta = (ny - year) * 12 + (nm - m);
        setSelected(shiftDay(selected, delta));
    };
    return <section className="space-y-5"><h2 className="sr-only">Kalender & jadwal</h2><PageActions><div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" size="icon" className="h-11 w-11" aria-label="Bulan sebelumnya" onClick={() => setSelected(shiftDay(selected, -1))}><ChevronLeft className="h-4 w-4"/></Button><label className="relative inline-flex min-h-11 min-w-[9rem] cursor-pointer items-center justify-center gap-1 rounded-md px-2 font-medium capitalize hover:bg-muted focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary"><span aria-live="polite">{monthTitle(month)}</span><ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true"/>{/* Satu kontrol: judul bulan = pemilih bulan (input asli transparan di atasnya). */}<input className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Bulan kalender" type="month" value={month} onClick={e => { try {
            e.currentTarget.showPicker();
        }
        catch { /* showPicker unsupported */ } }} onChange={e => { if (/^\d{4}-\d{2}$/.test(e.target.value))
        setMonth(e.target.value); }}/></label><Button type="button" variant="outline" size="icon" className="h-11 w-11" aria-label="Bulan berikutnya" onClick={() => setSelected(shiftDay(selected, 1))}><ChevronRight className="h-4 w-4"/></Button><Button type="button" variant="outline" className="min-h-11" onClick={() => setSelected(todayWib())}>Hari ini</Button></div></PageActions>{dayCard}<Card><CardContent className="p-3 sm:p-5"><div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(day => <div key={day} className="py-2">{day}</div>)}{Array.from({ length: offset }, (_, i) => <div key={`pad-${i}`}/>)}{Array.from({ length: days }, (_, i) => { const day = `${month}-${String(i + 1).padStart(2, '0')}`, count = data.jobs.filter(j => !j.archived && j.scheduledAt.startsWith(day)).length; return <Button key={day} aria-label={`Tanggal ${day}, ${count} job`} aria-pressed={selected === day} variant={selected === day ? 'default' : 'ghost'} className="h-14 min-w-0 flex-col p-1 sm:h-20" onClick={() => setSelected(day)}><span>{i + 1}</span>{count > 0 && <span className="text-xs">{count} job</span>}</Button>; })}</div></CardContent></Card><p className="text-sm text-muted-foreground">Jadwal WIB · {selected} · reminder lokal, belum terhubung kalender eksternal.</p><JobCards showAdd={false} onSelect={onSelect} onlyDate={selected} compact/>{adding && <JobEditor open draft={{ scheduledAt: `${selected}T09:00` }} onClose={() => setAdding(false)}/>}{data.product === 'hq' && <ResourceScheduler actorId={actorId}/>}</section>;
}
