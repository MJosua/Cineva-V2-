import { useState } from 'react';
import { HotsForm } from '../cineva-shared/HotsForm';
import type { Campaign, TalentAssignment } from './model';
export function AssignmentEditor({ campaign, onSave }: { campaign: Campaign; onSave: (row: TalentAssignment) => void }) {
  const [error, setError] = useState('');
  return <section className="space-y-3 rounded-md border border-border bg-card p-4">
    <h3 className="font-semibold">Tambah talent assignment</h3>
    <div className="[&_.hdf-grid]:grid-cols-1 md:[&_.hdf-grid]:grid-cols-2 lg:[&_.hdf-grid]:grid-cols-3 [&_.hdf-field]:min-w-0">
    <HotsForm schema={{ title: 'Talent assignment', fields: [
      { name: 'batchId', label: 'Batch assignment', type: 'select', required: true, options: campaign.batches.map(batch => ({ value: batch.id, label: batch.name })) },
      { name: 'creatorId', label: 'Identitas Creator', type: 'select', required: true, options: ['creator-1', 'creator-2'] },
      { name: 'creatorName', label: 'Nama talent', type: 'text', required: true },
      { name: 'platform', label: 'Platform utama', type: 'select', required: true, options: ['Instagram', 'TikTok', 'YouTube', 'Threads', 'Facebook', 'Shopee'] },
      { name: 'handle', label: 'Akun sosial utama', type: 'text', required: true },
      { name: 'followers', label: 'Follower snapshot (kosong bila belum tersedia)', type: 'number', minnumber: 0 },
      { name: 'capturedAt', label: 'Tanggal snapshot akun', type: 'date', required: true },
      { name: 'deliverable', label: 'Output 1 (SOW utama)', type: 'text', required: true },
      { name: 'output', label: 'Tujuan output 1', type: 'select', required: true, options: [{ value: 'creator', label: 'Posting Creator' }, { value: 'brand', label: 'Asset brand' }] },
      { name: 'deadline', label: 'Deadline output 1', type: 'date', required: true },
      { name: 'deliverable2', label: 'Output 2 (opsional, lintas platform / >1 posting)', type: 'text' },
      { name: 'platform2', label: 'Platform output 2 (opsional)', type: 'select', options: ['Instagram', 'TikTok', 'YouTube', 'Threads', 'Facebook', 'Shopee', 'Brand asset'] },
      { name: 'handle2', label: 'Akun sosial 2 (opsional, lintas platform)', type: 'text' },
      { name: 'output2', label: 'Tujuan output 2 (opsional)', type: 'select', options: [{ value: 'creator', label: 'Posting Creator' }, { value: 'brand', label: 'Asset brand' }] },
      { name: 'deadline2', label: 'Deadline output 2 (opsional)', type: 'date' },
    ] }} submitLabel="Simpan assignment" onSubmit={values => {
      try {
        const capturedAt = String(values.capturedAt);
        const primaryPlatform = String(values.platform);
        const socialProfiles: TalentAssignment['socialProfiles'] = [
          { platform: primaryPlatform, handle: String(values.handle), followers: String(values.followers ?? '').trim() ? Number(values.followers) : null, capturedAt },
        ];
        const extraHandle = String(values.handle2 ?? '').trim();
        const extraPlatformRaw = String(values.platform2 ?? '').trim();
        if (extraHandle) {
          const secondPlatform = extraPlatformRaw && extraPlatformRaw !== 'Brand asset' ? extraPlatformRaw : primaryPlatform;
          socialProfiles.push({ platform: secondPlatform, handle: extraHandle, followers: null, capturedAt });
        }
        const deliverables: TalentAssignment['deliverables'] = [
          { id: 'output-1', title: String(values.deliverable), platform: primaryPlatform, deadline: String(values.deadline), postingRequired: values.output === 'creator', outputOwner: values.output === 'creator' ? 'creator' : 'brand' },
        ];
        const extraTitle = String(values.deliverable2 ?? '').trim();
        if (extraTitle) {
          const extraPlatform = extraPlatformRaw || primaryPlatform;
          const extraDeadline = String(values.deadline2 ?? '').trim() || String(values.deadline);
          const extraOutput = String(values.output2 ?? '').trim();
          const isBrandAsset = extraOutput === 'brand' || (!extraOutput && extraPlatform === 'Brand asset');
          deliverables.push({ id: 'output-2', title: extraTitle, platform: extraPlatform, deadline: extraDeadline, postingRequired: !isBrandAsset, outputOwner: isBrandAsset ? 'brand' : 'creator' });
        }
        onSave({ id: `assignment-${crypto.randomUUID()}`, batchId: String(values.batchId), creatorId: String(values.creatorId), creatorName: String(values.creatorName), socialProfiles, deliverables });
        setError('');
      } catch (failure) { setError((failure as Error).message); }
    }}/>
    </div>{error && <p role="alert" className="text-destructive">{error}</p>}
  </section>;
}
