# Technical Specification — PerennialHaven

## 1. Prinsip Teknis

Sebelum coding:
1. Periksa struktur repository dan package manager yang sudah digunakan.
2. Periksa framework, versi dependency, routing, styling, dan pola komponen yang sudah ada.
3. Jangan mengganti stack atau menginisialisasi ulang project tanpa alasan dan persetujuan.
4. Pertahankan konfigurasi yang sudah bekerja.

Jika repository memang kosong dan belum ada keputusan stack, usulan awal:
- React
- TypeScript
- Vite
- Tailwind CSS (jika sudah disepakati)
- Three.js
- React Three Fiber/Drei hanya jika sesuai dengan arsitektur project dan disetujui.

Jangan memasang library baru hanya karena populer. Periksa kebutuhan dan dependency yang tersedia terlebih dahulu.

## 2. Struktur Folder Usulan

Sesuaikan dengan repository aktual.

```text
src/
├── assets/
│   ├── images/
│   └── models/
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── home/
│   │   ├── HeroSection.tsx
│   │   ├── IntroductionSection.tsx
│   │   ├── FeaturedCollections.tsx
│   │   ├── ThreeDHighlight.tsx
│   │   └── GalleryPreview.tsx
│   ├── catalogue/
│   │   ├── CategoryFilter.tsx
│   │   ├── ProductCard.tsx
│   │   └── ProductGrid.tsx
│   └── viewer/
│       ├── ModelViewer.tsx
│       ├── ViewerControls.tsx
│       └── ViewerFallback.tsx
├── data/
│   └── products.ts
├── pages/
│   ├── HomePage.tsx
│   ├── CollectionsPage.tsx
│   ├── ProductDetailPage.tsx
│   ├── ViewerPage.tsx
│   ├── GalleryPage.tsx
│   └── AboutPage.tsx
├── hooks/
├── lib/
├── styles/
└── App.tsx
```

Jangan memaksakan struktur ini jika project sudah memiliki konvensi folder sendiri.

## 3. Data Produk

Pisahkan data katalog dari komponen UI. Gunakan satu sumber data terpusat.

Contoh tipe:

```ts
export type ProductCategory = "bouquet" | "single" | "gift";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  priceLabel: string;
  size?: string;
  imageSrc?: string;
  modelSrc?: string;
}
```

Ketentuan:
- `imageSrc` boleh kosong/null.
- `modelSrc` boleh kosong/null.
- Jangan membuat URL/path aset palsu.
- Jangan menganggap semua produk memiliki model 3D.
- `priceLabel` menyimpan format harga yang ditampilkan dari katalog.
- Jangan menghitung harga custom secara otomatis.

## 4. Three.js / 3D Viewer

### Format aset
Prioritaskan GLB/GLTF karena cocok untuk distribusi model 3D web. Konfirmasi format final dengan anggota tim pembuat model.

### Tanggung jawab viewer
- Membuat scene.
- Mengatur camera dan renderer.
- Menambahkan lighting yang sesuai.
- Memuat model dari path/URL yang benar.
- Menyesuaikan skala dan posisi model.
- Menyediakan orbit/rotate, zoom, pan, dan reset.
- Menangani resize.
- Membersihkan resource saat komponen unmount.
- Menampilkan loading/error/empty state.

### Interaksi
Gunakan OrbitControls atau implementasi setara:
- Rotate: drag mouse / touch.
- Zoom: scroll / pinch jika didukung.
- Pan: gesture atau tombol sesuai konfigurasi.
- Reset: kembalikan camera/target ke posisi awal.
- Fullscreen: gunakan Fullscreen API hanya jika sesuai implementasi dan tangani kegagalannya.

### Loading dan fallback
- Jangan memuat model yang belum ada.
- Jika `modelSrc` kosong, tampilkan fallback informatif dan jangan membuat model bunga palsu.
- Jika model gagal dimuat, tampilkan pesan yang ramah dan opsi kembali.
- Loading model jangan memblokir navigasi atau konten katalog.
- Pertimbangkan lazy loading viewer/model.

### Performa
- Jangan memuat semua model 3D pada halaman katalog.
- Muat model hanya ketika viewer dibuka.
- Hindari render loop yang tidak diperlukan.
- Pastikan renderer dan resource dibersihkan ketika tidak digunakan.
- Uji pada laptop dan perangkat mobile yang wajar.

## 5. Image Handling

- Hero: siapkan satu slot gambar full-bleed; file gambar belum tersedia.
- Foto katalog: sengaja kosong.
- Gallery: sengaja kosong sampai foto resmi tersedia.
- Jangan menggunakan remote image dari hasil pencarian.
- Jangan menggunakan placeholder berupa foto stock.
- Gunakan komponen image placeholder dengan dimensi/aspect ratio tetap.

## 6. Routing

Gunakan routing yang sudah ada. Jika belum ada:
- Home `/`
- Collections `/collections`
- Detail `/collections/:slug`
- Viewer `/3d/:slug`
- Gallery `/gallery`
- About `/about`

Jika implementasi satu halaman lebih sesuai dengan scope dan waktu, gunakan anchor navigation untuk section yang relevan. Hindari kompleksitas routing yang tidak diperlukan.

## 7. Accessibility

- Gunakan semantic elements (`header`, `nav`, `main`, `section`, `footer`).
- Semua tombol memiliki accessible name.
- Navigasi dapat digunakan dengan keyboard.
- Focus state terlihat.
- Gambar yang kelak diisi harus memiliki alt text.
- Jangan mengandalkan warna saja untuk menyampaikan status.
- Hormati `prefers-reduced-motion`.

## 8. Quality Checks

Sebelum menyatakan selesai:
- Jalankan lint/typecheck/build sesuai scripts yang tersedia.
- Periksa console browser.
- Periksa broken asset path.
- Uji kategori filter.
- Uji semua link navigasi.
- Uji halaman saat foto/model belum tersedia.
- Uji ukuran mobile, tablet, desktop.
- Uji 3D viewer dengan model valid ketika aset tersedia.
