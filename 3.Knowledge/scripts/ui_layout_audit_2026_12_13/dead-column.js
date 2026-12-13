/**
 * Detektor "kolom kosong ke bawah" (dead column) — aturan L1 di
 * 3.Knowledge/architecture/ui_ux_simplification_mobile_standard_2026_12_10.md §4.
 *
 * Cara pakai: tempel ke DevTools console (atau javascript_exec) di halaman yang sedang dibuka,
 * pada 1440×900 dan 390×844. Mengembalikan daftar baris flex yang melanggar.
 *
 * Pelanggaran = baris flex horizontal di <main> yang:
 *   - tingginya >= MIN_ROW px, dan
 *   - punya anak "pendek" (isi visual <= SHORT_RATIO × tinggi baris) yang lebarnya >= MIN_SIDE_W px,
 *     sehingga di bawah anak itu tersisa ruang kosong >= MIN_GAP px, sementara saudaranya tinggi.
 * Lebar anak pendek ikut dihitung karena kolom itulah yang "mencuri" lebar dari konten panjang.
 */
(() => {
  const MIN_ROW = 96, SHORT_RATIO = 0.45, MIN_SIDE_W = 80, MIN_GAP = 56;
  /** Tinggi isi nyata: kotak terluar dari turunan yang terlihat (anak ber-stretch tetap terukur benar). */
  const contentBox = el => {
    let top = Infinity, bottom = -Infinity;
    const walk = node => {
      for (const child of node.children) {
        const r = child.getBoundingClientRect(), s = getComputedStyle(child);
        if (s.display === 'none' || s.visibility === 'hidden' || r.width === 0 || r.height === 0) continue;
        if (s.position === 'absolute' || s.position === 'fixed') continue; // menu dropdown dsb.
        if (child.children.length && s.display.includes('contents')) { walk(child); continue; }
        top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom);
      }
    };
    walk(el);
    if (top === Infinity) { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }
    return { top, bottom };
  };
  const label = el => (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const found = [];
  for (const row of document.querySelectorAll('main *')) {
    const s = getComputedStyle(row);
    if (s.display !== 'flex' || !s.flexDirection.startsWith('row') || row.closest('nav,[role=tablist],[role=menu],table')) continue;
    const kids = [...row.children].filter(k => { const r = k.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(k).position !== 'absolute'; });
    if (kids.length < 2) continue;
    const rowRect = row.getBoundingClientRect();
    if (rowRect.height < MIN_ROW) continue;
    // Hanya anak yang benar-benar bersebelahan (berbagi pita vertikal yang sama), bukan yang terbungkus ke baris baru.
    const firstTop = Math.min(...kids.map(k => k.getBoundingClientRect().top));
    const sameLine = kids.filter(k => k.getBoundingClientRect().top - firstTop < 24);
    if (sameLine.length < 2) continue;
    const tallest = Math.max(...sameLine.map(k => { const c = contentBox(k); return c.bottom - c.top; }));
    for (const k of sameLine) {
      const c = contentBox(k), h = c.bottom - c.top, w = k.getBoundingClientRect().width;
      if (w >= MIN_SIDE_W && h <= tallest * SHORT_RATIO && tallest - h >= MIN_GAP) {
        found.push({ row: label(row).slice(0, 30), shortColumn: label(k), shortH: Math.round(h), tallestH: Math.round(tallest), deadSpacePx: Math.round(tallest - h), widthPx: Math.round(w) });
      }
    }
  }
  return { viewport: `${innerWidth}x${innerHeight}`, path: location.hash || location.pathname, violations: found };
})();
