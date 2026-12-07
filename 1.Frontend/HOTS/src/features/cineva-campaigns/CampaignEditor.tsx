import { useState } from 'react';
import { HotsForm } from '../cineva-shared/HotsForm';
import type { Campaign } from './model';
export function CampaignEditor({ ownerId, onSave }: { ownerId: string; onSave: (row: Campaign) => void }) {
  const [error, setError] = useState('');
  return <section className="space-y-3 rounded-md border border-border bg-card p-4">
    <h2 className="font-semibold">Buat campaign baru</h2>
    <div className="[&_.hdf-grid]:grid-cols-1 md:[&_.hdf-grid]:grid-cols-2 lg:[&_.hdf-grid]:grid-cols-3 [&_.hdf-field]:min-w-0">
    <HotsForm schema={{ title: 'Brief campaign', fields: [
      { name: 'title', label: 'Nama campaign', type: 'text', required: true }, { name: 'brand', label: 'Brand campaign', type: 'text', required: true },
      { name: 'audience', label: 'Target audience', type: 'text', required: true },
      { name: 'batch', label: 'Nama batch pertama', type: 'text', required: true }, { name: 'deadline', label: 'Deadline draft', type: 'date', required: true },
      { name: 'sowFee', label: 'Biaya per SOW (Rp, opsional)', type: 'number', minnumber: 0 },
      { name: 'minAge', label: 'Syarat usia minimum (opsional)', type: 'number', minnumber: 13, maxnumber: 100 },
      { name: 'docs', label: 'Dokumen pendaftar', type: 'select', options: [{ value: 'none', label: 'Tidak perlu' }, { value: 'legal', label: 'Lampiran legal' }, { value: 'legal_ktp', label: 'Lampiran legal + KTP' }] },
      { name: 'storyline', label: 'ACC storyline', type: 'select', options: [{ value: 'no', label: 'Tidak wajib' }, { value: 'yes', label: 'Wajib di-ACC sebelum draft' }] },
      { name: 'brief', label: 'Brief campaign', type: 'textarea', required: true }, { name: 'objective', label: 'Objective campaign', type: 'textarea', required: true },
      { name: 'messaging', label: 'Key messaging', type: 'textarea', required: true },
    ] }} submitLabel="Simpan campaign" onSubmit={values => {
      const num = (value: unknown) => (value === undefined || value === null || String(value).trim() === '' ? undefined : Number(value));
      const jobRules = { sowFee: num(values.sowFee), minAge: num(values.minAge), requireLegalDoc: values.docs === 'legal' || values.docs === 'legal_ktp', requireIdCard: values.docs === 'legal_ktp', storylineApprovalRequired: values.storyline === 'yes' };
      try { onSave({ jobRules: Object.fromEntries(Object.entries(jobRules).filter(([, value]) => value !== undefined && value !== false)), id: `campaign-${crypto.randomUUID()}`, ownerId, title: String(values.title), brand: String(values.brand), brief: String(values.brief), objective: String(values.objective), audience: String(values.audience), messaging: String(values.messaging), batches: [{ id: 'batch-1', name: String(values.batch) }], milestones: [{ id: 'draft', title: 'Draft konten', deadline: String(values.deadline) }], assignments: [], products: [] }); setError(''); }
      catch (failure) { setError((failure as Error).message); }
    }}/>
    </div>{error && <p role="alert" className="text-destructive">{error}</p>}
  </section>;
}
