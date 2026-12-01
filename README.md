# PerennialHaven — Interactive 3D Flower Catalogue

Website katalog digital interaktif untuk **PerennialHaven** yang menyajikan koleksi rangkaian bunga beserta pengalaman eksplorasi model buket 3D secara langsung di browser menggunakan **Three.js**.

> **Catatan Ruang Lingkup:** Proyek ini adalah website katalog visual (*showcase*), **bukan** platform e-commerce. Tidak terdapat fitur keranjang belanja, checkout, pembayaran, akun pengguna, maupun pemesanan online.

---

## Ringkasan Proyek

PerennialHaven mengubah katalog statis PDF (`docs/Perennial-Haven-Product-Catalogue.pdf`) menjadi pengalaman web editorial yang minimalis dan interaktif:

- **Landing Page (`/`):** Hero 3D full-bleed (cabang sakura prosedural / `.glb` opsional), pengenalan brand, ringkasan 3 kategori utama, highlight pengalaman 3D, pratinjau galeri, dan ringkasan tentang PerennialHaven.
- **Katalog Produk (`/collections` & `/collections/:slug`):** Daftar 10 produk resmi dalam 3 kategori (**Bouquet**, **Single**, **Gift**), dilengkapi filter kategori yang tersinkronisasi dengan URL query (`?category=...`) serta halaman detail masing-masing produk.
- **3D Viewer Interaktif (`/3d` & `/3d/:slug`):** Menampilkan model 3D untuk seluruh 10 produk dengan kontrol orbit 360° (`Zoom In`, `Zoom Out`, `Reset View`, `Fullscreen`). Mendukung file `.glb`/`.gltf` eksternal dengan fallback otomatis ke model 3D prosedural Three.js (`src/lib/proceduralFlowers.ts`).
- **Galeri & Tentang (`/gallery` & `/about`):** Etalase 10 kategori rangkaian bunga tanpa harga serta informasi profil PerennialHaven.
- **Aksesibilitas & Efek Visual:** Mendukung navigasi keyboard, indikator fokus kontras tinggi, `prefers-reduced-motion: reduce`, dan efek kelopak sakura jatuh dengan tombol jeda (`Pause Petals`).

---

## Tech Stack

| Lapisan | Teknologi |
|---|---|
| UI Framework | React `19.1.0` + React DOM `19.1.0` |
| Routing | React Router DOM `7.6.0` |
| Bahasa | TypeScript `5.8.3` (`strict` mode) |
| Bundler & Dev Server | Vite `6.3.5` + `@vitejs/plugin-react` |
| 3D Engine | Three.js `0.187.0` (`OrbitControls`, `GLTFLoader`, `RoomEnvironment`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`). Design token di `@theme` pada `src/index.css`, primitif bersama di `src/styles/ui.ts` |

---

## Prasyarat

- **Node.js** (disarankan v18+ atau v20+)
- **npm** (bawaan Node.js)

---

## Cara Menjalankan Proyek

Pastikan kamu berada di dalam folder root repositori (`Perennial-Haven`):

```bash
cd Perennial-Haven
```

1. **Instal dependensi:**

   ```bash
   npm install
   ```

2. **Jalankan server development:**

   ```bash
   npm run dev
   ```

   Buka URL lokal yang ditampilkan Vite di terminal (umumnya `http://localhost:5173`).

3. **Perintah lainnya:**

   | Perintah | Fungsi |
   |---|---|
   | `npm run typecheck` | Memeriksa tipe TypeScript (`tsc --noEmit`) tanpa menghasilkan output build |
   | `npm run build` | Menjalankan typecheck lalu mem-build aplikasi produksi ke folder `dist/` |
   | `npm run preview` | Menjalankan preview lokal dari hasil build `dist/` |

---

## Struktur Folder

```text
Perennial-Haven/
├── docs/                                  # Dokumentasi produk, desain, arsitektur, & worklog
├── public/
│   ├── images/                            # Aset foto produk (products/) & galeri (gallery/)
│   └── models/                            # Tempat file model 3D (.glb/.gltf) opsional
├── src/
│   ├── components/
│   │   ├── catalogue/                     # CategoryFilter, ProductCard, ProductGrid
│   │   ├── common/                        # MediaPlaceholder, PetalOverlay, RevealSection
│   │   ├── home/                          # Section landing page (HeroSection, FeaturedCollections, dll.)
│   │   ├── layout/                        # Layout, Navbar, Footer
│   │   └── viewer/                        # ModelViewer (Three.js), ViewerControls, ViewerFallback
│   ├── data/
│   │   ├── gallery.ts                     # Data 10 kategori galeri
│   │   └── products.ts                    # Data terpusat 10 produk, HERO_MEDIA, & kategori
│   ├── lib/
│   │   └── proceduralFlowers.ts           # Generator model 3D prosedural Three.js untuk 10 produk
│   ├── pages/                             # HomePage, CollectionsPage, ProductDetailPage, ViewerPage, GalleryPage, AboutPage, NotFoundPage
│   ├── styles/                            # Design tokens & stylesheet global
│   ├── App.tsx                            # Konfigurasi routing & lazy loading ViewerPage
│   └── main.tsx                           # Entry point React
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Rute Halaman

| Rute | Halaman |
|---|---|
| `/` | Landing page (Home) |
| `/collections` | Katalog produk dengan filter `?category=bouquet\|single\|gift` |
| `/collections/:slug` | Detail produk berdasarkan slug |
| `/3d` | 3D Viewer (menampilkan produk pertama + switcher 10 produk) |
| `/3d/:slug` | 3D Viewer untuk produk tertentu |
| `/gallery` | Galeri kategori rangkaian bunga |
| `/about` | Informasi tentang PerennialHaven |

---

## Aset & Model 3D

- **Foto Produk & Galeri:** Disimpan di `public/images/products/` dan `public/images/gallery/`, lalu dihubungkan melalui `src/data/products.ts` dan `src/data/gallery.ts`.
- **Model 3D Eksternal (`.glb` / `.gltf`):** Letakkan file model di `public/models/` (lihat panduan di `public/models/README.md`) dan isi properti `modelSrc` pada item terkait di `src/data/products.ts` atau `HERO_MEDIA.modelSrc`.
- **Fallback 3D Prosedural:** Apabila `modelSrc` belum diisi, `ModelViewer` otomatis merender model 3D prosedural dari `src/lib/proceduralFlowers.ts`, dan `HeroSection` merender cabang sakura 3D prosedural.

---

## Dokumentasi Lengkap (`docs/`)

| File | Isi |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Tujuan produk, ruang lingkup, pengguna, kebutuhan fungsional/nonfungsional, dan kriteria penerimaan |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Arah visual, warna, tipografi, spacing, komponen, dan aturan gambar |
| [`docs/INFORMATION_ARCHITECTURE.md`](docs/INFORMATION_ARCHITECTURE.md) | Struktur halaman, navigasi, dan alur pengguna |
| [`docs/TECHNICAL_SPEC.md`](docs/TECHNICAL_SPEC.md) | Arsitektur frontend, Three.js, routing, dan integrasi aset 3D |
| [`docs/CONTENT_AND_CATALOG.md`](docs/CONTENT_AND_CATALOG.md) | Data katalog berdasarkan PDF resmi PerennialHaven |
| [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) | Urutan implementasi dan checklist pengerjaan |
| [`docs/AGENTS.md`](docs/AGENTS.md) | Instruksi kerja wajib untuk AI coding agent |
| [`docs/WORKLOG.md`](docs/WORKLOG.md) | Catatan implementasi, peta file, dan progres pengerjaan |
