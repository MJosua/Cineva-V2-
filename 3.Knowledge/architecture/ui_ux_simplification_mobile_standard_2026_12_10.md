# Standar Simplifikasi UI/UX & Fundamental Mobile Web (Cineva)

Tanggal: 2026-12-10  
Status: **Active Standard** — Berlaku untuk seluruh pengembangan, refactor, dan audit UI/UX di `1.Frontend/HOTS` (HQ, Creator Space, Brand Portal) maupun demo HTML mandiri, tanpa mengubah upstream `D:/Kantor`.

---

## 1. Prinsip Inti Simplifikasi (Desktop & Enterprise SaaS)

1. **Cognitive Load & Miller’s Law (`7 ± 2`, target `3–5` item per blok)**
   - Pecah form panjang, dashboard padat, atau daftar aksi menjadi kelompok kecil berisi **3–5 item** (stepper, sub-tab, atau card terstruktur).
   - Terapkan *summarize before detail*: tampilkan ringkasan KPI/status di atas, detail di bawah atau di drawer/modal.
2. **Progressive Disclosure (Nielsen Norman Group)**
   - Tampilkan **hanya aksi dan data utama** secara default.
   - Pindahkan konfigurasi lanjutan, opsi jarang pakai, atau detail baris ke:
     - *Staged disclosure* (sub-tab / wizard),
     - *Conditional disclosure* (field muncul hanya saat kondisi relevan dipilih),
     - *Embedded disclosure* (accordion, drawer, modal, atau menu `Advanced`).
3. **Hick’s Law (Kurangi Choice Overload)**
   - Batasi **1–2 CTA primer** per layar/section.
   - Gunakan *smart defaults* (filter tanggal, akun aktif, atau nilai SOW/template bawaan) untuk meminimalkan klik berulang.
4. **Hierarki Visual & Disiplin Warna (60-30-10)**
   - **5-Second Rule:** Pengguna harus langsung paham apa yang berubah atau perlu ditindaklanjuti dalam 5 detik.
   - **KPI Cap:** Maksimal **3–5 KPI** di atas lipatan (*above the fold*).
   - **The "Delete Test":** Jika satu kartu, label, atau border dihapus tanpa menghilangkan informasi kritis, hapus.
   - **60-30-10:** `60%` netral (latar/container), `30%` teks/border struktural, `10%` aksen/status (CTA primer, badge status). Hindari *grid prison* (border tebal di semua sisi).
   - **Konsistensi Token & Posisi:** Gunakan skala jarak baku (`4px`/`8px`), maksimal ~3 ukuran font utama, dan letakkan aksi utama konsisten di kanan atas section/tabel.
5. **Edge States Wajib**
   - *Actionable empty state* (bukan layar kosong tanpa arahan), *skeleton loader* untuk menjaga stabilitas layout, dan *inline error* (`role="alert"`) dengan aksi pemulihan/retry.

---

## 2. Fundamental Mobile Web UX (`< 640px`, target uji `390×844`)

1. **Ergonomi Thumb Zone (Steven Hoober)**
   - Tempatkan CTA utama, navigasi primer, dan aksi yang sering ditekan di **zona mudah** (sepertiga bawah layar / bottom bar / bottom sheet).
   - Hindari menaruh aksi kritis hanya di pojok atas tanpa alternatif yang mudah dijangkau jempol.
2. **Touch Target & Jarak Aman**
   - Ukuran target sentuh minimal **`44 × 44 px`** (iOS HIG / WCAG 2.2) atau **`48 × 48 dp`** (Material Design 3).
   - Jarak antar elemen interaktif minimal **`8 px`** untuk mencegah salah pencet.
   - Jika ikon visual kecil (misal `24px`), perbesar *hit-area* menggunakan padding atau pseudo-element CSS.
3. **Arsitektur Mobile-First & Bebas Horizontal Overflow**
   - Pastikan `scrollWidth === viewportWidth` (`overflow-x: clip` pada container utama; gambar, teks panjang, dan tombol tidak meluber keluar layar).
   - Hindari menumpuk beberapa header/footer *sticky* sekaligus agar tidak memakan >30% tinggi layar mobile.
4. **Form & Tipografi Mobile**
   - Gunakan **single-column layout** untuk seluruh form di mobile.
   - Gunakan atribut HTML5 yang tepat (`type="email"`, `type="tel"`, `inputmode="numeric"`, `autocomplete`) agar keyboard virtual sesuai konteks.
   - Ukuran font input/body minimal **`16px` (`1rem`)** untuk mencegah *auto-zoom* paksa di iOS Safari.
   - Pastikan state `:active` dan `:focus` terlihat jelas sebagai konfirmasi sentuhan.
5. **Tabel & Data Padat di Layar Sempit**
   - **Stacked Card Pattern (Disarankan):** Ubah baris tabel menjadi kartu vertikal berisi pasangan *label–nilai*, tampilkan **2–3 data paling penting** lalu sisanya via tap/drawer.
   - Jika harus berbentuk grid kolom, bungkus dengan `overflow-x: auto` terisolasi dan buat kolom identitas utama *sticky*.

---

## 3. Checklist Audit Pass/Fail (Sebelum Selesai Edit UI)

- [ ] **Layout & Overflow:** Tidak ada *horizontal overflow* di desktop (`1440×900`) maupun mobile (`390×844`).
- [ ] **Simplifikasi & Hierarki:** Maksimal 1–2 CTA primer per layar, 3–5 KPI di atas lipatan, fitur sekunder memakai *progressive disclosure*.
- [ ] **Touch Target:** Semua tombol/link/input interaktif di mobile minimal `44×44 px` dengan jarak `>= 8 px`.
- [ ] **Form Mobile:** Single-column, font input `>= 16px`, `inputmode`/`autocomplete` sesuai.
- [ ] **Tabel Mobile:** Memakai *stacked card* atau container `overflow-x-auto` terisolasi (tidak merusak lebar halaman).
- [ ] **Edge States:** Empty state, loading state, dan inline error (`role="alert"`) tersedia.
