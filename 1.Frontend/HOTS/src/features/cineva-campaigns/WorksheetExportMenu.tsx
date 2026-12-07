import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Campaign } from './model';
import {
  buildMatrixTsv,
  copyGoogleDocsRichText,
  exportCampaignWorkbookXlsx,
  openPrintView,
} from './worksheetExport';

export interface WorksheetExportMenuProps {
  campaign: Campaign;
  allCampaigns?: Campaign[];
}

/**
 * Menu ekspor worksheet khusus HQ (Virtual Document — tanpa tulis file ke disk server):
 * - Unduh Worksheet (.xlsx) multi-tab
 * - Salin TSV (Google Sheets)
 * - Salin Format Google Docs (HTML + plain text)
 * - Cetak / Simpan PDF
 */
export function WorksheetExportMenu({ campaign, allCampaigns }: WorksheetExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const clearMessages = () => {
    setStatus('');
    setError('');
  };

  const handleDownloadXlsx = async () => {
    clearMessages();
    setBusy(true);
    try {
      const filename = await exportCampaignWorkbookXlsx(campaign, allCampaigns ?? [campaign]);
      setStatus(`Workbook "${filename}" berhasil diunduh.`);
      setOpen(false);
    } catch (failure) {
      setError((failure as Error).message || 'Gagal mengunduh worksheet (.xlsx).');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyTsv = async () => {
    clearMessages();
    setBusy(true);
    try {
      const tsv = buildMatrixTsv(campaign);
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard browser tidak tersedia di lingkungan ini.');
      }
      await navigator.clipboard.writeText(tsv);
      setStatus('Matrix Campaign disalin sebagai TSV (siap tempel ke Google Sheets).');
      setOpen(false);
    } catch (failure) {
      setError((failure as Error).message || 'Gagal menyalin TSV.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyDocs = async () => {
    clearMessages();
    setBusy(true);
    try {
      await copyGoogleDocsRichText(campaign);
      setStatus('Format laporan disalin (siap tempel ke Google Docs dengan tabel rapi).');
      setOpen(false);
    } catch (failure) {
      setError((failure as Error).message || 'Gagal menyalin format Google Docs.');
    } finally {
      setBusy(false);
    }
  };

  const handlePrintPdf = () => {
    clearMessages();
    try {
      openPrintView(campaign);
      setStatus('Jendela cetak / simpan PDF dibuka.');
      setOpen(false);
    } catch (failure) {
      setError((failure as Error).message || 'Gagal membuka tampilan cetak.');
    }
  };

  return (
    <div className="relative inline-flex flex-col items-end gap-1" data-testid="worksheet-export-menu">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen(prev => !prev)}
        >
          {busy ? 'Memproses...' : 'Export Worksheet ▾'}
        </Button>
      </div>

      {open && (
        <div
          role="menu"
          aria-label="Opsi ekspor worksheet"
          className="absolute right-0 top-10 z-30 w-60 rounded-md border border-border bg-card p-1.5 shadow-md"
        >
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={handleDownloadXlsx}
            className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            <span>Unduh Worksheet (.xlsx)</span>
            <span className="text-[10px] text-muted-foreground">4 tab</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={handleCopyTsv}
            className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            <span>Salin TSV (Google Sheets)</span>
            <span className="text-[10px] text-muted-foreground">3 blok</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={handleCopyDocs}
            className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            <span>Salin Format Google Docs</span>
            <span className="text-[10px] text-muted-foreground">HTML</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={handlePrintPdf}
            className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            <span>Cetak / Simpan PDF</span>
            <span className="text-[10px] text-muted-foreground">Print</span>
          </button>
        </div>
      )}

      {status && (
        <p role="status" className="text-xs text-primary">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
