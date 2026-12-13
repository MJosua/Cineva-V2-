"""Bangkitkan aturan skala tipe Cineva (kelas Tailwind text-* -> token --cv-text-*).

Pakai: python -I gen-type-scale.py > potongan.css
Lalu ganti blok "3C V2: skala tipe" di cineva-vendor.css dengan hasilnya.
Ukuran sebenarnya diatur oleh token di :root adapter, bukan di sini.
"""
SIZES = [("xs", "caption", "1.38"), ("sm", "body", "1.43"), ("base", "callout", "1.5"),
         ("lg", "title3", "1.35"), ("xl", "title2", "1.27"), ("2xl", "title1", "1.2"), ("3xl", "large", "1.15")]
BREAKPOINTS = [("", None), ("sm", "640px"), ("md", "768px"), ("lg", "1024px"), ("xl", "1280px")]
SCOPE = 'html[data-hots-vendor="cineva"]'

out = ["/* -- 3C V2: skala tipe Apple x Cineva. Kelas Tailwind text-* dipetakan ke token --cv-text-*.",
       "   Dibangkitkan skrip (lihat skill cineva-design); ubah token, bukan aturan ini. -- */"]
for prefix, query in BREAKPOINTS:
    p = prefix + "\\:" if prefix else ""
    rules = [f"{SCOPE} .{p}text-{s}{{font-size:var(--cv-text-{t});line-height:{lh}}}" for s, t, lh in SIZES]
    out.append(f"@media (min-width: {query}) {{\n  " + "\n  ".join(rules) + "\n}" if query else "\n".join(rules))
print("\n".join(out))
