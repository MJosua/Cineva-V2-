import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Actor } from '../cineva-inquiries/domain';
import type { Campaign, CampaignProduct, TalentAssignment } from './model';
import { chooseProduct, readExecution } from './execution';
import { creatorActionStages } from './stageGate';
import { stagePlanCalendar, stageWindowState, type StagePlan } from './stages';
import { confirmReceipt, readWorkflow, reportProductIssue, reviewerLabels, reviewStoryline, saveAddress, storylineStatus, submitStoryline, workflowSteps, type StepState, type StorylineReviewer } from './workflow';

const tone: Record<StepState, string> = { done: 'bg-primary text-primary-foreground', active: 'bg-primary/25 text-foreground', issue: 'bg-destructive/20 text-destructive', pending: 'bg-muted text-muted-foreground' };
const stateLabel: Record<StepState, string> = { done: 'Selesai', active: 'Berjalan', issue: 'Perlu tindakan', pending: 'Belum' };
const todayIso = () => new Date().toISOString().slice(0, 10);

function closedStageNotice(stagePlan: StagePlan | undefined, stageKey: string | undefined, actionLabel: string): string | null {
  if (!stagePlan || !stageKey) return null;
  try {
    const calendar = stagePlanCalendar(stagePlan);
    const stage = calendar.find(item => item.key === stageKey);
    if (!stage) return null;
    const state = stageWindowState(calendar, stageKey, todayIso(), stagePlan.reopens);
    if (state.open) return null;
    if (state.why === 'not_started') {
      return `Tahap ${stage.label} baru dibuka ${stage.start} s/d ${stage.end}. Belum bisa ${actionLabel}.`;
    }
    return `Tahap ${stage.label} sudah tertutup (${stage.start} s/d ${stage.end}). Minta PIC membuka ulang tahap untuk ${actionLabel}.`;
  } catch {
    return null;
  }
}

/** Papan progres semua creator dalam satu campaign: baris per creator, kolom per langkah (pengganti sheet progress). */
export function WorkflowBoard({ campaign }: { campaign: Campaign }) {
  if (!campaign.assignments.length) return null;
  const rows = campaign.assignments.map(item => ({ item, steps: workflowSteps(item) }));
  return <section className="space-y-2 rounded-md border border-border bg-card p-4" aria-label="Progres creator" data-testid="workflow-board">
    <h3 className="font-semibold">Progres per creator</h3>
    <div className="w-full max-w-full overflow-x-auto"><table className="min-w-[720px] w-full text-xs">
      <thead><tr><th className="sticky left-0 z-10 bg-card p-1.5 text-left">Creator</th>{rows[0].steps.map(step => <th key={step.key} className="p-1.5 text-left">{step.label}</th>)}</tr></thead>
      <tbody>{rows.map(({ item, steps }) => <tr key={item.id} className="border-t border-border">
        <td className="sticky left-0 z-10 bg-card p-1.5 font-medium">{item.creatorName}</td>
        {steps.map(step => <td key={step.key} className="p-1.5"><span className={`block rounded px-1.5 py-0.5 ${tone[step.state]}`} title={step.detail}>{stateLabel[step.state]}</span></td>)}
      </tr>)}</tbody>
    </table></div>
    <p className="text-xs text-muted-foreground">Detail tiap tahap ada di panel creator di bawah. Draft, posting, insight, dan payment dibaca dari panel pelaksanaan dan keuangan.</p>
  </section>;
}

/** Langkah creator: alamat pengiriman, pilih & terima produk + laporan 1x24 jam, setor dan review storyline. */
export function CreatorWorkflowPanel({ assignment, actor, onChange, storylineRequired, products, stagePlan }: {
  assignment: TalentAssignment;
  actor: Actor;
  onChange: (update: (row: TalentAssignment) => TalentAssignment) => void;
  storylineRequired?: boolean;
  products?: CampaignProduct[];
  stagePlan?: StagePlan;
}) {
  const flow = readWorkflow(assignment), story = storylineStatus(assignment), own = actor.product === 'creator' && actor.id === assignment.creatorId, hq = actor.product === 'hq';
  const execution = readExecution(assignment), product = execution.product;
  const [recipient, setRecipient] = useState(''), [phone, setPhone] = useState(''), [full, setFull] = useState('');
  const [issue, setIssue] = useState(''), [photo, setPhoto] = useState(''), [storyText, setStoryText] = useState('');
  const [reviewer, setReviewer] = useState<StorylineReviewer>('kol_manager'), [note, setNote] = useState(''), [error, setError] = useState('');
  const [storyError, setStoryError] = useState('');
  const now = () => new Date().toISOString();
  const act = (update: (row: TalentAssignment) => TalentAssignment) => { try { onChange(update); setError(''); } catch (failure) { setError((failure as Error).message); } };
  const steps = workflowSteps(assignment);

  const deliveryStageKey = stagePlan?.templateId === 'kol-produk-ic100' ? 'checkout' : stagePlan?.templateId === 'reguler-bulanan' ? 'barang' : undefined;
  const deliveryClosedMsg = own ? closedStageNotice(stagePlan, deliveryStageKey, 'konfirmasi penerimaan produk') : null;
  const storylineStageKey = stagePlan ? creatorActionStages[stagePlan.templateId]?.storyline : undefined;
  const storylineClosedMsg = own ? closedStageNotice(stagePlan, storylineStageKey, 'mengirim storyline') : null;

  return <section className="space-y-4 rounded-md border border-border bg-card p-3 sm:p-4" aria-label={`Alur kerja ${assignment.creatorName}`}>
    <div className="space-y-2">
      <h4 className="font-semibold">Alur kerja creator</h4>
      <ol className="flex flex-wrap gap-1.5 text-xs">{steps.map((step, i) => <li key={step.key} className={`rounded px-2 py-0.5 ${tone[step.state]}`} title={step.detail}>{i + 1}. {step.label}</li>)}</ol>
    </div>
    {error && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

    <div className="space-y-2 border-t border-border/70 pt-3 text-sm">
      <p className="font-medium">1. Alamat pengiriman</p>
      {flow.address ? <p className="break-words">{own || hq ? `${flow.address.recipient} · ${flow.address.phone} · ${flow.address.full}` : 'Sudah diisi'}</p> : !own && <p className="text-muted-foreground">Belum diisi creator.</p>}
      {own && !flow.address && <form className="grid grid-cols-1 gap-2 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); act(row => saveAddress(row, actor, { recipient, phone, full }, now())); }}>
        <Input className="w-full min-w-0" aria-label="Nama penerima" placeholder="Nama penerima" value={recipient} onChange={event => setRecipient(event.target.value)}/>
        <Input className="w-full min-w-0" aria-label="Telepon penerima" type="tel" inputMode="tel" autoComplete="tel" placeholder="Nomor telepon aktif" value={phone} onChange={event => setPhone(event.target.value)}/>
        <Textarea className="w-full min-w-0 sm:col-span-2" aria-label="Alamat lengkap" placeholder="Alamat rumah lengkap + patokan" value={full} onChange={event => setFull(event.target.value)}/>
        <Button type="submit" className="sm:col-span-2">Simpan alamat</Button>
      </form>}
    </div>

    <div className="space-y-2 border-t border-border/70 pt-3 text-sm">
      <p className="font-medium">2. Pilih produk & konfirmasi terima produk</p>
      {products && products.length > 0 && (
        <div className="space-y-1.5 rounded-md border border-border/70 bg-background/60 p-2.5">
          <p className="text-xs text-muted-foreground">
            Pilihan produk: <span className="font-medium text-foreground">{product.choice === 'selected' ? `${product.name} · ${product.variant}` : 'Belum dipilih'}</span>
          </p>
          {own && product.fulfillment === 'pending' && (
            <label className="block space-y-1 text-xs font-medium">
              Pilih varian produk terlebih dahulu
              <select
                aria-label={`Pilihan produk ${assignment.creatorName}`}
                className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm font-normal"
                value={product.productId ?? ''}
                onChange={event => {
                  const id = event.target.value;
                  if (id) act(latest => chooseProduct(latest, actor, products, id, execution.revision));
                }}
              >
                <option value="">Pilih produk...</option>
                {products.map(item => <option key={item.id} value={item.id}>{item.name} · {item.variant}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
      {flow.receipt ? <p className="break-words">Diterima {flow.receipt.receivedAt.slice(0, 16).replace('T', ' ')}{flow.receipt.issue ? ` · Dilaporkan: ${flow.receipt.issue.note} (${flow.receipt.issue.photoName})` : ''}</p> : <p className="text-muted-foreground">Penerimaan produk belum dikonfirmasi.</p>}
      {own && !flow.receipt && (
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            className="whitespace-normal text-center"
            disabled={Boolean(deliveryClosedMsg)}
            onClick={() => act(row => confirmReceipt(row, actor, now()))}
          >
            Produk sudah saya terima
          </Button>
          {deliveryClosedMsg && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{deliveryClosedMsg}</p>}
        </div>
      )}
      {own && flow.receipt && !flow.receipt.issue && <form className="grid grid-cols-1 gap-2 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); act(row => reportProductIssue(row, actor, issue, photo, now())); }}>
        <Input className="w-full min-w-0" aria-label="Masalah produk" placeholder="Cacat produksi / salah kirim" value={issue} onChange={event => setIssue(event.target.value)}/>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-input px-4 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-primary">Pilih berkas<input className="sr-only" aria-label="Foto bukti produk" type="file" accept=".png,.jpg,.jpeg" onChange={event => setPhoto(event.target.files?.[0]?.name ?? '')}/></label>
          <span className="min-w-0 break-all text-muted-foreground">{photo || 'Belum ada berkas'}</span>
        </div>
        <Button type="submit" variant="outline" className="whitespace-normal text-center sm:col-span-2">Laporkan produk tidak sesuai (maks 1x24 jam)</Button>
      </form>}
    </div>

    <div className="space-y-2 border-t border-border/70 pt-3 text-sm">
      <p className="font-medium">3. Storyline {storylineRequired ? '(wajib ACC sebelum draft)' : '(opsional)'}</p>
      {(flow.storyline?.submissions ?? []).map(item => <div key={item.version} className="rounded border border-border p-2">
        <p className="text-xs text-muted-foreground">Versi {item.version} · {item.submittedAt.slice(0, 10)}</p><p className="whitespace-pre-wrap break-words">{item.text}</p>
        {flow.storyline!.reviews.filter(review => review.version === item.version).map((review, i) => <p key={i} className="text-xs">{reviewerLabels[review.reviewer]}: {review.decision === 'approved' ? 'ACC' : 'Revisi'}{review.note ? ` · ${review.note}` : ''}</p>)}
      </div>)}
      {own && (story === 'not_submitted' || story === 'revision_requested') && <form className="space-y-2" onSubmit={event => {
        event.preventDefault();
        if (storylineClosedMsg) { setStoryError(storylineClosedMsg); return; }
        try { onChange(row => submitStoryline(row, actor, storyText, now())); setStoryText(''); setStoryError(''); }
        catch (failure) { setStoryError((failure as Error).message); }
      }}>
        <Textarea className="w-full min-w-0" aria-label="Storyline" placeholder="Scene, visual, VO, teks layar" value={storyText} onChange={event => setStoryText(event.target.value)}/>
        <div className="space-y-2">
          <Button type="submit" className="whitespace-normal text-center">{story === 'revision_requested' ? 'Kirim revisi storyline' : 'Setor storyline'}</Button>
          {(storyError || storylineClosedMsg) && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{storyError || storylineClosedMsg}</p>}
        </div>
      </form>}
      {hq && story === 'submitted' && <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <select aria-label="Peninjau storyline" className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-3" value={reviewer} onChange={event => setReviewer(event.target.value as StorylineReviewer)}>
          {Object.entries(reviewerLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
        <Input aria-label="Catatan feedback storyline" className="w-full min-w-0 sm:col-span-2" placeholder="Feedback STL" value={note} onChange={event => setNote(event.target.value)}/>
        <Button onClick={() => { act(row => reviewStoryline(row, actor, 'approved', reviewer, note, now())); setNote(''); }}>ACC</Button>
        <Button variant="outline" onClick={() => { act(row => reviewStoryline(row, actor, 'revision_requested', reviewer, note, now())); setNote(''); }}>Minta revisi</Button>
        <p className="text-xs text-muted-foreground sm:col-span-3">ACC dari KOL Manager membuka setor draft. Feedback client/zone dicatat sebagai riwayat.</p>
      </div>}
    </div>
    <p className="text-xs text-muted-foreground">Langkah 4–7 (draft, posting, insight H+7, payment) ada di panel pelaksanaan dan keuangan di bawah.</p>
  </section>;
}
