---
feature: cineva-campaigns
purpose: "Manajemen kampanye KOL Cineva: perencanaan batch/milestone, assignment creator, eksekusi deliverable & QC, Content Planner (KOL, Produksi Editor, Grid Excel @hots/sheet-grid), anggaran & gate pembayaran, penilaian performa, dan ekspor worksheet."
domain: cineva-campaigns
status: active
owns:
  - "src/features/cineva-campaigns/*"
  - "Campaign lifecycle state (setup, batches, milestones, assignments, deliverables, editorialMeta, execution, finance, assessment)"
reads:
  - "src/features/cineva-inquiries/domain (Actor, Inquiry)"
  - "src/features/cineva-kol/* (KOL roster & creator grade)"
  - "@hots/sheet-grid (SheetGrid inline Excel editing & TSV paste)"
exports:
  - "CampaignDesk, CampaignEditor, CampaignSetup, CampaignSourceDesk"
  - "ContentPlannerSheetPanel, ContentPlannerGridView, contentPlannerSheet"
  - "ExecutionPanel, BudgetPanel, FinancePanel, RatingPanel, StagePlanPanel, AssessmentReport"
  - "model, stages, stageGate, workflow, execution, paymentGate, rating, budget, budgetModel, ics, latePenalty"
invariants:
  - "Setiap perubahan kampanye wajib melalui callback onChange atau repository tervalidasi; tidak ada mutasi langsung atau console.log runtime."
  - "File TSX/TS di folder ini wajib di bawah batas 1000 baris (@hots/eslint-config max-lines)."
  - "ContentPlannerGridView hanya mengusulkan CellChange[] melalui @hots/sheet-grid; persistensi ke Campaign dilakukan eksplisit via tombol Simpan Perubahan Grid."
  - "Gate pembayaran dan transisi stage wajib mematuhi aturan stageGate.ts dan paymentGate.ts."
---

# Cineva Campaigns (`cineva-campaigns`)

Feature module untuk orkestrasi kampanye KOL Cineva dari setup hingga penilaian performa dan pembayaran.

## Komponen Utama
- **Desk & Setup**: `CampaignDesk.tsx`, `CampaignSourceDesk.tsx`, `CampaignSetup.tsx`, `CampaignEditor.tsx`, `AssignmentEditor.tsx`.
- **Content Planner**: `ContentPlannerSheetPanel.tsx` (Mode KOL Campaign, Mode Produksi Editor, Import/Export CSV/TSV & Matrix 2026) dan `ContentPlannerGridView.tsx` (integrasi `@hots/sheet-grid` untuk edit inline bergaya Excel, TSV paste, Ctrl+D, Ctrl+Z/Y).
- **Eksekusi & Stage**: `CreatorWorkflowPanel.tsx`, `ExecutionPanel.tsx`, `StagePlanPanel.tsx`, `StageGantt.tsx`.
- **Keuangan & Penilaian**: `BudgetPanel.tsx`, `FinancePanel.tsx`, `RatingPanel.tsx`, `AssessmentReport.tsx`, `WorksheetExportMenu.tsx`.

## Invarian & Batasan
- Semua file dijaga `< 1000` baris (diuji oleh `npm.cmd run test:campaigns`).
- Tidak mengedit `D:/Kantor` (read-only); paket bersama `@hots/sheet-grid` disinkronkan ke `1.Frontend/packages/sheet-grid`.
