# Cineva V2 — Standalone New Database DDL (`cineva_v2`)

Skrip DDL mandiri untuk menginisialisasi database baru `cineva_v2` dari nol pada MySQL 8.0.20+ (untuk PC baru, staging, atau environment terpisah).

> **Catatan:** Jangan dijalankan langsung ke database `hots` produksi tanpa persetujuan pemilik skema.

## Cara Menjalankan di Komputer Lain

```powershell
# 1. Impor DDL ke MySQL 8.0+ lokal
mysql -h 127.0.0.1 -P 3306 -u root -p < 3.Knowledge/scripts/cineva_db_new_2026_12_07/00_cineva_new_database_ddl.sql

# 2. Verifikasi statis struktur DDL
node --test 3.Knowledge/scripts/cineva_db_new_2026_12_07/validate_new_db.test.mjs
```
