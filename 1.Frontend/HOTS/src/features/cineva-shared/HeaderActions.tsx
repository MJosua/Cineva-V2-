import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Aksi global di kanan header (K23): pengingat, akun, tema.
 *
 * AppLayout (HOTS) belum punya prop slot header, dan file itu tidak diubah dari Cineva.
 * Sementara ini kita menumpang di wadah kanan header yang sudah ada (kosong saat `offline`).
 * Usulan upstream (aditif): prop opsional `headerActions?: ReactNode` di AppLayout.
 * Bila struktur header berubah dan wadah tak ditemukan, aksi tetap tampil (posisi fixed).
 */
const HEADER_RIGHT = 'header.sticky > div:first-child > div:last-child';

export function HeaderActions({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<Element | null | undefined>(undefined);

  useEffect(() => {
    setSlot(document.querySelector(HEADER_RIGHT));
  }, []);

  if (slot === undefined) return null;
  const content = <div className="flex items-center gap-1 text-foreground">{children}</div>;
  if (slot) return createPortal(content, slot);
  return <div className="fixed right-3 top-3 z-[60]">{content}</div>;
}
