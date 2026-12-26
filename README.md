# E-Food — Dapur Ummi Kyana Palembang

Website katalog makanan dan layanan katering yang dibangun dengan Next.js App Router, React, TypeScript, Motion, dan CSS responsif.

## Backend production
- Neon PostgreSQL untuk katalog, pelanggan, pesanan, dan pembayaran.
- Neon Managed Better Auth untuk registrasi, login, dan session.
- Neon Object Storage private bucket untuk bukti transfer.
- Vercel untuk hosting dan deployment.
- PDF kuitansi dibuat setelah admin menyetujui pembayaran.

## Fitur
- Katalog menu dan layanan.
- Keranjang dan checkout pelanggan.
- Dashboard pelanggan dan riwayat pesanan.
- Konfirmasi transfer manual melalui WhatsApp dan unggah bukti transfer.
- Dashboard admin untuk verifikasi pembayaran.
- Kuitansi PDF setelah pembayaran disetujui.

## Menjalankan lokal
1. Salin environment variables yang tercantum di `README.backend.md` ke `.env.local`.
2. Jalankan `npm install`.
3. Jalankan `npm run dev` dan buka http://localhost:3000.

## Catatan operasional
Harga menu pada katalog merupakan data arsip dan harus diverifikasi oleh pengelola sebelum dianggap harga aktif. Detail rekening tidak diisi otomatis; pengelola perlu menyampaikan rekening melalui WhatsApp sebelum pelanggan melakukan transfer. Dashboard admin hanya dapat diakses akun yang sudah diberi role `admin` di Neon Auth.

Dokumentasi backend dan variabel environment: `README.backend.md`.
