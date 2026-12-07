import { budgetSummary } from './budget';
import type { CampaignBudget } from './budgetModel';
import { EDITOR_PROGRESS_HEADERS, toEditorProgressRows } from './contentPlannerSheet';
import { engagementRate, payoutStatus, readFinance, totalPaid, type InsightSnapshot } from './finance';
import type { Campaign, TalentAssignment } from './model';

/** Additive optional fields introduced by matrix-model for type-safe optional access. */
export type MatrixCampaignExt = Campaign & {
  brandInstagram?: string;
  briefUrl?: string;
  driveFolderUrl?: string;
  assessmentUrl?: string;
  keepMonths?: number;
};

export type MatrixBudgetExt = CampaignBudget & {
  finalTalentCount?: number;
  productReceivable?: number;
  cinevaSharePercent?: number;
};

export type MatrixAssignmentExt = TalentAssignment & {
  allDataDriveUrl?: string;
  dataStatus?: 'incomplete' | 'in_progress' | 'completed';
};

export type SheetCell = string | number;
export type SheetAoA = SheetCell[][];

export interface MatrixParsedCampaignMeta {
  title?: string;
  brand?: string;
  brandInstagram?: string;
  keepMonths?: number;
  dealBudget?: number;
  finalBudget?: number;
  targetTalents?: number;
  finalTalents?: number;
}

export interface MatrixParsedKol {
  name: string;
  platform: string;
  handle: string;
  followers: number | null;
  sow: string;
  fee: number | null;
  postUrl: string;
}

export interface MatrixParsedEr {
  kolName: string;
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  erPercent: number | null;
  note: string;
}

export interface MatrixTemplateParseResult {
  campaignMeta: MatrixParsedCampaignMeta;
  kols: MatrixParsedKol[];
  erRows: MatrixParsedEr[];
  totalLines: number;
}

const PAYOUT_LABELS: Record<ReturnType<typeof payoutStatus>, string> = {
  not_requested: 'Belum diajukan',
  requested: 'Diajukan',
  processing: 'Diproses',
  partial: 'Sebagian dibayar',
  paid: 'Lunas',
};

const DATA_STATUS_LABELS: Record<'incomplete' | 'in_progress' | 'completed', string> = {
  incomplete: 'Belum Lengkap',
  in_progress: 'Proses',
  completed: 'Lengkap',
};

const formatRupiah = (value: number | null | undefined): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `${value < 0 ? '-' : ''}Rp${Math.abs(Math.round(value)).toLocaleString('id-ID')}`;
};

const escapeHtml = (raw: string | number | null | undefined): string =>
  (raw === null || raw === undefined ? '' : String(raw))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const escapeTsvCell = (value: SheetCell | null | undefined): string => {
  const str = value === null || value === undefined ? '' : String(value);
  return /[\t"\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

export const aoaToTsv = (aoa: SheetAoA): string =>
  aoa.map(row => row.map(cell => escapeTsvCell(cell)).join('\t')).join('\n');

function latestInsightFor(assignment: TalentAssignment, deliverableId: string): InsightSnapshot | undefined {
  const list = (assignment.finance?.insights ?? []).filter(item => item.deliverableId === deliverableId);
  return list.length ? list[list.length - 1] : undefined;
}

function addWorkingDays(isoDate: string, workingDays: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '-';
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return '-';
  let added = 0;
  while (added < workingDays) {
    date.setUTCDate(date.getUTCDate() + 1);
    const day = date.getUTCDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return date.toISOString().slice(0, 10);
}

function latestPostedDate(assignment: TalentAssignment): string | null {
  let latest: string | null = null;
  for (const deliverable of assignment.deliverables) {
    const postedAt = assignment.execution?.deliverables?.[deliverable.id]?.posting?.postedAt;
    if (postedAt && (!latest || postedAt > latest)) latest = postedAt;
  }
  return latest;
}

const slugifyFilename = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'campaign';

/** 3-block Array-of-Arrays matching MATRIX CAMPAIGN DATA 2026. */
export function buildMatrixSheetAoA(campaign: Campaign): SheetAoA {
  const ext = campaign as MatrixCampaignExt;
  const budgetExt = campaign.budget as MatrixBudgetExt | undefined;
  const summary = budgetSummary(campaign);
  const batchMap = new Map(campaign.batches.map(batch => [batch.id, batch.name]));

  const targetTalents = budgetExt?.targetTalents ?? campaign.assignments.length;
  const finalTalents = budgetExt?.finalTalentCount ?? campaign.assignments.length;
  const dealCap = summary?.cap ?? 0;
  const handling = summary?.handling ?? 0;
  const pool = summary?.pool ?? 0;
  const committed = summary?.committed ?? campaign.assignments.reduce((s, a) => s + readFinance(a).feeAmount, 0);
  const paid = summary?.paid ?? campaign.assignments.reduce((s, a) => s + totalPaid(readFinance(a)), 0);
  const marginBase = summary?.margin ?? (summary ? summary.cap - summary.committed : 0);
  const sharePercent = typeof budgetExt?.cinevaSharePercent === 'number' && Number.isFinite(budgetExt.cinevaSharePercent)
    ? budgetExt.cinevaSharePercent
    : 60;
  const partnerPercent = Math.max(0, 100 - sharePercent);
  const cinevaShare = Math.round((marginBase * sharePercent) / 100);
  const partnerShare = marginBase - cinevaShare;
  const productReceivable = typeof budgetExt?.productReceivable === 'number' && Number.isFinite(budgetExt.productReceivable)
    ? budgetExt.productReceivable
    : campaign.assignments.reduce((s, a) => s + readFinance(a).productBenefitAmount, 0);

  const rows: SheetAoA = [
    ['MATRIX CAMPAIGN DATA 2026', campaign.title],
    ['Brand', campaign.brand, 'Instagram Brand', ext.brandInstagram ?? '-'],
    ['Objective', campaign.objective, 'Keep Konten', ext.keepMonths ? `${ext.keepMonths} bulan` : '-'],
    ['Audience', campaign.audience, 'Link Brief', ext.briefUrl ?? '-'],
    ['Key Messaging', campaign.messaging, 'Link Drive Rekap', ext.driveFolderUrl ?? '-'],
    ['Link Assessment', ext.assessmentUrl ?? '-', 'Jumlah Batch', campaign.batches.length],
    [],
    ['BLOK 1 — DETAIL BUDGET (DEAL AWAL VS FINAL & SHARE CINEVA)'],
    ['Komponen', 'Deal Awal', 'Final / Realisasi', 'Keterangan'],
    ['Jumlah Talent (KOL)', targetTalents, finalTalents, 'Target awal vs talent terkonfirmasi/final'],
    ['Plafon / Budget Client', dealCap, summary?.clientRevenue ?? dealCap, 'Total nilai kontrak client'],
    ['Biaya Penanganan / Admin', handling, handling, 'Handling fee / admin Cineva'],
    ['Anggaran KOL (Pool)', pool, committed, 'Plafon bersih vs realisasi fee KOL'],
    ['Total Dibayarkan ke KOL', 0, paid, 'Payout terealisasi'],
    ['Sisa / Margin Operasional', pool, marginBase, 'Selisih pendapatan/plafon terhadap realisasi'],
    [`Cineva Share (${sharePercent}%)`, '', cinevaShare, `Alokasi ${sharePercent}% untuk Cineva`],
    [`Partner / Ops Share (${partnerPercent}%)`, '', partnerShare, `Alokasi ${partnerPercent}% pendamping`],
    ['Piutang Produk', '', productReceivable, 'Total nilai produk / benefit non-tunai'],
    [],
    ['BLOK 2 — DATA KOL MULTI-PLATFORM'],
    ['No', 'Batch', 'Nama KOL', 'Platform & Akun', 'Total Followers', 'SOW / Deliverable', 'Status Data', 'Link All Data Drive', 'Fee Disepakati', 'Sudah Dibayar', 'Status Payout', 'Link Posting'],
  ];

  campaign.assignments.forEach((assignment, index) => {
    const aExt = assignment as MatrixAssignmentExt;
    const finance = readFinance(assignment);
    const accounts = assignment.socialProfiles.map(p => `${p.platform}: ${p.handle}`).join(' | ');
    const followers = assignment.socialProfiles.reduce((s, p) => s + (p.followers ?? 0), 0);
    const sow = assignment.deliverables.map(d => `${d.title} (${d.platform})`).join('; ');
    const postLinks = assignment.deliverables
      .map(d => assignment.execution?.deliverables?.[d.id]?.posting?.url ?? '')
      .filter(Boolean)
      .join(' | ');
    rows.push([
      index + 1,
      batchMap.get(assignment.batchId) ?? '',
      assignment.creatorName,
      accounts,
      followers,
      sow,
      aExt.dataStatus ? DATA_STATUS_LABELS[aExt.dataStatus] : '-',
      aExt.allDataDriveUrl ?? '',
      finance.feeAmount,
      totalPaid(finance),
      PAYOUT_LABELS[payoutStatus(finance)],
      postLinks,
    ]);
  });

  rows.push([], ['BLOK 3 — PENILAIAN ER (VIEWS-BASED) & NOTES'], [
    'No', 'Nama KOL', 'Deliverable', 'Platform', 'Tanggal Posting',
    'Views', 'Likes', 'Comments', 'Shares', 'Saves', 'Reposts', 'Total Interaksi', 'ER (%)', 'Catatan Konten',
  ]);

  let erIndex = 0;
  for (const assignment of campaign.assignments) {
    for (const deliverable of assignment.deliverables) {
      erIndex += 1;
      const delivery = assignment.execution?.deliverables?.[deliverable.id];
      const m = latestInsightFor(assignment, deliverable.id)?.metrics;
      const er = m ? engagementRate(m) : null;
      const interactions =
        m && m.likes !== null && m.comments !== null && m.shares !== null && m.saves !== null && m.reposts !== null
          ? m.likes + m.comments + m.shares + m.saves + m.reposts
          : '';
      const latestReviewNote = delivery?.reviews?.length ? delivery.reviews[delivery.reviews.length - 1].note : '';
      rows.push([
        erIndex,
        assignment.creatorName,
        deliverable.title,
        deliverable.platform,
        delivery?.posting?.postedAt || deliverable.deadline || '',
        m?.views ?? '', m?.likes ?? '', m?.comments ?? '', m?.shares ?? '', m?.saves ?? '', m?.reposts ?? '',
        interactions,
        er === null ? '' : Number(er.toFixed(2)),
        deliverable.editorialMeta?.editorNote || latestReviewNote || deliverable.editorialMeta?.hook || '',
      ]);
    }
  }

  return rows;
}

/** TEMPLATE PROGRESS KONTEN table for Editor Production workflow. */
export function buildEditorProgressAoA(campaign: Campaign): SheetAoA {
  const rows = toEditorProgressRows(campaign);
  return [
    [...EDITOR_PROGRESS_HEADERS],
    ...rows.map(row => [
      row.batchName, row.format, row.hookCover, row.copywritingScript, row.shotlist,
      row.editorNote, row.editorName, row.revisionDeadline, row.status, row.eLink,
    ]),
  ];
}

/** REKAP ALL CAMPAIGN 2026 summary across all HQ campaigns. */
export function buildRekap2026AoA(campaigns: Campaign[]): SheetAoA {
  const rows: SheetAoA = [
    ['REKAP ALL CAMPAIGN 2026'],
    ['No', 'Campaign', 'Brand', 'Target Talent', 'Final Talent', 'Total Deliverable', 'Tayang (Live)', 'Plafon / Budget Client', 'Realisasi Fee KOL', 'Sudah Dibayar', 'Sisa / Margin', 'Piutang Produk', 'Keep (Bulan)', 'Drive Rekap'],
  ];

  const totals = { target: 0, final: 0, deliverables: 0, live: 0, cap: 0, committed: 0, paid: 0, margin: 0, receivable: 0 };

  campaigns.forEach((campaign, index) => {
    const ext = campaign as MatrixCampaignExt;
    const budgetExt = campaign.budget as MatrixBudgetExt | undefined;
    const summary = budgetSummary(campaign);
    const targetTalents = budgetExt?.targetTalents ?? campaign.assignments.length;
    const finalTalents = budgetExt?.finalTalentCount ?? campaign.assignments.length;
    let deliverables = 0, live = 0, fbCommitted = 0, fbPaid = 0, fbProduct = 0;
    for (const assignment of campaign.assignments) {
      const f = readFinance(assignment);
      fbCommitted += f.feeAmount;
      fbPaid += totalPaid(f);
      fbProduct += f.productBenefitAmount;
      deliverables += assignment.deliverables.length;
      live += assignment.deliverables.filter(d => Boolean(assignment.execution?.deliverables?.[d.id]?.posting?.url)).length;
    }
    const cap = summary?.cap ?? 0;
    const committed = summary?.committed ?? fbCommitted;
    const paid = summary?.paid ?? fbPaid;
    const margin = summary?.margin ?? (summary ? summary.cap - summary.committed : 0);
    const receivable = typeof budgetExt?.productReceivable === 'number' && Number.isFinite(budgetExt.productReceivable)
      ? budgetExt.productReceivable
      : fbProduct;

    totals.target += targetTalents;
    totals.final += finalTalents;
    totals.deliverables += deliverables;
    totals.live += live;
    totals.cap += cap;
    totals.committed += committed;
    totals.paid += paid;
    totals.margin += margin;
    totals.receivable += receivable;

    rows.push([index + 1, campaign.title, campaign.brand, targetTalents, finalTalents, deliverables, live, cap, committed, paid, margin, receivable, ext.keepMonths ?? '', ext.driveFolderUrl ?? '']);
  });

  rows.push(['', 'TOTAL', `${campaigns.length} campaign`, totals.target, totals.final, totals.deliverables, totals.live, totals.cap, totals.committed, totals.paid, totals.margin, totals.receivable, '', '']);
  return rows;
}

/** REKAP PAYMENT & 14 HARI KERJA per assignment. */
export function buildPaymentRekapAoA(campaign: Campaign): SheetAoA {
  const batchMap = new Map(campaign.batches.map(batch => [batch.id, batch.name]));
  const rows: SheetAoA = [
    ['REKAP PAYMENT & 14 HARI KERJA', campaign.title, campaign.brand],
    ['No', 'Batch', 'Nama KOL', 'Fee Disepakati', 'Marketing', 'Benefit Produk', 'Sudah Dibayar', 'Sisa Fee', 'Status Payout', 'Tanggal Bayar Terakhir', 'Bukti Transfer', 'Estimasi 14 Hari Kerja'],
  ];
  let sumFee = 0, sumMkt = 0, sumProd = 0, sumPaid = 0, sumRem = 0;

  campaign.assignments.forEach((assignment, index) => {
    const f = readFinance(assignment);
    const paid = totalPaid(f);
    const remaining = Math.max(0, f.feeAmount - paid);
    const lastPay = f.payments.length ? f.payments[f.payments.length - 1] : undefined;
    const postedAt = latestPostedDate(assignment);
    sumFee += f.feeAmount; sumMkt += f.marketingAmount; sumProd += f.productBenefitAmount; sumPaid += paid; sumRem += remaining;
    rows.push([
      index + 1, batchMap.get(assignment.batchId) ?? '', assignment.creatorName,
      f.feeAmount, f.marketingAmount, f.productBenefitAmount, paid, remaining,
      PAYOUT_LABELS[payoutStatus(f)], lastPay?.paidAt ?? '', lastPay?.evidence ?? '',
      postedAt ? addWorkingDays(postedAt, 14) : '-',
    ]);
  });

  rows.push(['', '', 'TOTAL', sumFee, sumMkt, sumProd, sumPaid, sumRem, '', '', '', '']);
  return rows;
}

export const buildMatrixTsv = (campaign: Campaign): string => aoaToTsv(buildMatrixSheetAoA(campaign));

/** Virtual Document Pattern: generates 4-tab .xlsx in memory via dynamic `xlsx` import. */
export async function exportCampaignWorkbookXlsx(campaign: Campaign, allCampaigns: Campaign[] = [campaign]): Promise<string> {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(buildRekap2026AoA(allCampaigns.length ? allCampaigns : [campaign])), 'Rekap All 2026');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(buildMatrixSheetAoA(campaign)), 'Matrix Campaign');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(buildEditorProgressAoA(campaign)), 'Progress Konten');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(buildPaymentRekapAoA(campaign)), 'Payment');

  const filename = `cineva-matrix-${slugifyFilename(campaign.title)}.xlsx`;
  const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return filename;
}

/** Builds clean semantic HTML suitable for Google Docs paste or PDF print. */
export function buildGoogleDocsHtml(campaign: Campaign): string {
  const ext = campaign as MatrixCampaignExt;
  const budgetExt = campaign.budget as MatrixBudgetExt | undefined;
  const summary = budgetSummary(campaign);
  const batchMap = new Map(campaign.batches.map(b => [b.id, b.name]));
  const targetTalents = budgetExt?.targetTalents ?? campaign.assignments.length;
  const finalTalents = budgetExt?.finalTalentCount ?? campaign.assignments.length;
  const sharePct = budgetExt?.cinevaSharePercent ?? 60;
  const partnerPct = Math.max(0, 100 - sharePct);
  const marginBase = summary?.margin ?? (summary ? summary.cap - summary.committed : 0);
  const cinevaShare = Math.round((marginBase * sharePct) / 100);
  const partnerShare = marginBase - cinevaShare;
  const productReceivable = budgetExt?.productReceivable ?? campaign.assignments.reduce((s, a) => s + readFinance(a).productBenefitAmount, 0);

  const tbl = 'border-collapse:collapse;width:100%;margin:10px 0 18px;font-size:12px;';
  const th = 'border:1px solid #c9b9a6;background:#f5efe6;padding:6px 8px;text-align:left;font-weight:600;';
  const td = 'border:1px solid #d6c7b2;padding:6px 8px;vertical-align:top;';

  const refs: string[] = [];
  if (ext.brandInstagram) refs.push(`<li><strong>Instagram Brand:</strong> ${escapeHtml(ext.brandInstagram)}</li>`);
  if (ext.keepMonths) refs.push(`<li><strong>Keep Konten:</strong> ${escapeHtml(ext.keepMonths)} bulan</li>`);
  if (ext.briefUrl) refs.push(`<li><strong>Brief:</strong> <a href="${escapeHtml(ext.briefUrl)}">${escapeHtml(ext.briefUrl)}</a></li>`);
  if (ext.driveFolderUrl) refs.push(`<li><strong>Drive Rekap:</strong> <a href="${escapeHtml(ext.driveFolderUrl)}">${escapeHtml(ext.driveFolderUrl)}</a></li>`);
  if (ext.assessmentUrl) refs.push(`<li><strong>Assessment:</strong> <a href="${escapeHtml(ext.assessmentUrl)}">${escapeHtml(ext.assessmentUrl)}</a></li>`);

  const kolHtml = campaign.assignments.map((a, idx) => {
    const f = readFinance(a);
    const live = a.deliverables.filter(d => Boolean(a.execution?.deliverables?.[d.id]?.posting?.url)).length;
    return `<tr><td style="${td}">${idx + 1}</td><td style="${td}">${escapeHtml(batchMap.get(a.batchId) ?? '-')}</td><td style="${td}">${escapeHtml(a.creatorName)}</td><td style="${td}">${escapeHtml(a.socialProfiles.map(p => `${p.platform}: ${p.handle}`).join(', ') || '-')}</td><td style="${td}">${escapeHtml(a.deliverables.map(d => `${d.title} (${d.platform})`).join('; ') || '-')}</td><td style="${td}">${live}/${a.deliverables.length} tayang</td><td style="${td}">${escapeHtml(formatRupiah(f.feeAmount))}</td><td style="${td}">${escapeHtml(formatRupiah(totalPaid(f)))} (${escapeHtml(PAYOUT_LABELS[payoutStatus(f)])})</td></tr>`;
  }).join('');

  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8" /><title>${escapeHtml(campaign.title)} — Matrix Campaign Report</title><style>body{font-family:Arial,Helvetica,sans-serif;color:#2b2118;line-height:1.45;margin:24px}h1{font-size:20px;margin:0 0 4px;color:#3d2b1f}h2{font-size:15px;margin:18px 0 6px;color:#5c3d28;border-bottom:1px solid #d6c7b2;padding-bottom:4px}p,li{font-size:13px}@media print{body{margin:12mm}}</style></head><body><h1>${escapeHtml(campaign.title)}</h1><p><strong>Brand:</strong> ${escapeHtml(campaign.brand)} · <strong>Objective:</strong> ${escapeHtml(campaign.objective)}</p><p>${escapeHtml(campaign.brief)}</p><ul><li><strong>Audience:</strong> ${escapeHtml(campaign.audience)}</li><li><strong>Key Messaging:</strong> ${escapeHtml(campaign.messaging)}</li>${refs.join('')}</ul><h2>1. Ringkasan Budget (Deal Awal vs Final &amp; Share Cineva)</h2><table style="${tbl}"><thead><tr><th style="${th}">Komponen</th><th style="${th}">Deal Awal</th><th style="${th}">Final / Realisasi</th></tr></thead><tbody><tr><td style="${td}">Jumlah Talent (KOL)</td><td style="${td}">${targetTalents}</td><td style="${td}">${finalTalents}</td></tr><tr><td style="${td}">Plafon / Budget Client</td><td style="${td}">${escapeHtml(formatRupiah(summary?.cap ?? 0))}</td><td style="${td}">${escapeHtml(formatRupiah(summary?.clientRevenue ?? summary?.cap ?? 0))}</td></tr><tr><td style="${td}">Handling / Admin Fee</td><td style="${td}">${escapeHtml(formatRupiah(summary?.handling ?? 0))}</td><td style="${td}">${escapeHtml(formatRupiah(summary?.handling ?? 0))}</td></tr><tr><td style="${td}">Anggaran KOL vs Realisasi Fee</td><td style="${td}">${escapeHtml(formatRupiah(summary?.pool ?? 0))}</td><td style="${td}">${escapeHtml(formatRupiah(summary?.committed ?? 0))}</td></tr><tr><td style="${td}">Sudah Dibayarkan</td><td style="${td}">—</td><td style="${td}">${escapeHtml(formatRupiah(summary?.paid ?? 0))}</td></tr><tr><td style="${td}">Cineva Share (${sharePct}%) / Partner (${partnerPct}%)</td><td style="${td}">—</td><td style="${td}">${escapeHtml(formatRupiah(cinevaShare))} / ${escapeHtml(formatRupiah(partnerShare))}</td></tr><tr><td style="${td}">Piutang Produk</td><td style="${td}">—</td><td style="${td}">${escapeHtml(formatRupiah(productReceivable))}</td></tr></tbody></table><h2>2. SOW &amp; Progres KOL (${campaign.assignments.length} talent)</h2><table style="${tbl}"><thead><tr><th style="${th}">No</th><th style="${th}">Batch</th><th style="${th}">Nama KOL</th><th style="${th}">Platform &amp; Akun</th><th style="${th}">SOW / Deliverable</th><th style="${th}">Progres</th><th style="${th}">Fee</th><th style="${th}">Pembayaran</th></tr></thead><tbody>${kolHtml || `<tr><td colspan="8" style="${td}">Belum ada talent assignment.</td></tr>`}</tbody></table></body></html>`;
}

/** Copies semantic HTML + plain text to clipboard so pasting into Google Docs preserves tables. */
export async function copyGoogleDocsRichText(campaign: Campaign): Promise<void> {
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    throw new Error('Clipboard browser tidak tersedia di lingkungan ini.');
  }
  const html = buildGoogleDocsHtml(campaign);
  const plain = buildMatrixTsv(campaign);
  if (typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard.write === 'function') {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([plain], { type: 'text/plain' }),
      }),
    ]);
    return;
  }
  if (typeof navigator.clipboard.writeText === 'function') {
    await navigator.clipboard.writeText(plain);
    return;
  }
  throw new Error('Browser tidak mendukung penyalinan clipboard.');
}

/** Opens a print-friendly report window for saving as PDF or printing. */
export function openPrintView(campaign: Campaign): void {
  if (typeof window === 'undefined') throw new Error('Mode cetak hanya tersedia di browser.');
  const win = window.open('', '_blank');
  if (!win) throw new Error('Popup diblokir browser. Izinkan popup untuk mencetak atau menyimpan PDF.');
  win.document.open();
  win.document.write(buildGoogleDocsHtml(campaign));
  win.document.close();
  win.focus();
  win.print();
}

function parseGrid(rawText: string): string[][] {
  const clean = rawText.replace(/^\uFEFF/, '');
  const sample = clean.split(/\r?\n/).slice(0, 15);
  const tabs = sample.reduce((s, l) => s + (l.match(/\t/g) ?? []).length, 0);
  const commas = sample.reduce((s, l) => s + (l.match(/,/g) ?? []).length, 0);
  const delim = tabs >= commas ? '\t' : ',';
  const grid: string[][] = [];
  let row: string[] = [], cell = '', inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') { cell += '"'; i += 1; } else inQuotes = false;
      } else cell += ch;
      continue;
    }
    if (ch === '"') inQuotes = true;
    else if (ch === delim) { row.push(cell.trim()); cell = ''; }
    else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && clean[i + 1] === '\n') i += 1;
      row.push(cell.trim()); grid.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell.length > 0 || row.length > 0) { row.push(cell.trim()); grid.push(row); }
  return grid;
}

function parseLooseNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  let s = raw.replace(/rp\.?|%|\s+/gi, '').trim();
  if (!s) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else if (/^\d+,\d+$/.test(s)) s = s.replace(',', '.');
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) return null;
  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

/** Lightweight 3-block TSV/CSV parser for TEMPLATE MATRIX (IC 100 LIQUID / DJIWA ICE LIQUID). */
export function parseMatrixTemplateText(rawText: string): MatrixTemplateParseResult {
  if (!rawText.trim()) return { campaignMeta: {}, kols: [], erRows: [], totalLines: 0 };
  const grid = parseGrid(rawText);
  const totalLines = grid.filter(r => r.some(c => c.length > 0)).length;
  const campaignMeta: MatrixParsedCampaignMeta = {};
  const kols: MatrixParsedKol[] = [];
  const erRows: MatrixParsedEr[] = [];
  let mode: 'meta' | 'kol' | 'er' = 'meta';
  let headers: Record<string, number> = {};

  const mapHeaders = (r: string[]) => Object.fromEntries(r.map((c, i) => [c.toLowerCase().trim(), i]).filter(([k]) => Boolean(k)));
  const findCol = (pats: string[]) => {
    for (const [h, idx] of Object.entries(headers)) if (pats.some(p => h.includes(p))) return idx;
    return -1;
  };

  for (const row of grid) {
    if (row.every(c => !c)) { mode = 'meta'; continue; }
    const lower = row.join(' ').toLowerCase();

    if ((lower.includes('views') && (lower.includes('likes') || lower.includes('er'))) || (lower.includes('engagement') && lower.includes('views'))) {
      mode = 'er'; headers = mapHeaders(row); continue;
    }
    if ((lower.includes('nama kol') || lower.includes('kreator') || lower.includes('talent') || lower.includes('username')) &&
        (lower.includes('platform') || lower.includes('akun') || lower.includes('followers') || lower.includes('fee') || lower.includes('sow') || lower.includes('link'))) {
      mode = 'kol'; headers = mapHeaders(row); continue;
    }

    if (mode === 'kol') {
      const nameIdx = findCol(['nama kol', 'kreator', 'talent', 'nama']);
      const name = (nameIdx >= 0 ? row[nameIdx] : row[1] ?? row[0] ?? '').trim();
      if (!name || /^total$/i.test(name) || /^blok\s+\d/i.test(name)) { if (/^blok\s+\d/i.test(name)) mode = 'meta'; continue; }
      const pIdx = findCol(['platform', 'sosial']), hIdx = findCol(['akun', 'username', 'handle', 'ig', 'tiktok']);
      const fIdx = findCol(['follower']), sIdx = findCol(['sow', 'deliverable', 'konten']), feeIdx = findCol(['fee', 'rate', 'harga']), urlIdx = findCol(['link post', 'posting', 'url']);
      kols.push({
        name,
        platform: pIdx >= 0 ? row[pIdx] ?? '' : '',
        handle: hIdx >= 0 ? row[hIdx] ?? '' : '',
        followers: fIdx >= 0 ? parseLooseNumber(row[fIdx]) : null,
        sow: sIdx >= 0 ? row[sIdx] ?? '' : '',
        fee: feeIdx >= 0 ? parseLooseNumber(row[feeIdx]) : null,
        postUrl: urlIdx >= 0 ? row[urlIdx] ?? '' : '',
      });
      continue;
    }

    if (mode === 'er') {
      const nameIdx = findCol(['nama kol', 'kreator', 'talent', 'nama']);
      const kolName = (nameIdx >= 0 ? row[nameIdx] : row[1] ?? row[0] ?? '').trim();
      if (!kolName || /^total$|^rata/i.test(kolName)) continue;
      const vIdx = findCol(['views', 'view']), lIdx = findCol(['likes', 'like']), cIdx = findCol(['comment']);
      const shIdx = findCol(['share']), svIdx = findCol(['save']), erIdx = findCol(['er', 'engagement']), nIdx = findCol(['catatan', 'note', 'keterangan']);
      erRows.push({
        kolName,
        views: vIdx >= 0 ? parseLooseNumber(row[vIdx]) : null,
        likes: lIdx >= 0 ? parseLooseNumber(row[lIdx]) : null,
        comments: cIdx >= 0 ? parseLooseNumber(row[cIdx]) : null,
        shares: shIdx >= 0 ? parseLooseNumber(row[shIdx]) : null,
        saves: svIdx >= 0 ? parseLooseNumber(row[svIdx]) : null,
        erPercent: erIdx >= 0 ? parseLooseNumber(row[erIdx]) : null,
        note: nIdx >= 0 ? row[nIdx] ?? '' : '',
      });
      continue;
    }

    for (let c = 0; c < row.length - 1; c += 1) {
      const label = row[c].toLowerCase(), val = row[c + 1];
      if (!label || !val) continue;
      if ((label.includes('matrix campaign') || label === 'campaign' || label === 'nama campaign') && !campaignMeta.title) campaignMeta.title = val;
      else if (label === 'brand' && !campaignMeta.brand) campaignMeta.brand = val;
      else if (label.includes('instagram') && !campaignMeta.brandInstagram) campaignMeta.brandInstagram = val;
      else if (label.includes('keep') && campaignMeta.keepMonths === undefined) {
        const m = parseLooseNumber(val.replace(/bulan/gi, '')); if (m !== null) campaignMeta.keepMonths = m;
      } else if ((label.includes('plafon') || label.includes('budget client') || label.includes('deal awal')) && campaignMeta.dealBudget === undefined) {
        const n = parseLooseNumber(val); if (n !== null) campaignMeta.dealBudget = n;
        const f = row[c + 2] ? parseLooseNumber(row[c + 2]) : null; if (f !== null && campaignMeta.finalBudget === undefined) campaignMeta.finalBudget = f;
      } else if (label.includes('jumlah talent') && campaignMeta.targetTalents === undefined) {
        const t = parseLooseNumber(val); if (t !== null) campaignMeta.targetTalents = t;
        const fc = row[c + 2] ? parseLooseNumber(row[c + 2]) : null; if (fc !== null && campaignMeta.finalTalents === undefined) campaignMeta.finalTalents = fc;
      }
    }
  }

  return { campaignMeta, kols, erRows, totalLines };
}
