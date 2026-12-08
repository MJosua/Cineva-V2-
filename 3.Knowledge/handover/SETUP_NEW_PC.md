# Cineva-V2 — Multi-PC Setup & Package Sync Guide

Repo ini dirancang sebagai **Self-Contained Monorepo Snapshot**: seluruh kode frontend, backend, paket `@hots/*`, DDL database baru (`cineva_v2`), dan Knowledge Brain sudah berada di dalam satu Git repository (`https://github.com/MJosua/Cineva-V2-.git`).

Komputer lain cukup `git pull` untuk langsung melanjutkan development tanpa perlu folder `D:/Kantor`.

---

## 1. Setup di Komputer Baru (Clone / Pull Pertama Kali)

Jalankan perintah berikut di **Windows PowerShell** dari folder project:

```powershell
# 1. Clone atau pull terbaru
git clone https://github.com/MJosua/Cineva-V2-.git
cd Cineva-V2-
# (atau jika sudah ada: git pull origin main)

# 2. Install dependency sesuai lockfile (reproducible)
npm.cmd --prefix 1.Frontend ci
npm.cmd --prefix 2.Backend/Integrated-API ci
```

> [!IMPORTANT]
> Selalu gunakan `npm.cmd --prefix 1.Frontend ci` untuk frontend (jangan jalankan `npm install` di dalam `1.Frontend/HOTS` agar tidak membuat lockfile terpisah).

---

## 2. Import Database Baru (`cineva_v2`)

File DDL lengkap (54 tabel, termasuk tabel Matrix Campaign 2026 & Dual-Mode Content Planner) tersedia di:
- [00_cineva_new_database_ddl.sql](file:///d:/Project/Cineva-V2-/3.Knowledge/scripts/cineva_db_new_2026_12_07/00_cineva_new_database_ddl.sql)

Import ke MySQL 8 lokal (atau cukup jalankan 1 perintah `npm.cmd run db:seed:local -- --init` untuk membuat DB, import DDL, dan mengisi data sampel Matrix 2026 sekaligus):

```powershell
# Opsi 1 (1 perintah otomatis: buat DB + import DDL + seed Matrix 2026)
npm.cmd run db:seed:local -- --init

# Opsi 2 (manual via mysql CLI, jika hanya ingin schema kosong)
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS cineva_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
Get-Content "3.Knowledge/scripts/cineva_db_new_2026_12_07/00_cineva_new_database_ddl.sql" -Raw | mysql -u root -p cineva_v2
```

Validasi DDL (opsional):

```powershell
node --test 3.Knowledge/scripts/cineva_db_new_2026_12_07/validate_new_db.test.mjs
```

---

## 3. Konfigurasi `.env`

Salin file template `.env.example` menjadi `.env` di kedua app, lalu sesuaikan kredensial MySQL lokal Anda:

```powershell
Copy-Item "2.Backend/Integrated-API/.env.example" "2.Backend/Integrated-API/.env"
Copy-Item "1.Frontend/HOTS/.env.example" "1.Frontend/HOTS/.env"
```

Pastikan variabel penting di `2.Backend/Integrated-API/.env` sudah terisi:
- `LOCAL_DB_HOST`, `LOCAL_DB_PORT`, `LOCAL_DB_USER`, `LOCAL_DB_PASSWORD`, `LOCAL_DB_NAME=cineva_v2`
- `SECURITY_TOKEN_KEY_HT` (isi string rahasia acak lokal)
- `CINEVA_KOL_PILOT=1`, `CINEVA_KOL_BRIDGE=1`, `CINEVA_CAMPAIGNS_ENABLED=1`

---

## 4. Menjalankan Aplikasi (Development)

```powershell
# Terminal 1 — Backend (port 3470)
npm.cmd run dev:backend

# Terminal 2 — Frontend (Vite)
npm.cmd run dev:frontend
```

---

## 5. Sinkronisasi Update Paket `@hots/*` dari `D:/Kantor` (Di Komputer Utama)

Jika di komputer utama ada update paket `@hots/*` dari repo `D:/Kantor`, jalankan perintah berikut di `Cineva-V2-` (`D:/Kantor` tetap **read-only**, tidak pernah disentuh/diubah):

```powershell
# 1. Cek perbandingan versi paket Cineva vs D:/Kantor (dry-run, aman)
npm.cmd run packages:sync

# 2. Terapkan update paket tertentu (contoh: sheet-grid, data-security)
npm.cmd run packages:sync -- --apply <nama-folder-paket>

# 3. Sinkronkan lockfile, re-index knowledge, dan verifikasi build/test
npm.cmd --prefix 1.Frontend install --package-lock-only
npm.cmd --prefix 2.Backend/Integrated-API install --package-lock-only
npm.cmd run knowledge:index
npm.cmd run build:frontend
npm.cmd run test:campaigns

# 4. Commit & push agar komputer lain tinggal git pull
git add -A
git commit -m "chore: sync @hots packages from Kantor"
git push origin main
```

Di komputer lain, cukup jalankan `git pull origin main` lalu `npm.cmd --prefix 1.Frontend ci` / `npm.cmd --prefix 2.Backend/Integrated-API ci`.
