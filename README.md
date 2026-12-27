# cntyaa.store — Jasdor Kopi Kenangan

Website storefront statis mobile-first untuk layanan jasdor khusus **Kopi Kenangan**. Sudah dipecah rapi per fungsi sehingga mudah diedit dan langsung siap diunggah ke **GitHub Pages**, **InfinityFree**, atau **Vercel** tanpa proses build.

## Struktur Folder

```text
cntyaa-store/
├── index.html          # Struktur halaman, toolbar, drawer, sheet, dan modal
├── css/
│   ├── variables.css   # Tema warna (#164035 & #df9f58), mode gelap/terang, token desain
│   ├── base.css        # Reset CSS, layout mobile-first, tombol, input form, footer
│   └── components.css  # Header, hero, outlet bar, grid menu, sheet, modal, toast
├── js/
│   ├── config.js       # Nama toko, nomor WA admin, biaya jasa, zona waktu, interval jadwal
│   ├── data.js         # Daftar outlet Kopi Kenangan, kategori, topping, dan 36 menu
│   ├── icons.js        # Ilustrasi SVG minimalis untuk menu & ikon antarmuka
│   ├── state.js        # State aplikasi dan penyimpanan localStorage
│   ├── cart.js         # Logika keranjang, kalkulasi harga, dan formatter pesan order
│   ├── ui.js           # Render tampilan, modal peringatan, keranjang 5 kolom, dan info
│   └── app.js          # Event listener dan alur interaksi utama
└── README.md
```

## Cara Kustomisasi

1. **Ubah nomor WhatsApp admin & biaya jasa** di `js/config.js`:
   - `whatsappNumber`: isi format internasional tanpa `+` (contoh `"6281234567890"`). Jika dikosongkan (`""`), hanya tombol **Salin Pesan** yang tampil.
   - `feePerItem`: nominal biaya jasa per cup/item (isi `0` jika tanpa biaya jasa).
   - `largePriceDiff`: tambahan harga ukuran Large.
2. **Ubah daftar outlet, menu, harga, atau topping** di `js/data.js`:
   - Edit `OUTLETS` untuk menambah/menghapus gerai Kopi Kenangan.
   - Edit `MENU_ITEMS` untuk memperbarui nama, deskripsi, atau harga (harga bawaan adalah estimasi dan dapat disesuaikan dengan outlet pilihan).
3. **Ubah warna tema** di `css/variables.css`:
   - `--pine: #164035;` (hijau tua)
   - `--amber: #df9f58;` (karamel amber)

## Cara Deploy Gratis

- **GitHub Pages**: Push semua isi folder `cntyaa-store` ke branch `main` repository GitHub, lalu aktifkan **Settings → Pages → Deploy from branch (`main` / root)**.
- **InfinityFree**: Upload semua isi folder `cntyaa-store` (pastikan `index.html`, folder `css/`, dan folder `js/` berada sejajar) ke dalam folder `htdocs/`.
- **Vercel**: Import repository GitHub ke Vercel dengan framework preset **Other** (tanpa build command dan output directory dikosongkan).

## Status Toko OFF & Overlay
- Atur `CONFIG.storeStatus.isOpen` (`true` / `false`) atau isi `CONFIG.storeStatus.remoteStatusUrl` di `js/config.js`.
- Saat `isOpen: false`, overlay penanda toko sedang OFF muncul dengan tombol **Lihat Menu Saja**, menampilkan banner status di halaman, serta mengunci aksi pemesanan.
