import { useAppSelector } from '@/hooks/useAppSelector';
import { StudioPreview } from '../content-studio/Studio';
import { ScreenTitle } from './KolShell';

/**
 * Content Studio mounted for Creator Space (/kol/studio) and Admin/Founder Ops (/ops/studio).
 * Uses StudioPreview with role-scoped actor id; no fallback from authenticated APIs.
 */
export function KolStudioScreen({ mode = 'creator' }: { mode?: 'creator' | 'hq' }) {
  const user = useAppSelector(state => state.auth.user);
  const userId = user?.user_id ?? '1';
  const actor = {
    id: mode === 'hq' ? `hq-${userId}` : `creator-${userId}`,
    product: mode,
  };

  return (
    <section className="space-y-4">
      <ScreenTitle
        title="Content Studio"
        hint={
          mode === 'hq'
            ? 'Mode Admin / Founder: susun template, tinjau & setujui QC konten kreator, serta atur jadwal publikasi.'
            : 'Mode Kreator: buat slide, caption, dan ajukan konten untuk review QC tim Cineva.'
        }
      />
      <StudioPreview actor={actor} />
    </section>
  );
}
