import type { Campaign } from './model';
import type { CreatorWorkflow, StorylineReview } from './workflow';

/**
 * Campaign contoh dari data client (assessment + progress Vape Liquid IC 100, 2 Nov 2026). Data brand, produk, SOW, fee dan timeline asli;
 * nama, akun, WhatsApp dan alamat kreator disamarkan karena demo dibagikan ke client (UU PDP). Angka views dari dashboard engagement sheet.
 * creatorId bergantian ke dua akun Creator demo karena validasi hanya mengenal creator-1/creator-2.
 */
const ic100Talent: Array<[string, number, string, string]> = [
  ['Kreator IC-01', 1229, 'Lifestyle', 'Fresh Lemon'], ['Kreator IC-02', 1402, 'Lifestyle', 'Fresh Lemon'],
  ['Kreator IC-03', 941, 'Lifestyle', 'Strawberry (Smooth Berry)'], ['Kreator IC-04', 1158, 'Lifestyle, Beauty, Foodies', 'Strawberry (Smooth Berry)'],
  ['Kreator IC-05', 2631, 'Lifestyle, Reviewer, Art', 'Grape Burst'], ['Kreator IC-06', 1030, 'Lifestyle', 'Red Apple'],
  ['Kreator IC-07', 682, 'Lifestyle, Foodies', 'Mango'], ['Kreator IC-08', 2871, 'Lifestyle, Fashion', 'Fresh Lemon'],
];
/** Contoh progres tiga creator pertama: alamat terisi, produk diterima, storyline ACC / revisi / menunggu (gaya feedback STL sheet agency). */
function ic100Workflow(i: number): CreatorWorkflow {
  const submissions = [{ version: 1, text: 'Scene 1: morning run di taman, VO energik. Scene 2: istirahat, keluarkan IC 100 Fresh Lemon. Teks: #ISEENOLIMIT. CTA: dapatkan di vapestore terdekat, MSRP Rp110.000.', submittedAt: '2026-10-10T08:00:00.000Z' }];
  const reviews: StorylineReview[] = i === 0 ? [{ version: 1, decision: 'approved', note: 'Tambahkan "anti cepat gosong".', reviewer: 'kol_manager', reviewedAt: '2026-10-11T03:00:00.000Z', actor: 'hq-1' }]
    : i === 1 ? [{ version: 1, decision: 'revision_requested', note: 'Sebutkan MSRP dan where to buy di akhir.', reviewer: 'client', reviewedAt: '2026-10-11T04:00:00.000Z', actor: 'hq-1' }] : [];
  return { address: { recipient: `Kreator IC-0${i + 1}`, phone: '081200000000', full: 'Alamat disamarkan untuk demo', savedAt: '2026-10-09T05:00:00.000Z' },
    receipt: { receivedAt: '2026-10-12T07:00:00.000Z' }, storyline: { submissions, reviews } };
}
function ic100Campaign(): Campaign {
  const products = ['Fresh Lemon', 'Strawberry (Smooth Berry)', 'Grape Burst', 'Red Apple', 'Mango']
    .map((name, i) => ({ id: `ic100-${i + 1}`, name, variant: 'Saltnic 30mg 30ml', referenceValue: 110_000 }));
  return {
    id: 'campaign-ic100', ownerId: 'hq-1', title: 'Campaign Vape Liquid IC 100', brand: 'Vape Liquid IC 100',
    objective: 'Liquid ramah di cartridge, anti cepat gosong; rasa buah natural dan dinginnya me-recharge mood.',
    audience: 'Anak muda, vaper', messaging: 'Filosofi #ISEENOLIMIT: nikmati liquid IC 100 setiap momen tanpa batas.',
    brief: 'Kategori creator: fashion, OOTD, lifestyle, place to go, vaper/pod. Platform Instagram dan TikTok. Benefit: 1 pcs liquid (nilai Rp110.000) + fee Rp100.000. SOW: 1x Reels/TikTok (owning) + 1x checkout produk (dibayar brand). Budget marketing Rp30.000 per creator.',
    milestones: [{ id: 'drafting', title: 'Draft konten', deadline: '2026-10-20' }, { id: 'posting', title: 'Posting', deadline: '2026-10-22' }, { id: 'insight', title: 'Insight H+7', deadline: '2026-10-29' }],
    batches: [{ id: 'ic100-b1', name: 'Talent terpilih' }], products,
    jobRules: { sowFee: 100_000, storylineApprovalRequired: true },
    stagePlan: { templateId: 'kol-produk-ic100', startDate: '2026-10-07', holidays: [], extensions: [] },
    brandInstagram: 'https://www.instagram.com/ic100.liquid',
    keepMonths: 6,
    budget: { targetTalents: 25, capAmount: 3_500_000, adminFeePerTalent: 40_000, finalTalentCount: 23, productReceivable: 220_000, cinevaSharePercent: 60 },
    targetRegions: [
      { region: 'Jabodetabek', province: 'DKI & Sekitar', creators: 4, posts: 4, views: 6_261, note: 'Final Okt–Nov 2026 (selesai)' },
      { region: 'Bandung & Sekitarnya', province: 'Jawa Barat', creators: 2, posts: 2, views: 3_661, note: 'Final Okt–Nov 2026 (selesai)' },
      { region: 'Surabaya & Yogyakarta', province: 'Jawa Timur / DIY', creators: 2, posts: 2, views: 3_022, note: 'Final Okt–Nov 2026 (selesai)' },
    ],
    assignments: ic100Talent.map(([creatorName, views, niche, product], i) => ({
      id: `ic100-a${i + 1}`, batchId: 'ic100-b1', creatorId: i % 2 ? 'creator-2' : 'creator-1', creatorName,
      socialProfiles: [{ platform: 'Instagram', handle: `@kreator_ic_${String(i + 1).padStart(2, '0')}`, followers: null, capturedAt: '2026-10-29' }],
      deliverables: [{ id: 'reels', title: `1x Reels/TikTok owning · ${product} · niche ${niche} · ${views} views (insight)`, platform: 'Instagram', postingRequired: true, deadline: '2026-10-22' },
        { id: 'checkout', title: '1x checkout produk (dibayar brand)', platform: 'Brand asset', postingRequired: false, deadline: '2026-10-10' }],
      dataStatus: 'completed' as const,
      ...(i < 3 ? { workflow: ic100Workflow(i) } : {}),
    })),
  };
}

export function campaignSeed(): Campaign[] {
  return [ic100Campaign(), ...['hq-1', 'hq-2'].map((ownerId, index) => {
    const isDecJan = index === 0;
    return {
      id: `campaign-demo-${index + 1}`,
      ownerId,
      title: isDecJan ? 'Campaign Vape Liquid — Launch Des 2026–Jan 2027 (Multi-Platform)' : `Campaign Studio Dummy ${index + 1}`,
      brand: isDecJan ? 'Vape Liquid Series (Des–Jan)' : `Brand Simulasi ${index + 1}`,
      objective: isDecJan
        ? 'Peluncuran varian akhir tahun lintas platform (TikTok + Instagram Reels) dengan jangkauan kota tier-1 & tier-2.'
        : 'Mengenalkan produk simulasi',
      audience: isDecJan ? 'Vaper aktif 18+, lifestyle & commuter kota besar' : 'Audiens konten kreatif',
      messaging: isDecJan ? 'Rasa segar konsisten, ramah cartridge, tersedia di vapestore terdekat.' : 'Cerita sederhana dari pengalaman kreator',
      brief: isDecJan
        ? 'Mekanisme baru SOW multi-postingan & beda platform: setiap kreator wajib 1x TikTok Video (30–45s) dan 1x Instagram Reels Asset (multi-platform). Benefit: 1 pcs liquid (nilai Rp115.000) + fee Rp175.000 per SOW. Khusus vaper aktif usia 18+.'
        : 'Campaign contoh untuk simulasi alur kerja, penjadwalan, dan QC konten.',
      milestones: isDecJan
        ? [
          { id: 'listing', title: 'ACC Storyline', deadline: '2026-12-12' },
          { id: 'draft', title: 'Draft Multi-Platform', deadline: '2026-12-19' },
          { id: 'posting', title: 'Posting / ACC', deadline: '2026-12-26' },
        ]
        : [
          { id: 'listing', title: 'Listing talent', deadline: '2026-10-20' },
          { id: 'draft', title: 'Draft konten', deadline: '2026-10-24' },
          { id: 'posting', title: 'Posting / ACC', deadline: '2026-10-27' },
        ],
      batches: [{ id: 'batch-1', name: isDecJan ? 'Batch 1 — Des 2026–Jan 2027' : 'Batch pembuka' }],
      products: [
        isDecJan
          ? { id: 'sku-demo', name: 'Ice Mint Boost', variant: 'Saltnic 30mg 30ml', referenceValue: 115_000 }
          : { id: 'sku-demo', name: 'Produk Studio Dummy', variant: 'Demo', referenceValue: 125_000 },
      ],
      ...(isDecJan
        ? {
          jobRules: { sowFee: 175_000, minAge: 18 },
          targetRegions: [
            { region: 'Bandung & Sekitarnya', province: 'Jawa Barat', creators: 4, posts: 8, note: 'Target peluncuran Desember' },
            { region: 'Jabodetabek', province: 'DKI & Sekitar', creators: 6, posts: 12, note: 'Target peluncuran Desember–Januari' },
            { region: 'Surabaya & Bali', province: 'Jawa Timur & Bali', creators: 4, posts: 8, note: 'Ekspansi Januari 2027' },
          ],
        }
        : {}),
      assignments: ['creator-1', 'creator-2'].map((creatorId, i) => ({
        id: `assignment-${index + 1}-${i + 1}`,
        batchId: 'batch-1',
        creatorId,
        creatorName: isDecJan ? `Kreator Multi-0${i + 1}` : `Kreator Dummy ${i + 1}`,
        socialProfiles: isDecJan
          ? [
            { platform: 'TikTok', handle: `@kreator_multi_0${i + 1}`, followers: i ? null : 18_400, capturedAt: '2026-12-06' },
            { platform: 'Instagram', handle: `@kreator.multi.0${i + 1}`, followers: i ? null : 12_100, capturedAt: '2026-12-06' },
          ]
          : [{ platform: 'Instagram', handle: `@creator_dummy_${i + 1}`, followers: i ? null : 1200, capturedAt: '2026-10-18' }],
        deliverables: isDecJan
          ? [
            { id: 'output-1', title: '1x TikTok Video (30–45s) — Review Rasa', platform: 'TikTok', postingRequired: true, deadline: '2026-12-26' },
            { id: 'output-2', title: '1x Instagram Reels Asset (Multi-Platform)', platform: 'Instagram', postingRequired: false, deadline: '2026-12-27' },
          ]
          : [
            { id: 'output-1', title: 'Video ulasan dummy', platform: 'Instagram', postingRequired: true, deadline: '2026-10-27' },
            { id: 'output-2', title: 'Konten untuk brand', platform: 'Brand asset', postingRequired: false, deadline: '2026-10-27' },
          ],
      })),
    };
  })];
}
