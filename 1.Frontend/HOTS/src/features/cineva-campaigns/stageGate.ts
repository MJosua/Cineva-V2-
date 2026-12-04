import type { Actor } from '../cineva-inquiries/domain';
import type { Campaign, TalentAssignment } from './model';
import { readExecution } from './execution.ts';
import { readFinance } from './finance.ts';
import { readWorkflow } from './workflow.ts';
import { stagePlanCalendar, stageWindowState } from './stages.ts';

/**
 * Penguncian aksi Creator oleh jendela tanggal tahap (keputusan 1 Des 2026, jawaban client batch J): tombol hanya bisa dipakai di
 * dalam jendela tanggal tahapnya, otomatis tertutup setelah tanggal tutup, dan hanya PIC campaign yang membuka ulang (StageReopen).
 * Hanya aksi Creator yang dijaga; HQ tetap bisa mencatat. Campaign tanpa rencana tahap, atau aksi yang tidak dipetakan ke tahap
 * pada template-nya, tidak dikunci (perilaku lama tetap).
 */
export type CreatorStageAction = 'storyline' | 'draft' | 'posting' | 'insight';

/** Aksi -> kunci tahap per template. Template tanpa pemetaan (mis. non-barang 30 hari) tidak mengunci aksi apa pun. */
export const creatorActionStages: Record<string, Partial<Record<CreatorStageAction, string>>> = {
  'kol-produk-ic100': { storyline: 'drafting', draft: 'drafting', posting: 'posting', insight: 'insight' },
  'reguler-bulanan': { storyline: 'konten', draft: 'konten', posting: 'konten' },
};

const count = (rows: TalentAssignment, pick: (row: TalentAssignment) => number) => pick(rows);
const drafts = (row: TalentAssignment) => Object.values(readExecution(row).deliverables).reduce((sum, item) => sum + item.drafts.length, 0);
const postings = (row: TalentAssignment) => Object.values(readExecution(row).deliverables).filter(item => item.posting).length;
const stories = (row: TalentAssignment) => readWorkflow(row).storyline?.submissions.length ?? 0;
const insights = (row: TalentAssignment) => readFinance(row).insights.length;

/** Aksi Creator yang dilakukan oleh perubahan previous -> next. */
export function creatorActionsOf(previous: TalentAssignment, next: TalentAssignment): CreatorStageAction[] {
  const result: CreatorStageAction[] = [];
  if (count(next, stories) > count(previous, stories)) result.push('storyline');
  if (count(next, drafts) > count(previous, drafts)) result.push('draft');
  if (count(next, postings) > count(previous, postings)) result.push('posting');
  if (count(next, insights) > count(previous, insights)) result.push('insight');
  return result;
}

const todayOf = () => new Date().toISOString().slice(0, 10);

export function assertStageWindowGate(previous: TalentAssignment, next: TalentAssignment, campaign: Campaign, actor: Actor, today: string = todayOf()): void {
  if (actor.product !== 'creator' || !campaign.stagePlan) return;
  const map = creatorActionStages[campaign.stagePlan.templateId];
  if (!map) return;
  const calendar = stagePlanCalendar(campaign.stagePlan);
  for (const action of creatorActionsOf(previous, next)) {
    const key = map[action];
    if (!key) continue;
    const state = stageWindowState(calendar, key, today, campaign.stagePlan.reopens);
    if (state.open) continue;
    const stage = calendar.find(item => item.key === key)!;
    throw new Error(state.why === 'not_started'
      ? `Tahap "${stage.label}" baru dibuka ${stage.start}; aksi ini belum bisa dilakukan.`
      : `Tahap "${stage.label}" sudah ditutup (batas ${stage.end}). Hubungi PIC campaign untuk membuka ulang.`);
  }
}

