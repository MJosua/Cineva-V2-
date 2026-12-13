import { useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Actor } from '../cineva-inquiries/domain';
import { CampaignDesk, type AssignmentPanelProps } from './CampaignDesk';
import { createApiCampaignRepository, trialHeaders } from './apiRepository';
import type { IdentityMap } from './apiMapping';
import { campaignRepository } from './repository';

const apiRoot = ((import.meta.env.VITE_API_URL as string | undefined) || 'http://127.0.0.1:3470').replace(/\/+$/, '');
const defaultUrl = `${apiRoot}/api/cineva/v1`;
const read = (name: string, fallback: string) => { try { return window.localStorage.getItem(name) ?? fallback; } catch { return fallback; } };
const write = (name: string, value: string) => { try { window.localStorage.setItem(name, value); } catch { /* preference only */ } };

const liveIdentities: IdentityMap = (() => {
  const users: Record<string, number> = {
    'hq-1': 101,
    'hq-2': 102,
    'creator-1': 201,
    'creator-2': 202,
  };
  const reverse = new Map<number, string>([
    [101, 'hq-1'], [10, 'hq-1'],
    [102, 'hq-2'], [11, 'hq-2'],
    [201, 'creator-1'], [20, 'creator-1'],
    [202, 'creator-2'], [21, 'creator-2'],
  ]);
  return {
    toFrontend: userId => reverse.get(userId) ?? `user-${userId}`,
    toUserId: id => users[id] ?? 101,
  };
})();

const liveOrTrialHeaders = (actor: Actor): Record<string, string> => {
  try {
    const token = window.localStorage.getItem('hots_tokek');
    if (token) return { Authorization: `Bearer ${token}` };
  } catch { /* fallback to trialHeaders */ }
  return trialHeaders(actor);
};

/** Pemilih sumber data campaign: API Live (MySQL cineva_v2) atau dummy lokal browser. */
export function CampaignSourceDesk(props: { actor: Actor; onIdentityChange: (id: string) => void; renderExecution?: (props: AssignmentPanelProps) => ReactNode; renderFinance?: (props: AssignmentPanelProps) => ReactNode }) {
  const hasLiveToken = (() => { try { return Boolean(window.localStorage.getItem('hots_tokek')); } catch { return false; } })();
  const [source, setSource] = useState<'local' | 'api'>(() => {
    const saved = read('cineva_campaign_source', hasLiveToken ? 'api' : 'local');
    return saved === 'api' ? 'api' : 'local';
  });
  const [url, setUrl] = useState(() => {
    const saved = read('cineva_campaign_api_url', defaultUrl);
    return saved === 'http://127.0.0.1:4300/api/cineva/v1' ? defaultUrl : saved;
  });
  const [applied, setApplied] = useState(url), [version, setVersion] = useState(0);
  const api = useMemo(() => createApiCampaignRepository({
    baseUrl: applied,
    headers: liveOrTrialHeaders,
    identities: hasLiveToken ? liveIdentities : undefined,
  }), [applied, hasLiveToken]);
  const choose = (value: 'local' | 'api') => { setSource(value); write('cineva_campaign_source', value); };
  return <div className="space-y-4">
    <CampaignDesk key={`${source}-${applied}-${version}`} {...props} repository={(source === 'api' ? api : campaignRepository) as typeof campaignRepository}/>
    <details className="rounded-md border border-border p-3 text-sm" data-testid="campaign-source">
      <summary className="flex min-h-11 cursor-pointer items-center font-medium text-muted-foreground">
        {`Pengaturan demo · sumber data: ${source === 'api' ? 'API' : 'Dummy lokal'}`}
      </summary>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="block">Sumber data campaign
          <select aria-label="Sumber data campaign" className="mt-1 block h-11 rounded-md border border-input bg-background px-3" value={source} onChange={event => choose(event.target.value as 'local' | 'api')}>
            <option value="local">Dummy lokal (browser)</option><option value="api">API Live (MySQL cineva_v2)</option></select></label>
        {source === 'api' && <>
          <label className="block w-full flex-1 sm:min-w-[18rem]">Alamat API<Input aria-label="Alamat API" value={url} onChange={event => setUrl(event.target.value)}/></label>
          <Button variant="outline" onClick={() => { write('cineva_campaign_api_url', url); setApplied(url); setVersion(value => value + 1); }}>Terapkan alamat</Button>
          <Button variant="outline" onClick={() => { void api.reload(); setVersion(value => value + 1); }}>Muat ulang</Button>
          <p className="w-full text-xs text-muted-foreground">
            {hasLiveToken
              ? 'Terhubung ke API Live (MySQL cineva_v2) menggunakan sesi login aktif.'
              : 'Mode percobaan tanpa token login: memakai header x-test-principal (hq-1, hq-2, creator-1, creator-2).'}
          </p></>}
      </div>
    </details>
  </div>;
}
