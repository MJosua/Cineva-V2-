// Tempel di konsol preview Cineva. Mengukur distribusi ukuran teks, overflow, CTA emas, dan warna kartu (B1).
(() => {
  const els = [...document.querySelectorAll('main *')].filter(
    (e) => e.offsetParent && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
  );
  const sizes = {};
  els.forEach((e) => { const s = getComputedStyle(e).fontSize; sizes[s] = (sizes[s] || 0) + 1; });
  const card = document.querySelector('main .rounded-lg.border');
  return {
    width: innerWidth,
    dark: document.documentElement.classList.contains('dark'),
    sizes,
    pct12px: Math.round(((sizes['12px'] || 0) / els.length) * 100) + '%',
    overflowX: document.documentElement.scrollWidth > innerWidth,
    goldCtas: document.querySelectorAll('.cineva-focus').length,
    cardBg: card && getComputedStyle(card).backgroundColor,
    font: getComputedStyle(document.body).fontFamily.split(',')[0],
  };
})();
