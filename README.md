# Jadwal Interview

Website booking jadwal interview. Kandidat mengisi nama + posisi lalu memilih
hari & jam dari kalender (biru = tersedia, merah = penuh). Tim HR mengatur
jadwal & posisi lewat dashboard admin (`/admin`).

Stack: **Next.js 14** (App Router, TypeScript, Tailwind) + **Supabase**
(Postgres + Auth) — semua gratis untuk skala kecil-menengah, dan langsung
cocok dideploy ke **Vercel**.

## 1. Setup Supabase

1. Buat project baru di https://supabase.com (gratis).
2. Buka **SQL Editor** → paste seluruh isi file `supabase/schema.sql` → Run.
   Ini akan membuat tabel `positions`, `schedule_slots`, `bookings`, beserta
   fungsi & Row Level Security yang menjaga data kandidat lain tidak bisa
   diakses publik.
3. Buka **Authentication → Users → Add user**, buat 1 akun untuk HR (email +
   password). Ini akun yang dipakai login di `/admin/login`.
4. Buka **Project Settings → API**, salin:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. Jalankan di lokal

```bash
npm install
cp .env.local.example .env.local
# isi .env.local dengan URL & anon key dari langkah di atas
npm run dev
```

Buka http://localhost:3000 (halaman kandidat) dan
http://localhost:3000/admin/login (login HR).

## 3. Deploy ke Vercel

1. Push folder ini ke repo GitHub.
2. Di Vercel: **New Project** → import repo tersebut.
3. Saat setup, tambahkan **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. Selesai — domain Vercel Anda otomatis jadi halaman kandidat, dan
   `/admin/login` jadi halaman HR.

## 4. Cara pakai (HR)

1. Login di `/admin/dashboard`.
2. Tab **Posisi**: tambahkan posisi-posisi yang bisa dipilih kandidat.
3. Tab **Jadwal**: pilih tanggal, pilih jam (bisa pakai template
   09:00-10:30 / 10:30-12:00 / 13:00-14:30 / 14:30-15:30 / 15:30-17:00, atau
   isi jam custom), atur kapasitas (jumlah kandidat per slot), dan opsional
   isi tipe online/offline + link Zoom atau alamat.
4. Tab **Booking**: lihat semua kandidat yang sudah booking, urut terbaru.
   Tombol **Export CSV** untuk mengunduh daftar (bisa dibuka di Excel/Sheets)
   karena saat ini belum ada sinkronisasi otomatis ke Google Sheets — kalau
   nanti butuh itu, tinggal ditambahkan.

## 5. Cara pakai (Kandidat)

1. Buka domain utama.
2. Isi nama & pilih posisi.
3. Pilih tanggal (biru = tersedia, merah = penuh, abu-abu = tidak dibuka HR).
4. Pilih jam yang muncul, konfirmasi.

## Catatan keamanan

- Kandidat tidak bisa login/melihat data kandidat lain — semua akses publik
  lewat 2 fungsi database (`get_slot_availability`, `book_slot`) yang hanya
  mengekspos ketersediaan slot, bukan data booking.
- Pengecekan kapasitas dilakukan di database (dengan row lock) supaya tidak
  terjadi double-booking saat dua kandidat klik jam yang sama bersamaan.
- Dashboard admin memakai Supabase Auth; saat ini didesain untuk 1 akun HR
  sesuai kebutuhan awal — kalau nanti perlu multi-akun HR, tinggal tambah
  user baru di Supabase Authentication, otomatis bisa login.
