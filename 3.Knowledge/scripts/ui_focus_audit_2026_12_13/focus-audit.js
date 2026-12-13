/**
 * Audit "psikologi fokus" per layar — aturan F1–F6 di
 * 3.Knowledge/architecture/cineva_focus_hierarchy_audit_2026_12_13.md.
 *
 * Cara pakai: jalankan di DevTools console / javascript_exec pada layar yang dibuka,
 * di 1440×900 dan 390×844. Hanya mengukur viewport pertama (yang dilihat mata tanpa scroll).
 *
 * Mengukur:
 *  - focusCtas     : tombol/link warna fokus emas (`cineva-focus`) di viewport. Target F1: ≤ 1.
 *  - primaryCtas   : tombol/link lain berisi warna primer (fill). Target F1/F2: 0 (status terpilih pakai gaya netral).
 *  - accentPct     : % luas viewport berlatar warna kromatik (bukan netral). Target F2: ±5–15%.
 *  - accentColors  : jumlah warna latar kromatik berbeda di viewport. Target F2: ≤ 2.
 *  - salient       : 5 elemen paling menonjol (luas × beda kecerahan + kroma) = "squint test" terhitung.
 *                    Target F3: elemen #1 adalah aksi/informasi utama layar.
 *  - typeScale     : ukuran huruf berbeda & rasio terbesar/terkecil di viewport (hierarki skala).
 *  - motion        : jumlah elemen ber-transition/animation & ada tidaknya aturan prefers-reduced-motion.
 * Heuristik, bukan pengganti uji pengguna (NN/g: squint test = cepat, tidak ilmiah).
 */
(() => {
  const VW = innerWidth, VH = innerHeight;
  const parse = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r, g, b, a };
  };
  const hsl = ({ r, g, b }) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    return { s, l };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const chromatic = (c) => { const { s, l } = hsl(c); return s > 0.25 && l > 0.12 && l < 0.92; };
  // Latar gradien (mis. hero Content Studio) dihitung dengan warna stop pertamanya; tanpa ini teks putih
  // di atas gradien gelap terbaca "tak menonjol" (koreksi 13 Des 2026, K27).
  const ownBg = (el) => {
    const s = getComputedStyle(el), c = parse(s.backgroundColor);
    if (c && c.a > 0.5) return c;
    const g = s.backgroundImage && s.backgroundImage.includes('gradient') ? parse(s.backgroundImage) : null;
    return g && g.a > 0.5 ? g : null;
  };
  const effectiveBg = (el) => { for (let n = el; n; n = n.parentElement) { const c = ownBg(n); if (c) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const visible = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    // Isi <details> tertutup tetap punya kotak di Chrome tetapi tidak terlihat — kecualikan (selain <summary>).
    const collapsed = el.closest('details:not([open])') && !el.closest('summary');
    return !collapsed && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < VH && r.right > 0 && r.left < VW && s.visibility !== 'hidden' && s.opacity !== '0';
  };
  const clipArea = (r) => Math.max(0, Math.min(r.right, VW) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, VH) - Math.max(r.top, 0));
  const text = (el) => (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);

  // Warna primer nyata = latar tombol default shadcn (bg-primary). Ambil dari token CSS.
  const probe = document.createElement('div');
  probe.className = 'bg-primary'; probe.style.cssText = 'position:fixed;left:-99px;width:1px;height:1px';
  document.body.appendChild(probe);
  const primaryRgb = parse(getComputedStyle(probe).backgroundColor);
  probe.remove();
  // Warna fokus (F3) = latar tombol berkelas `cineva-focus` (aturan CSS hanya berlaku pada a/button).
  const fprobe = document.createElement('button');
  fprobe.className = 'cineva-focus'; fprobe.style.cssText = 'position:fixed;left:-99px;width:1px;height:1px';
  document.body.appendChild(fprobe);
  const focusRgb = parse(getComputedStyle(fprobe).backgroundColor);
  fprobe.remove();
  const same = (a, b) => a && b && Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 12;

  const scope = document.querySelector('main') || document.body;
  const all = [...document.body.querySelectorAll('*')].filter(visible);

  // F1 — CTA berisi warna primer di viewport
  const ctas = all.filter((el) => el.matches('button,a,[role=button]') && same(ownBg(el), primaryRgb));
  // F1: tombol fokus emas di viewport (target tepat 1). Di tema gelap primer = emas, jadi pakai kelasnya.
  // Tombol kirim form HOTS (`.hdf-submit`) di dalam [data-cineva-focus-submit] juga aksi fokus (HotsForm focusSubmit).
  const focusCtas = all.filter((el) => el.matches('button,a,[role=button]') && (el.classList.contains('cineva-focus') || (el.matches('.hdf-submit') && el.closest('[data-cineva-focus-submit]')) || (!document.documentElement.classList.contains('dark') && same(ownBg(el), focusRgb))));
  // F2 — luas & jumlah warna kromatik (sampling grid 8px, elemen paling atas di tiap titik)
  let hits = 0, total = 0; const colors = new Map();
  for (let y = 4; y < VH; y += 8) for (let x = 4; x < VW; x += 8) {
    const el = document.elementFromPoint(x, y); total++;
    if (!el) continue;
    const c = effectiveBg(el);
    if (chromatic(c)) { hits++; const k = `${c.r},${c.g},${c.b}`; colors.set(k, (colors.get(k) || 0) + 1); }
  }
  const accentColors = [...colors.entries()].filter(([, n]) => n / total > 0.002).sort((a, b) => b[1] - a[1])
    .map(([k, n]) => ({ rgb: k, pct: +(100 * n / total).toFixed(1) }));

  // F3 — squint test terhitung: blok berlatar beda dari induknya + teks besar
  const cands = [];
  for (const el of all) {
    if (!scope.contains(el) && !el.closest('header,[data-cineva-bottom-nav]')) continue;
    const r = el.getBoundingClientRect(), area = clipArea(r);
    if (area < 200 || area > VW * VH * 0.6) continue;
    const bg = ownBg(el);
    if (bg && el.parentElement) {
      const pb = effectiveBg(el.parentElement);
      const dl = Math.abs(lum(bg) - lum(pb)), ch = chromatic(bg) ? hsl(bg).s : 0;
      if (dl > 0.05 || ch > 0) cands.push({ kind: 'blok', label: text(el), score: Math.sqrt(area) * (dl + ch * 0.6) });
    }
    // Teks: elemen dengan simpul teks langsung (judul berikon ikut dihitung). Lebar = lebar teks nyata
    // (Range), bukan lebar kotak elemen — kotak blok lebar tidak membuat teks pendek lebih menonjol (koreksi K27).
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText) {
      const s = getComputedStyle(el), fs = parseFloat(s.fontSize), fw = parseInt(s.fontWeight, 10) || 400;
      const fg = parse(s.color), dl = fg ? Math.abs(lum(fg) - lum(effectiveBg(el))) : 0;
      const range = document.createRange(); range.selectNodeContents(el);
      const tw = Math.min(range.getBoundingClientRect().width || r.width, VW);
      cands.push({ kind: `teks ${fs}px/${fw}`, label: text(el), score: fs * (fw / 400) * dl * Math.sqrt(tw) * 0.25 });
    }
  }
  const salient = cands.sort((a, b) => b.score - a.score).slice(0, 5).map((c) => ({ ...c, score: Math.round(c.score) }));

  // Hierarki skala huruf
  const sizes = new Set();
  for (const el of all) if (scope.contains(el) && el.childElementCount === 0 && el.textContent.trim()) sizes.add(parseFloat(getComputedStyle(el).fontSize));
  const sz = [...sizes].sort((a, b) => a - b);

  // Gerak
  const moving = all.filter((el) => { const s = getComputedStyle(el); return (s.transitionDuration && s.transitionDuration !== '0s') || (s.animationName && s.animationName !== 'none'); }).length;
  let reducedMotionRule = false;
  for (const sheet of document.styleSheets) { try { for (const rule of sheet.cssRules) if (rule.conditionText && rule.conditionText.includes('prefers-reduced-motion')) reducedMotionRule = true; } catch { /* cross-origin */ } }

  return {
    viewport: `${VW}x${VH}`, path: location.hash || location.pathname,
    focusCtas: focusCtas.map(text), primaryCtas: ctas.filter((el) => !focusCtas.includes(el)).map(text), accentPct: +(100 * hits / total).toFixed(1), accentColors,
    // F4: rasio skor elemen #1 terhadap #2. Target ≥ 1,3 di SEMUA layar (keputusan 13 Des 2026, K27).
    salient, dominance: salient.length > 1 ? +(salient[0].score / salient[1].score).toFixed(2) : null, typeScale: { sizes: sz, ratio: sz.length ? +(sz[sz.length - 1] / sz[0]).toFixed(2) : 0 },
    motion: { elements: moving, reducedMotionRule },
  };
})();
