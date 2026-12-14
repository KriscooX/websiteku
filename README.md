# ApsKos Admin

Aplikasi web untuk membantu pengelola kos mencatat kamar, penghuni, dan pembayaran sewa.

**Demo:** https://kelolakos-ayko.netlify.app/

![Tampilan beranda ApsKos Admin](screenshot.png)

## Fitur

- Registrasi, login, dan reset password
- Dashboard ringkasan kamar terisi, kosong, dan belum bayar
- Tambah, ubah, dan hapus kamar
- Kelola penghuni: isi kamar, edit data, pindah kamar, dan keluar
- Catat pembayaran, perpanjang sewa, dan lihat riwayat pembayaran
- Ekspor laporan ke CSV dan cetak laporan
- Pengaturan data kos

## Teknologi

- React
- Vite
- Supabase (autentikasi dan database)

## Menjalankan aplikasi

Syarat: Node.js 22.13 atau lebih baru, serta proyek Supabase.

1. Clone repositori dan pasang dependensi:

   ```bash
   git clone https://github.com/KriscooX/websiteku.git
   cd websiteku
   npm install
   ```

2. Buat file `.env` di folder utama:

   ```env
   VITE_SUPABASE_URL=url_proyek_supabase
   VITE_SUPABASE_ANON_KEY=anon_key_supabase
   ```

3. Jalankan:

   ```bash
   npm run dev
   ```

4. Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

## Database

Aplikasi memakai tabel `kos`, `rooms`, `tenants`, `occupancies`, `bills`, `payments`, dan view `v_rooms_overview` di Supabase. Skema SQL belum disertakan di repositori ini, jadi perlu disiapkan sendiri sebelum aplikasi bisa dipakai.
