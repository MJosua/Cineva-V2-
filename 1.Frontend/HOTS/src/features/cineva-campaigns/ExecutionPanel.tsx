import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Actor } from '../cineva-inquiries/domain';
import type { CampaignProduct, TalentAssignment } from './model';
import { approvalLabels, contentApprovalGate, contentApprovalKeys } from '../cineva-services/policies';
import { chooseProduct, getDeliveryExecution, progressFulfillment, readExecution, recordPosting, reviewDraft, submitDraft } from './execution';
import { creatorActionStages, type CreatorStageAction } from './stageGate';
import { stagePlanCalendar, stageWindowState, type StagePlan } from './stages';

interface ExecutionProps {
  assignment: TalentAssignment;
  products: CampaignProduct[];
  actor: Actor;
  onChange: (update: (latest: TalentAssignment) => TalentAssignment) => void;
  stagePlan?: StagePlan;
  hideProductPicker?: boolean;
}
const qualityLabels = { not_submitted: 'Belum dikirim', submitted: 'Menunggu QC', revision_requested: 'Perlu revisi', approved: 'QC disetujui' };
const fulfillmentLabels = { pending: 'Belum diproses', ordered: 'Diproses / dipesan', received: 'Diterima' };
const todayIso = () => new Date().toISOString().slice(0, 10);

function stageGateWarning(stagePlan: StagePlan | undefined, action: CreatorStageAction, verb: string): string | null {
  if (!stagePlan) return null;
  const stageKey = creatorActionStages[stagePlan.templateId]?.[action];
  if (!stageKey) return null;
  try {
    const calendar = stagePlanCalendar(stagePlan);
    const stage = calendar.find(item => item.key === stageKey);
    if (!stage) return null;
    const state = stageWindowState(calendar, stageKey, todayIso(), stagePlan.reopens);
    if (state.open) return null;
    if (state.why === 'not_started') {
      return `Tahap ${stage.label} baru dibuka ${stage.start} s/d ${stage.end}. Belum dapat ${verb}.`;
    }
    return `Tahap ${stage.label} sudah tertutup (${stage.start} s/d ${stage.end}). Minta PIC membuka ulang tahap untuk ${verb}.`;
  } catch {
    return null;
  }
}

function ProductProgress({ assignment, products, actor, onChange, hideProductPicker }: ExecutionProps) {
  const current = readExecution(assignment), product = current.product;
  const [localError, setLocalError] = useState('');
  const run = (update: (latest: TalentAssignment) => TalentAssignment) => {
    try { onChange(update); setLocalError(''); }
    catch (failure) { setLocalError((failure as Error).message); }
  };
  return <section className="space-y-2 rounded-md border border-border bg-card p-3" aria-label="Produk dan fulfillment">
    <h4 className="font-semibold">Status produk & pemenuhan</h4>
    <p className="text-sm break-words">Pilihan: {product.choice === 'selected' ? `${product.name} · ${product.variant}` : 'Belum dipilih'} · Pemenuhan: {fulfillmentLabels[product.fulfillment]}</p>
    {localError && <p role="alert" className="text-xs text-destructive">{localError}</p>}
    {!hideProductPicker && actor.product === 'creator' && product.fulfillment === 'pending' && products.length > 0 && <label className="block space-y-1 text-sm">Pilih produk campaign<select
      aria-label={`Pilihan produk ${assignment.creatorName}`} className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-3" value={product.productId ?? ''}
      onChange={event => { const id = event.target.value; if (id) run(latest => chooseProduct(latest, actor, products, id, current.revision)); }}>
      <option value="">Pilih produk...</option>{products.map(item => <option key={item.id} value={item.id}>{item.name} · {item.variant}</option>)}</select></label>}
    {!products.length && <p className="text-sm text-muted-foreground">Campaign ini tidak memiliki katalog produk.</p>}
    <div className="flex flex-wrap gap-2">
      {actor.product === 'hq' && product.choice === 'selected' && product.fulfillment === 'pending' && <Button variant="outline" size="sm" onClick={() => run(latest => progressFulfillment(latest, actor, 'ordered', current.revision))}>Proses produk</Button>}
      {product.fulfillment === 'ordered' && <Button variant="outline" size="sm" onClick={() => run(latest => progressFulfillment(latest, actor, 'received', current.revision))}>Tandai produk diterima</Button>}
    </div>
    <p className="text-xs text-muted-foreground">Pilihan produk, pemenuhan, QC, dan payout tercatat sebagai progres terpisah.</p>
  </section>;
}

function DeliverableProgress({ assignment, actor, onChange, deliverableId, stagePlan }: Omit<ExecutionProps, 'products' | 'hideProductPicker'> & { deliverableId: string }) {
  const [draftUrl, setDraftUrl] = useState(''), [draftNote, setDraftNote] = useState(''), [reviewNote, setReviewNote] = useState('');
  const [postUrl, setPostUrl] = useState(''), [postedAt, setPostedAt] = useState(''), [approvals, setApprovals] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState('');
  const [postError, setPostError] = useState('');
  const approvalGate = contentApprovalGate(approvals);
  const target = assignment.deliverables.find(item => item.id === deliverableId)!;
  const current = readExecution(assignment), delivery = getDeliveryExecution(assignment, deliverableId), draft = delivery.drafts.at(-1);
  const owner = target.outputOwner ?? (target.postingRequired ? 'creator' : 'brand');
  const draftClosedMsg = actor.product === 'creator' ? stageGateWarning(stagePlan, 'draft', 'mengirim draft') : null;
  const postingClosedMsg = actor.product === 'creator' ? stageGateWarning(stagePlan, 'posting', 'menyimpan posting') : null;

  return <article className="space-y-3 rounded-md border border-border bg-card p-3 sm:p-4" aria-label={`Eksekusi ${target.title}`}>
    <div className="space-y-0.5">
      <h4 className="font-semibold break-words leading-snug">{target.title}</h4>
      <p className="text-xs text-muted-foreground break-words sm:text-sm">{target.platform} · {owner === 'brand' ? 'Asset brand' : 'Output Creator'} · {target.postingRequired ? 'Wajib posting' : 'Tanpa posting'} · Deadline {target.deadline}</p>
    </div>
    <p role="status" className="text-sm font-medium">{qualityLabels[delivery.status]}{draft ? ` · Draft versi ${draft.version}` : ''}{delivery.posting ? ` · Posting ${delivery.posting.postedAt}` : ''}</p>
    {draft && <p className="text-sm break-words"><a className="underline text-primary" href={draft.url} target="_blank" rel="noreferrer">Buka draft versi {draft.version}</a>{draft.note ? ` · ${draft.note}` : ''}</p>}
    {delivery.reviews.at(-1)?.note && <p className="text-sm break-words">Catatan QC: {delivery.reviews.at(-1)?.note}</p>}
    {actor.product === 'creator' && ['not_submitted', 'revision_requested'].includes(delivery.status) && <form className="space-y-2.5" onSubmit={event => {
      event.preventDefault();
      if (draftClosedMsg) {
        setSubmitError(draftClosedMsg);
        return;
      }
      try {
        onChange(latest => submitDraft(latest, actor, deliverableId, { url: draftUrl, note: draftNote }, current.revision));
        setSubmitError('');
      } catch (failure) {
        setSubmitError((failure as Error).message);
      }
    }}>
      <label className="block min-w-0 space-y-1 text-sm">
        <span className="block break-words font-medium">URL draft</span>
        <Input className="w-full min-w-0" aria-label={`URL draft ${target.title}`} type="url" required value={draftUrl} onChange={event => setDraftUrl(event.target.value)} placeholder="https://example.test/draft"/>
      </label>
      <label className="block min-w-0 space-y-1 text-sm">
        <span className="block font-medium">Catatan draft</span>
        <Textarea className="w-full min-w-0" aria-label={`Catatan draft ${target.title}`} value={draftNote} onChange={event => setDraftNote(event.target.value)} maxLength={2000}/>
      </label>
      <div className="space-y-2">
        <Button type="submit" aria-label={`Kirim draft ${target.title}`} className="w-full whitespace-normal text-center sm:w-auto">Kirim draft</Button>
        {(submitError || draftClosedMsg) && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive break-words">
            {submitError || draftClosedMsg}
          </p>
        )}
      </div>
    </form>}
    {actor.product === 'hq' && delivery.status === 'submitted' && draft && <div className="space-y-2.5">
      <label className="block min-w-0 space-y-1 text-sm">Catatan QC<Textarea className="mt-1 w-full min-w-0" aria-label={`Catatan QC ${target.title}`} value={reviewNote} onChange={event => setReviewNote(event.target.value)} maxLength={2000}/></label>
      <fieldset className="space-y-1 text-sm"><legend className="font-medium">Persetujuan hasil kerja (dua lapis)</legend>
        {contentApprovalKeys.map(key => <label key={key} className="flex min-h-11 items-center gap-3"><input type="checkbox" aria-label={`${approvalLabels[key]} ${target.title}`} checked={approvals.includes(key)}
          onChange={event => setApprovals(list => event.target.checked ? [...list, key] : list.filter(item => item !== key))}/>{approvalLabels[key]}{key === 'client' ? ' (pemegang utama)' : ''}</label>)}
        {!approvalGate.open && <p className="text-xs text-muted-foreground">Setujui hanya setelah {approvalGate.missing.map(key => approvalLabels[key]).join(' dan ')} diterima. HQ mencatat keduanya.</p>}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="whitespace-normal text-center" aria-label={`Minta revisi ${target.title}`} onClick={() => {
          try {
            onChange(latest => reviewDraft(latest, actor, deliverableId, { decision: 'revision_requested', note: reviewNote, draftVersion: draft.version }, current.revision));
            setSubmitError('');
          } catch (failure) {
            setSubmitError((failure as Error).message);
          }
        }}>Minta revisi</Button>
        <Button className="whitespace-normal text-center" aria-label={`Setujui QC ${target.title}`} disabled={!approvalGate.open} onClick={() => {
          try {
            onChange(latest => reviewDraft(latest, actor, deliverableId, { decision: 'approved', note: reviewNote, draftVersion: draft.version, approvals }, current.revision));
            setSubmitError('');
          } catch (failure) {
            setSubmitError((failure as Error).message);
          }
        }}>Setujui QC</Button>
      </div>
      {submitError && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive break-words">{submitError}</p>}
    </div>}
    {actor.product === 'creator' && target.postingRequired && owner === 'creator' && delivery.status === 'approved' && !delivery.posting && <form className="space-y-2.5" onSubmit={event => {
      event.preventDefault();
      if (postingClosedMsg) {
        setPostError(postingClosedMsg);
        return;
      }
      try {
        onChange(latest => recordPosting(latest, actor, deliverableId, { url: postUrl, postedAt }, current.revision));
        setPostError('');
      } catch (failure) {
        setPostError((failure as Error).message);
      }
    }}>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="block min-w-0 space-y-1 text-sm">URL posting<Input className="w-full min-w-0" aria-label={`URL posting ${target.title}`} type="url" required value={postUrl} onChange={event => setPostUrl(event.target.value)}/></label>
        <label className="block min-w-0 space-y-1 text-sm">Tanggal posting (WIB)<Input className="w-full min-w-0" aria-label={`Tanggal posting ${target.title}`} type="date" required value={postedAt} onChange={event => setPostedAt(event.target.value)}/></label>
      </div>
      <div className="space-y-2">
        <Button type="submit" aria-label={`Simpan posting ${target.title}`} className="w-full whitespace-normal text-center sm:w-auto">Simpan posting</Button>
        {(postError || postingClosedMsg) && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive break-words">
            {postError || postingClosedMsg}
          </p>
        )}
      </div>
    </form>}
    {delivery.posting && <a className="inline-block text-sm underline text-primary break-all" href={delivery.posting.url} target="_blank" rel="noreferrer">Buka posting</a>}
    {!!delivery.drafts.length && <details className="text-sm"><summary className="cursor-pointer">Riwayat draft & QC</summary><ol className="mt-2 space-y-1">{delivery.drafts.map(item => <li key={item.version} className="break-words">Draft {item.version}: {new Date(item.submittedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB{delivery.reviews.filter(review => review.draftVersion === item.version).map(review => <span key={`${review.draftVersion}-${review.decision}`}> · {qualityLabels[review.decision]} oleh {review.actor}{review.note ? `: ${review.note}` : ''}</span>)}</li>)}</ol></details>}
  </article>;
}

export function ExecutionPanel(props: ExecutionProps) {
  return <section className="space-y-3" aria-label={`Eksekusi assignment ${props.assignment.creatorName}`}>
    <ProductProgress {...props}/>
    <h3 className="font-semibold">Deliverable & QC</h3>
    <div className="space-y-3">
      {props.assignment.deliverables.map(deliverable => <DeliverableProgress key={deliverable.id} assignment={props.assignment} actor={props.actor} onChange={props.onChange} deliverableId={deliverable.id} stagePlan={props.stagePlan}/>)}
    </div>
  </section>;
}
