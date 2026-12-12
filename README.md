# POS Kasir (web-kasir)

Aplikasi Point of Sale (POS) berbasis web untuk kasir: pilih produk, kelola keranjang, proses pembayaran, lalu tampilkan struk. Seluruh data hidup di server — katalog produk dan riwayat transaksi dibaca dari PostgreSQL lewat API, dan pembayaran dihitung ulang oleh backend sebelum disimpan.

Status saat ini: **full-stack selesai (Phase 1–6)** — frontend React, backend Express, dan database PostgreSQL (Supabase) sudah terhubung sepenuhnya.

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Frontend | React 19 + TypeScript (Vite) + Tailwind CSS v3 (PostCSS) |
| Backend | Node.js + Express 5 + TypeScript (ESM, dijalankan dengan `tsx watch`) |
| Database | PostgreSQL via Supabase, diakses driver `pg` (node-postgres) |
| Komunikasi | REST JSON; dev server Vite mem-proxy `/api` ke backend |

## Quick Start

Prasyarat: Node.js (disarankan 20.12+ karena backend memakai `process.loadEnvFile()` bawaan Node) dan pnpm.

### 1. Install dependency (frontend dan backend terpisah)

```bash
cd frontend
pnpm install

cd ../backend
pnpm install
```

### 2. Siapkan database Supabase

1. Buat project Supabase baru.
2. Di **SQL Editor**, jalankan seluruh isi [`backend/db/schema.sql`](backend/db/schema.sql) **satu kali** untuk membuat tabel `products`, `transactions`, dan `transaction_items`. (Script ini tidak memakai `IF NOT EXISTS`; menjalankannya dua kali akan error.)
3. Jalankan juga [`backend/db/seed.sql`](backend/db/seed.sql) untuk mengisi 6 produk awal. Script ini aman dijalankan ulang karena memakai `ON CONFLICT (id) DO NOTHING` dan menyelaraskan sequence `SERIAL` setelahnya.
4. Buat file `backend/.env` dari contoh [`backend/.env.example`](backend/.env.example), lalu isi `DATABASE_URL` dengan connection string **Session pooler** (port 5432) dari dialog **Connect** di dashboard Supabase, mengganti `[YOUR-PASSWORD]` dengan password database project kamu:

   ```dotenv
   DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres
   ```

   File `backend/.env` sudah masuk `.gitignore` — jangan pernah di-commit atau dibagikan.

### 3. Jalankan kedua server (dua terminal terpisah)

Backend dulu, di terminal pertama:

```bash
cd backend
pnpm dev
```

Log yang benar: server mencetak alamatnya lalu `Database terhubung`. Backend berjalan di `http://localhost:3000`.

Frontend, di terminal kedua:

```bash
cd frontend
pnpm dev
```

Frontend berjalan di `http://localhost:5173`. **Kedua server harus menyala bersamaan** — frontend mengakses backend lewat proxy Vite.

## Commands

### Frontend (`frontend/`)

| Command | Kegunaan |
|---|---|
| `pnpm dev` | Menjalankan dev server Vite (port 5173) |
| `pnpm build` | Type-check TypeScript lalu build production ke `dist/` |
| `pnpm preview` | Menampilkan hasil build production secara lokal |
| `pnpm lint` | Menjalankan ESLint |

### Backend (`backend/`)

| Command | Kegunaan |
|---|---|
| `pnpm dev` | Menjalankan server dengan `tsx watch src/index.ts` (port 3000, auto-restart saat file berubah) |
| `pnpm build` | Compile TypeScript ke `dist/` |

Belum ada test suite di proyek ini (`pnpm test` di backend masih placeholder bawaan).

## API

Base URL lokal: `http://localhost:3000`. Dari browser frontend tidak perlu URL absolut — Vite mem-proxy semua request yang diawali `/api` ke backend (lihat Keputusan Penting).

| Method & Path | Kegunaan |
|---|---|
| `GET /` | Health check, membalas `{ "message": "POS Kasir API jalan" }` |
| `GET /api/products` | Semua produk dari tabel `products`, urut `id` |
| `GET /api/transactions` | Semua transaksi (terbaru di akhir) lengkap dengan `items` bersarang |
| `POST /api/transactions` | Buat transaksi baru; membalas `201` dengan transaksi tersimpan |

### Membuat transaksi

Client hanya mengirim `items` dan `paid`. Nama, harga, subtotal, pajak, total, dan kembalian **dihitung ulang server dari database** — nilai dari client selain `productId`, `quantity`, dan `paid` tidak dipercaya.

```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"quantity":2}],"paid":50000}'
```

Respons sukses (`201`):

```json
{
  "id": "TRX-0001",
  "createdAt": "2026-12-12T17:27:27.423Z",
  "items": [
    { "productId": 1, "name": "Kopi Hitam", "price": 15000, "quantity": 2, "subtotal": 30000 }
  ],
  "subtotal": 30000,
  "tax": 3000,
  "total": 33000,
  "paid": 50000,
  "change": 17000
}
```

Kode error: `400` (validasi input atau pembayaran kurang), `404` (produk tidak ditemukan), `409` (stok tidak mencukupi), `500` (gagal di server/database).

## Fitur

- **Katalog produk dari API** — dimuat dengan `fetch` saat halaman dibuka, lengkap dengan status loading dan pesan error bila backend tidak dapat dijangkau.
- **Keranjang** — tambah produk, ubah jumlah, hapus item, dengan subtotal, pajak 10%, dan total sebagai pratinjau di layar.
- **Pembayaran terhubung server** — tombol cepat Uang pas / 20rb / 50rb / 100rb / 200rb, tombol ter-disable selama proses (`Memproses...`), dan pesan error dari server ditampilkan di bawah panel bila gagal. Keranjang hanya dikosongkan setelah transaksi berhasil tersimpan.
- **Stok selalu segar** — setelah pembayaran berhasil, katalog dimuat ulang otomatis sehingga stok yang berkurang terlihat tanpa reload halaman.
- **Struk** — modal struk berasal dari respons `POST` server (id `TRX-####` dibuat server), dan bisa dibuka lagi dari riwayat.
- **Riwayat transaksi dari database** — filter Hari ini/Semua, pencarian berdasarkan id atau nama produk, total omzet, dan export CSV.

## Struktur Folder

```text
web-kasir/
  frontend/                     Aplikasi React (Vite)
    src/
      main.tsx                  Entry point aplikasi React
      App.tsx                   State keranjang, produk, pembayaran, dan riwayat
      index.css                 Directive Tailwind CSS v3
      components/
        ProductCard.tsx         Kartu produk di katalog
        CartItem.tsx            Baris item di keranjang
        PaymentPanel.tsx        Input uang diterima dan tombol proses pembayaran
        ReceiptModal.tsx        Modal/struk transaksi
        TransactionHistory.tsx  Daftar riwayat + filter + pencarian + export CSV
      hooks/
        useTransactions.ts      Ambil/refresh riwayat transaksi dari API
      types/
        product.ts              Interface Product
        cart.ts                 Interface CartLine (Product + quantity)
        transaction.ts          Interface Transaction, TransactionItem, StoredTransaction
      utils/
        format.ts               formatRupiah()
        exportCsv.ts            Export riwayat transaksi ke CSV
  backend/                      API Express + TypeScript
    .env.example                Template DATABASE_URL (tanpa secret asli)
    db/
      schema.sql                DDL tabel products, transactions, transaction_items
      seed.sql                  Isi 6 produk awal ke tabel products
    src/
      index.ts                  Route: GET /, GET /api/products,
                                GET /api/transactions, POST /api/transactions
      db/
        connection.ts           Pool pg dari DATABASE_URL + testConnection()
      types/
        product.ts              Interface Product (mirror frontend)
        transaction.ts          CreateTransactionRequest, Transaction, TransactionItem
```

## Keputusan Penting

- **Tailwind CSS v3** dipakai lewat PostCSS (`postcss.config.js` + `tailwind.config.js` + directive `@tailwind` di `frontend/src/index.css`), bukan Tailwind v4. Jangan mencampur konfigurasi v3 dan v4.
- **Alias `@`** menunjuk ke `frontend/src/` (diatur di `vite.config.ts` dan `tsconfig.app.json`) untuk import yang lebih pendek, misalnya `@/types/product`.
- **Proxy Vite untuk development**: `server.proxy` di `vite.config.ts` meneruskan `/api` ke `http://localhost:3000` tanpa rewrite, sehingga browser selalu memanggil origin yang sama dan tidak perlu CORS selama development. Proxy ini hanya berlaku untuk dev server; untuk deployment production nanti perlu base URL API/CORS atau reverse proxy tersendiri.
- **Backend memakai ESM** (`"type": "module"`), jadi import relatif di source backend selalu memakai ekstensi `.js` (mis. `./db/connection.js`) agar hasil compile di `dist/` bisa dijalankan Node.
- **Harga dan stok divalidasi server**: `POST /api/transactions` mengunci baris produk (`SELECT ... FOR UPDATE`) dalam satu transaksi database (`BEGIN`/`COMMIT`/`ROLLBACK` dengan client khusus dari pool), mengurangi stok, lalu menyimpan transaksi dan itemnya sebagai snapshot nama/harga saat itu juga — atomik: semua berhasil, atau semua batal.
- **ID transaksi** berformat `TRX-0001`, `TRX-0002`, … dihasilkan server dari jumlah transaksi di database.
- **Tanggal di jaringan**: API mengirim `createdAt` sebagai string ISO (bentuk `StoredTransaction`); frontend mengubahnya kembali menjadi `Date` sebelum dipakai UI.
- **`image` pada produk bertipe `string | null`** karena kolom database-nya nullable; produk tanpa gambar datang sebagai `null`.

## Data Structures

- `Product` — `{ id, name, price, stock, image?: string | null }`
- `CartLine` — `Product` + `quantity`
- `TransactionItemInput` — `{ productId, quantity }` (input per item dari client)
- `CreateTransactionRequest` — `{ items: TransactionItemInput[], paid }` (body `POST /api/transactions`)
- `TransactionItem` — `{ productId, name, price, quantity, subtotal }` (snapshot harga saat transaksi)
- `Transaction` — `{ id, createdAt, items, subtotal, tax, total, paid, change }`
- `StoredTransaction` — bentuk `Transaction` versi JSON dari API (`createdAt` berupa string)

## Pengembangan Selanjutnya (belum dikerjakan)

- CRUD produk untuk admin (tambah/edit/hapus produk dari UI).
- Deployment production (proxy Vite hanya untuk development).
- Autentikasi dan multi-pengguna.
- Test suite otomatis untuk frontend dan backend.
