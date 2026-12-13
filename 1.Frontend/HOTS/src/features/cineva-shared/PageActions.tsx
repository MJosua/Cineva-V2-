import { createContext, useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Slot aksi di sisi kanan baris judul halaman (standar L3: baris judul tidak boleh kosong sebelah).
 * CinevaProgram menyediakan elemen target; layar mana pun membungkus kontrolnya dengan <PageActions>.
 * Bila slot belum tersedia (mis. komponen dipakai di luar CinevaProgram), kontrol dirender di tempat.
 */
const PageActionsSlot = createContext<HTMLElement | null>(null);

export const PageActionsProvider = PageActionsSlot.Provider;

export function PageActions({ children }: { children: ReactNode }) {
  const slot = useContext(PageActionsSlot);
  return slot ? createPortal(children, slot) : <>{children}</>;
}
