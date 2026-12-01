# Implementation Plan — PerennialHaven

## Phase 0 — Repository Audit

- [ ] Baca package.json dan lockfile.
- [ ] Identifikasi framework, versi, scripts, router, dan styling.
- [ ] Jalankan project saat ini sebelum mengubah kode.
- [ ] Identifikasi komponen/aset yang sudah tersedia.
- [ ] Catat keputusan teknis dan jangan mengganti stack tanpa kebutuhan.

**Output:** ringkasan kondisi repository dan rencana implementasi yang sesuai.

## Phase 1 — Foundation & Design System

- [ ] Buat design tokens warna, typography, spacing.
- [ ] Siapkan global styles.
- [ ] Buat layout container dan responsive breakpoints.
- [ ] Buat Navbar dan Footer.
- [ ] Pastikan logo area kosong tanpa logo placeholder.

**Acceptance:** seluruh halaman menggunakan gaya visual konsisten.

## Phase 2 — Landing Page

- [ ] Buat hero full-bleed, satu gambar, minimal copy.
- [ ] Pastikan hero bukan dua kolom.
- [ ] Buat introduction singkat.
- [ ] Buat featured collection.
- [ ] Buat highlight 3D experience.
- [ ] Buat gallery preview dengan placeholder kosong.
- [ ] Buat about section hanya dengan informasi yang tersedia.

**Acceptance:** landing page terasa minimalis, visual-first, dan responsif.

## Phase 3 — Catalogue

- [ ] Buat data produk terpusat berdasarkan `CONTENT_AND_CATALOG.md`.
- [ ] Buat category filter.
- [ ] Buat product card reusable.
- [ ] Buat placeholder image polos.
- [ ] Buat product detail.
- [ ] Pastikan tidak ada CTA transaksi.

**Acceptance:** semua produk dan harga tampil sesuai sumber.

## Phase 4 — Three.js Integration

- [ ] Konfirmasi format model dan lokasi file dengan anggota tim.
- [ ] Buat viewer container.
- [ ] Implementasikan scene, camera, renderer, lighting.
- [ ] Load GLB/GLTF.
- [ ] Implementasikan rotate, zoom, pan.
- [ ] Implementasikan reset view dan fullscreen jika memungkinkan.
- [ ] Implementasikan loading/error/empty state.
- [ ] Lazy load model.
- [ ] Uji lifecycle dan cleanup.

**Acceptance:** model valid dapat dieksplorasi tanpa merusak halaman ketika model tidak tersedia.

## Phase 5 — Gallery & About

- [ ] Buat layout gallery.
- [ ] Gunakan placeholder kosong sampai foto resmi diberikan.
- [ ] Buat about section berdasarkan informasi resmi.
- [ ] Jangan mengarang kontak atau cerita brand.

## Phase 6 — QA & Polish

- [ ] Uji desktop.
- [ ] Uji tablet.
- [ ] Uji mobile.
- [ ] Uji keyboard navigation.
- [ ] Uji filter dan navigasi.
- [ ] Uji empty state aset.
- [ ] Uji model 3D valid.
- [ ] Jalankan lint/typecheck/build.
- [ ] Perbaiki console error dan broken assets.

## Prioritas jika waktu terbatas

1. Landing page + navbar.
2. Katalog dan data produk.
3. Detail produk.
4. Integrasi 3D viewer.
5. Responsive QA.
6. Gallery dan About.
7. Motion/dekorasi tambahan.

Jangan mengorbankan fungsi inti untuk animasi dekoratif.
