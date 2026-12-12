# POS Kasir (web-kasir)

Aplikasi Point of Sale (POS) berbasis web untuk simulasi kasir: pilih produk, kelola keranjang, hitung subtotal + pajak 10% + total, proses pembayaran dengan uang diterima dan kembalian, lalu tampilkan struk. Riwayat transaksi tersimpan di `localStorage` browser.

Status saat ini masih **frontend saja** (Phase 1–4): data produk dummy dan transaksi belum terhubung ke backend/database.

## Quick Start

Prasyarat: Node.js dan pnpm.

1. Install dependency:

   ```bash
   pnpm install
   ```

2. Jalankan dev server:

   ```bash
   pnpm dev
   ```

3. Buka aplikasi di browser (default Vite, contoh saat dijalankan lokal: `http://127.0.0.1:5173/`).

Tidak ada file `.env` yang dibutuhkan untuk versi frontend ini.

## Commands

| Command | Kegunaan |
|---|---|
| `pnpm dev` | Menjalankan dev server Vite |
| `pnpm build` | Type-check dengan TypeScript lalu build production ke `dist/` |
| `pnpm preview` | Menampilkan hasil build production secara lokal |
| `pnpm lint` | Menjalankan ESLint |

## Fitur

- Katalog produk dummy (6 produk di `src/data/products.ts`): nama, harga, dan stok yang ditampilkan.
- Keranjang: tambah produk, ubah jumlah, hapus item, hitung subtotal, pajak 10%, dan total.
- Pembayaran: input uang diterima (termasuk tombol cepat Uang pas, 20rb, 50rb, 100rb, 200rb) dan perhitungan kembalian.
- Struk: modal struk transaksi terakhir, bisa dibuka lagi dari riwayat.
- Riwayat transaksi: tersimpan di `localStorage` dengan key `pos-kasir-transaksi`, filter Hari ini/Semua, pencarian, total omzet, dan export CSV.

## Arsitektur

```text
src/
  main.tsx                      Entry point aplikasi React
  App.tsx                       State keranjang, hitungan total, dan proses pembayaran
  index.css                     Directive Tailwind CSS v3
  components/
    ProductCard.tsx             Kartu produk di katalog
    CartItem.tsx                Baris item di keranjang
    PaymentPanel.tsx            Input uang diterima dan tombol proses pembayaran
    ReceiptModal.tsx            Modal/struk transaksi
    TransactionHistory.tsx      Daftar riwayat transaksi + filter + export CSV
  data/
    products.ts                 Data produk dummy
  hooks/
    useTransactions.ts          Baca/tulis riwayat transaksi ke localStorage
  types/
    product.ts                  Interface Product
    cart.ts                     Interface CartLine (Product + quantity)
    transaction.ts              Interface Transaction, TransactionItem, StoredTransaction
  utils/
    format.ts                   formatRupiah()
    exportCsv.ts                Export riwayat transaksi ke CSV
```

### Keputusan penting (singkat)

- **Tailwind CSS v3** dipakai lewat PostCSS (`postcss.config.js` + `tailwind.config.js` + directive `@tailwind` di `src/index.css`), bukan Tailwind v4. Jangan mencampur konfigurasi v3 dan v4.
- Alias `@` menunjuk ke `src/` (diatur di `vite.config.ts` dan `tsconfig.app.json`) untuk import yang lebih pendek, misalnya `@/types/product`.
- Transaksi disimpan di `localStorage` sebagai simulasi Phase 4 — `StoredTransaction` memakai `createdAt: string` (ISO string) karena JSON tidak menyimpan tipe `Date`, lalu diubah kembali menjadi `Date` saat dibaca (`useTransactions`).
- Stok produk saat ini hanya ditampilkan; belum dikurangi saat transaksi dan belum terhubung ke database.

## Data structures

- `Product` — `{ id, name, price, stock, image? }`
- `CartLine` — `Product` + `quantity`
- `Transaction` / `TransactionItem` — hasil transaksi dan item-itemnya
- `StoredTransaction` — bentuk `Transaction` yang disimpan di `localStorage` (`createdAt` berupa string)

## Langkah berikutnya

Sesuai roadmap proyek (`AGENTS.md`): Phase 5 (Backend & Database — Express + TypeScript, PostgreSQL via Supabase), lalu Phase 6 (integrasi frontend ke API).
