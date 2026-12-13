# POS Kasir (web-kasir)

Aplikasi Point of Sale (POS) berbasis web untuk kasir: pilih produk, kelola keranjang, proses pembayaran, lalu tampilkan struk. Seluruh data hidup di server — katalog produk dan riwayat transaksi dibaca dari PostgreSQL lewat API, pembayaran dihitung ulang oleh backend sebelum disimpan, dan gambar produk di-upload ke Supabase Storage.

Status saat ini: **full-stack selesai dan sudah di-refactor ke arsitektur modular** — frontend React, backend Express (`routes/controllers/services`), database PostgreSQL (Supabase), dan penyimpanan gambar (Supabase Storage) sudah terhubung sepenuhnya. Request divalidasi Zod di backend, ID transaksi dibuat dari sequence PostgreSQL, dan proyek ini sekarang monorepo pnpm (`frontend/`, `backend/`, `packages/shared/`) lengkap dengan test suite di kedua sisi. Fondasi deployment (base URL API lewat env + CORS) sudah disiapkan; deploy production-nya sendiri belum dikerjakan.

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Frontend | React 19 + TypeScript (Vite) + Tailwind CSS v3 (PostCSS) |
| Backend | Node.js + Express 5 + TypeScript (ESM, dijalankan dengan `tsx watch`) |
| Database | PostgreSQL via Supabase, diakses driver `pg` (node-postgres) |
| Storage gambar | Supabase Storage (bucket publik `product-images`), diakses `@supabase/supabase-js` dari backend |
| Upload | `multer` di backend (memory storage, divalidasi format & ukuran) |
| Komunikasi | REST JSON; dev server Vite mem-proxy `/api` ke backend |
| Types bersama | Package `@web-kasir/shared` (pnpm workspace) — satu sumber type domain untuk frontend & backend |

## Quick Start

Prasyarat: Node.js (disarankan 20.12+ karena backend memakai `process.loadEnvFile()` bawaan Node) dan pnpm.

### 1. Install dependency (pnpm workspace, dari root)

Repo ini memakai satu workspace pnpm di root (`frontend/`, `backend/`, `packages/shared/`) dengan satu lockfile. Dari root `web-kasir/`:

```bash
pnpm install
pnpm -r build
```

`pnpm -r build` perlu dijalankan satu kali setelah clone baru supaya output build `packages/shared/dist` terbentuk — folder itu hasil build dan sengaja tidak di-commit; frontend dan backend mengimpor shared types dari sana. Build rekursif menjalankan tiap package sesuai urutan dependensinya (shared dulu, baru backend & frontend).

### 2. Siapkan database dan storage Supabase

1. Buat project Supabase baru.
2. Di **SQL Editor**, jalankan seluruh isi [`backend/db/schema.sql`](backend/db/schema.sql) **satu kali** untuk membuat tabel `products`, `transactions`, `transaction_items`, dan sequence `trx_seq`. (Script ini tidak memakai `IF NOT EXISTS`; menjalankannya dua kali akan error.)
3. Jalankan juga [`backend/db/seed.sql`](backend/db/seed.sql) untuk mengisi 6 produk awal. Script ini aman dijalankan ulang karena memakai `ON CONFLICT (id) DO NOTHING` dan menyelaraskan sequence `SERIAL` setelahnya.
4. Buat bucket **Storage** untuk gambar produk:
   - Menu **Storage** → **New bucket**
   - Name: `product-images`
   - Aktifkan **Public bucket** — foto produk memang ditampilkan ke pengunjung, jadi URL publiknya harus bisa dibuka. Upload tetap hanya lewat backend (pakai secret key), bukan langsung dari browser.
5. Buat file `backend/.env` dari contoh [`backend/.env.example`](backend/.env.example), lalu isi minimal tiga variabel ini:

   ```dotenv
   DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres
   SUPABASE_URL=https://[PROJECT-REF].supabase.co
   SUPABASE_SECRET_KEY=[SB_SECRET_KEY_DARI_SUPABASE]
   PORT=3000
   FRONTEND_URL=http://localhost:5173
   ```

   - `DATABASE_URL`: connection string **Session pooler** (port 5432) dari dialog **Connect** di dashboard Supabase, mengganti `[YOUR-PASSWORD]` dengan password database project kamu.
   - `SUPABASE_URL`: **origin proyek saja**. Jangan tambahkan `/rest/v1/` atau `/storage/v1/` di belakangnya — SDK Supabase menambahkan path-nya sendiri, dan URL yang dobel path akan ditolak (`Invalid path specified in request URL`).
   - `SUPABASE_SECRET_KEY`: secret key terbaru dari **Project Settings → API** (format `sb_secret_...`). Ini kredensial penuh ke proyekmu — hanya untuk backend, jangan pernah di-commit, dibagikan, atau di-prefix `VITE_`.
   - `PORT` (opsional): port backend, default `3000` kalau tidak diisi.
   - `FRONTEND_URL` (opsional, untuk production): origin frontend yang diizinkan CORS di backend, tanpa slash di akhir.
   - `TEST_DATABASE_URL` (hanya untuk integration test): connection string database test yang terpisah. Jangan arahkan ke database utama/production — kalau kosong, integration test backend otomatis di-skip oleh Vitest.

   File `backend/.env` sudah masuk `.gitignore` — jangan pernah di-commit atau dibagikan.

6. (Opsional, untuk production saja) frontend membaca base URL API dari env `VITE_API_URL`. Tanpa env ini frontend memakai `/api` (proxy Vite saat dev). Lihat [`frontend/.env.example`](frontend/.env.example).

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

Dari root repo, perintah yang sama bisa dijalankan dengan `pnpm --filter backend dev` dan `pnpm --filter web-kasir dev`.

## Commands

### Frontend (`frontend/`)

| Command | Kegunaan |
|---|---|
| `pnpm dev` | Menjalankan dev server Vite (port 5173) |
| `pnpm build` | Type-check TypeScript lalu build production ke `dist/` |
| `pnpm preview` | Menampilkan hasil build production secara lokal |
| `pnpm lint` | Menjalankan ESLint |
| `pnpm test` | Menjalankan unit test Vitest (`useCart`, perhitungan pembayaran, komponen riwayat) |

### Backend (`backend/`)

| Command | Kegunaan |
|---|---|
| `pnpm dev` | Menjalankan server dengan `tsx watch src/index.ts` (port 3000, auto-restart saat file berubah) |
| `pnpm build` | Compile TypeScript ke `dist/` |
| `pnpm test` | Menjalankan integration test Vitest + Supertest (wajib `TEST_DATABASE_URL` ke database test khusus; ter-skip otomatis kalau kosong) |

Dari root workspace, semua package bisa di-build sekaligus dengan `pnpm -r build`, dan satu package dipilih dengan filter, misalnya `pnpm --filter backend build` atau `pnpm --filter web-kasir test`.

Test suite memakai Vitest di kedua sisi: unit test di frontend, dan integration test di backend yang menjalankan alur checkout (pengurangan stok, stok kurang `409`, bayar kurang `400`) serta hapus produk terpakai transaksi (`409`) terhadap database test khusus dari `TEST_DATABASE_URL`. Verifikasi pengembangan lainnya: `pnpm lint` + `pnpm build` di frontend, `pnpm build` di backend, smoke test endpoint lewat curl, dan uji alur UI lewat browser (Playwright).

## API

Base URL lokal: `http://localhost:3000`. Dari browser frontend tidak perlu URL absolut — semua request dibuat lewat helper `apiUrl()` yang membaca `VITE_API_URL` (default `/api`, di-proxy Vite saat dev; lihat Keputusan Penting).

| Method & Path | Kegunaan |
|---|---|
| `GET /` | Health check, membalas `{ "message": "POS Kasir API jalan" }` |
| `GET /api/products` | Semua produk dari tabel `products`, urut `id` |
| `POST /api/products` | Tambah produk baru; membalas `201` dengan produk tersimpan |
| `PUT /api/products/:id` | Ganti seluruh produk (full update); membalas `200` dengan produk terbaru |
| `DELETE /api/products/:id` | Hapus produk; membalas `200`, `404` bila tidak ada, `409` bila sudah dipakai transaksi |
| `POST /api/uploads` | Upload satu file gambar (multipart, field `image`) ke Supabase Storage; membalas `201` dengan `{ "url": "..." }` |
| `GET /api/transactions` | Semua transaksi (terbaru di akhir) lengkap dengan `items` bersarang |
| `POST /api/transactions` | Buat transaksi baru; membalas `201` dengan transaksi tersimpan |

### Membuat / mengubah produk

Body JSON untuk `POST` dan `PUT` sama bentuknya (`CreateProductRequest`):

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Es Kopi Susu","price":18000,"stock":20,"image":null}'
```

Validasi server: `name` harus string tidak kosong, `price` dan `stock` harus bilangan bulat ≥ 0, `image` berupa string URL atau `null`. Kode error: `400` (validasi gagal), `404` (produk tidak ditemukan, khusus PUT/DELETE), `409` (produk sudah dipakai dalam transaksi, khusus DELETE), `500` (gagal di server/database).

### Upload gambar produk

`POST /api/uploads` menerima **satu file** lewat multipart dengan field bernama `image`. Format yang diizinkan: **JPG, PNG, WebP**, ukuran maksimal **2 MB**. File tidak disimpan ke disk lokal — diteruskan dari memory (`multer` memory storage) ke bucket `product-images` di Supabase Storage, lalu URL publiknya dikembalikan untuk disimpan ke field `image` produk.

```bash
curl -X POST http://localhost:3000/api/uploads \
  -F "image=@./gambar.png;type=image/png"
```

Respons sukses (`201`):

```json
{
  "url": "https://[PROJECT-REF].supabase.co/storage/v1/object/public/product-images/products/1700000000000-123456789.png"
}
```

Kode error: `400` (file tidak dikirim, format salah, atau ukuran > 2 MB), `500` (gagal upload ke Supabase).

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

- **Katalog produk dari API** — dimuat dengan `fetch` saat halaman dibuka, lengkap dengan status loading dan pesan error bila backend tidak dapat dijangkau. Kartu produk menampilkan gambarnya bila produk punya `image`, atau placeholder abu-abu bila tidak.
- **CRUD produk dari UI** — form Tambah Produk membuat produk baru; tombol Edit membuka form yang sama dalam mode edit (terisi data lama, ada tombol Batal); tombol Hapus meminta konfirmasi dulu, lalu menghapus produk, mengeluarkannya dari keranjang/form edit bila sedang terbuka, dan menampilkan pesan server bila gagal (misalnya `409` karena sudah dipakai transaksi).
- **Upload gambar produk** — selain menempel URL gambar secara manual, form menerima file gambar (JPG/PNG/WebP, maks 2 MB) dengan pratinjau langsung. File di-upload saat form disubmit ke `POST /api/uploads`, dan URL publik hasil upload yang disimpan sebagai `image` produk. File yang dipilih diprioritaskan daripada field URL manual.
- **Keranjang** — tambah produk, ubah jumlah, hapus item, dengan subtotal, pajak 10%, dan total sebagai pratinjau di layar. Quantity tidak bisa melewati stok produk, dan produk yang stoknya habis tidak bisa ditambahkan (tombolnya disabled, berlabel “Stok Habis”).
- **Pembayaran terhubung server** — tombol cepat Uang pas / 20rb / 50rb / 100rb / 200rb, tombol ter-disable selama proses (`Memproses...`), dan pesan error dari server ditampilkan di bawah panel bila gagal. Keranjang hanya dikosongkan setelah transaksi berhasil tersimpan.
- **Stok selalu segar** — setelah pembayaran berhasil (dan sesudah tambah/edit/hapus produk), katalog dimuat ulang otomatis sehingga perubahan terlihat tanpa reload halaman.
- **Struk** — modal struk berasal dari respons `POST` server (id `TRX-####` dibuat server), dan bisa dibuka lagi dari riwayat.
- **Riwayat transaksi dari database** — filter Hari ini/Semua, pencarian berdasarkan id atau nama produk, total omzet, dan export CSV. Saat riwayat sedang dimuat tampil status “Memuat riwayat...”, dan bila gagal dimuat pesan errornya ditampilkan di bagian riwayat.

## Struktur Folder

```text
web-kasir/                        pnpm workspace (satu lockfile di root)
  pnpm-workspace.yaml
  package.json                    Root workspace (private)
  packages/
    shared/                       @web-kasir/shared — type domain dipakai frontend & backend
      src/
        product.ts                Product, CreateProductRequest
        transaction.ts            Transaction, TransactionItem, input & request transaksi
        index.ts                  Re-export semua type shared
      dist/                       Hasil build (tidak di-commit; jalankan pnpm -r build setelah clone)
  frontend/                     Aplikasi React (Vite)
    .env.example                Template VITE_API_URL (opsional, untuk production)
    src/
      main.tsx                  Entry point aplikasi React
      App.tsx                   Komposisi UI — state keranjang/produk/riwayat dipindah ke hooks
      index.css                 Directive Tailwind CSS v3
      config/
        api.ts                  API_BASE_URL + apiUrl() (base URL API dari env)
      components/
        ProductCard.tsx         Kartu produk (+ tombol Keranjang/Edit/Hapus, gambar)
        AddProductForm.tsx      Form tambah/edit produk + upload gambar dengan preview
        CartItem.tsx            Baris item di keranjang
        PaymentPanel.tsx        Input uang diterima dan tombol proses pembayaran
        ReceiptModal.tsx        Modal/struk transaksi
        TransactionHistory.tsx  Daftar riwayat + filter + pencarian + export CSV (+ test loading/error)
      services/
        productService.ts       Semua fetch produk + upload gambar
        transactionService.ts   Fetch transaksi + parsing StoredTransaction menjadi Transaction (Date)
      hooks/
        useCart.ts              State keranjang + subtotal/pajak/total, dibatasi stok (+ test)
        useProducts.ts          Fetch/CRUD produk, loading & error state
        useTransactions.ts      Ambil/refresh riwayat transaksi, loading & error state
      types/
        cart.ts                 CartLine (shared Product + quantity)
        transaction.ts          StoredTransaction saja (createdAt string, turunan shared Transaction)
      utils/
        format.ts               formatRupiah()
        payment.ts              calculateChange() + canCompletePayment() (+ test)
        exportCsv.ts            Export riwayat transaksi ke CSV
  backend/                      API Express + TypeScript
    .env.example                Template DATABASE_URL, SUPABASE_URL/KEY, PORT, FRONTEND_URL, TEST_DATABASE_URL
    tests/
      api.integration.test.ts   Integration test checkout & hapus produk (database test khusus)
    db/
      schema.sql                DDL tabel products/transactions/transaction_items + sequence trx_seq
      seed.sql                  Isi 6 produk awal ke tabel products
    src/
      index.ts                  Entrypoint tipis: listen di PORT + testConnection()
      app.ts                    Setup Express: CORS, JSON, semua route, errorHandler paling akhir
      config/
        supabase.ts             Client Supabase dari SUPABASE_URL + SUPABASE_SECRET_KEY
      db/
        connection.ts           Pool pg dari DATABASE_URL + testConnection()
      middlewares/
        upload.ts               Multer memory storage, maks 2 MB, JPG/PNG/WebP
        errorHandler.ts         Error handler terakhir (multer & format gambar -> 400)
      routes/
        productRoutes.ts        /api/products
        uploadRoutes.ts         /api/uploads (+ middleware upload)
        transactionRoutes.ts    /api/transactions
      controllers/
        productController.ts    Validasi Zod + status/pesan HTTP produk
        uploadController.ts     Upload gambar produk
        transactionController.ts Validasi Zod + mapping hasil service ke status HTTP
      services/
        productService.ts       CRUD produk ke PostgreSQL
        uploadService.ts        Upload ke Supabase Storage
        transactionService.ts   Checkout atomik: BEGIN, FOR UPDATE, stok, COMMIT/ROLLBACK
      schemas/
        productSchema.ts        Zod schema POST/PUT produk
        transactionSchema.ts    Zod schema POST transaksi
```

## Keputusan Penting

- **Tailwind CSS v3** dipakai lewat PostCSS (`postcss.config.js` + `tailwind.config.js` + directive `@tailwind` di `frontend/src/index.css`), bukan Tailwind v4. Jangan mencampur konfigurasi v3 dan v4.
- **Alias `@`** menunjuk ke `frontend/src/` (diatur di `vite.config.ts` dan `tsconfig.app.json`) untuk import yang lebih pendek, misalnya `@/hooks/useCart`.
- **Base URL API lewat env** — semua fetch frontend melewati `apiUrl()` di `frontend/src/config/api.ts`. Default-nya `/api` sehingga development tetap lewat proxy Vite tanpa perubahan; untuk production, set `VITE_API_URL` ke base URL backend **termasuk** suffix `/api` (mis. `https://domain-backend-kamu/api`, tanpa slash di akhir). Argumen `apiUrl()` ditulis *tanpa* prefix `/api` (mis. `apiUrl('/products')`) — prefix itu tugas base URL, dobel prefix menghasilkan `/api/api/...` yang semuanya `404`.
- **Proxy Vite untuk development**: `server.proxy` di `vite.config.ts` meneruskan `/api` ke `http://localhost:3000` tanpa rewrite, sehingga browser selalu memanggil origin yang sama dan tidak perlu CORS selama development. Proxy ini hanya berlaku untuk dev server. Untuk production, backend sudah mengatur CORS (origin dari env `FRONTEND_URL`, ditambah `http://localhost:5173` saat development), jadi frontend cukup diarahkan lewat `VITE_API_URL` — atau keduanya dilayani dari satu origin lewat reverse proxy.
- **Backend memakai ESM** (`"type": "module"`), jadi import relatif di source backend selalu memakai ekstensi `.js` (mis. `./db/connection.js`) agar hasil compile di `dist/` bisa dijalankan Node.
- **Gambar produk di Supabase Storage, bukan folder lokal.** Bucket publik `product-images` dipilih supaya file gambar persisten di cloud dan backend-nya stateless — aman di hosting PaaS yang filesystem-nya sementara/reset tiap deploy. Backend meng-upload lewat `@supabase/supabase-js` dengan secret key (`SUPABASE_SECRET_KEY`, sistem key terbaru format `sb_secret_...`) yang hanya hidup di server; browser tidak pernah memegang key itu. Database hanya menyimpan URL publiknya di kolom `products.image`, jadi format gambarnya tidak terikat ke satu penyimpanan.
- **Upload divalidasi sebelum disimpan**: `multer` memory storage dengan batas 2 MB dan whitelist MIME JPG/PNG/WebP. File yang lolos diteruskan ke bucket dan tidak pernah menyentuh disk server.
- **`PUT` produk berarti ganti seluruhnya** — body `POST` dan `PUT` memakai tipe yang sama (`CreateProductRequest`); tidak ada endpoint PATCH.
- **DELETE produk yang sudah dipakai transaksi ditolak `409`** — `transaction_items.product_id` adalah foreign key ke `products`, sehingga jenis pelanggaran `23503` dari PostgreSQL diterjemahkan menjadi pesan "Produk sudah digunakan dalam transaksi" alih-alih error `500`.
- **Harga dan stok divalidasi server**: `POST /api/transactions` mengunci baris produk (`SELECT ... FOR UPDATE`) dalam satu transaksi database (`BEGIN`/`COMMIT`/`ROLLBACK` dengan client khusus dari pool), mengurangi stok, lalu menyimpan transaksi dan itemnya sebagai snapshot nama/harga saat itu juga — atomik: semua berhasil, atau semua batal.
- **ID transaksi** berformat `TRX-0001`, `TRX-0002`, … diambil server dari sequence PostgreSQL `trx_seq` (`nextval('trx_seq')`, dibuat di `backend/db/schema.sql`) — atomik, jadi dua checkout yang berjalan bersamaan tidak bisa mendapat ID yang sama. Nilai sequence yang terlewat (misalnya saat transaksi rollback) sengaja dibiarkan kosong.
- **Satu sumber type domain**: `Product`, `Transaction`, `TransactionItem`, dan kawan-kawannya hanya didefinisikan sekali di `packages/shared` (`@web-kasir/shared`) dan diimpor oleh frontend maupun backend — tidak ada lagi interface kembar yang harus dijaga sinkron manual. Khusus frontend, `StoredTransaction` tetap lokal sebagai turunan `Transaction` dengan `createdAt: string`.
- **Tanggal di jaringan**: API mengirim `createdAt` sebagai string ISO (bentuk `StoredTransaction`); frontend mengubahnya kembali menjadi `Date` sebelum dipakai UI.
- **`image` pada produk bertipe `string | null`** karena kolom database-nya nullable; produk tanpa gambar datang sebagai `null`.

## Data Structures

- `Product` — `{ id, name, price, stock, image?: string | null }` (didefinisikan sekali di `packages/shared`, dipakai frontend dan backend)
- `CreateProductRequest` — `{ name, price, stock, image? }` (body `POST`/`PUT /api/products` di backend; payload form frontend berbentuk sama)
- `CartLine` — `Product` + `quantity`
- `TransactionItemInput` — `{ productId, quantity }` (input per item dari client)
- `CreateTransactionRequest` — `{ items: TransactionItemInput[], paid }` (body `POST /api/transactions`)
- `TransactionItem` — `{ productId, name, price, quantity, subtotal }` (snapshot harga saat transaksi)
- `Transaction` — `{ id, createdAt, items, subtotal, tax, total, paid, change }`
- `StoredTransaction` — bentuk `Transaction` versi JSON dari API (`createdAt` berupa string)

## Pengembangan Selanjutnya (belum dikerjakan)

- Deployment production beneran — fondasi env-nya sudah siap (`VITE_API_URL` di frontend, `PORT`/`FRONTEND_URL` + CORS di backend, env Supabase di kedua sisi); yang tersisa memilih platform hosting lalu set env di sana.
- Autentikasi dan multi-pengguna (misalnya peran kasir dan owner), supaya data satu toko tidak terbuka untuk semua orang.
- Cleanup file yatim di Supabase Storage — saat ini menghapus produk atau mengganti gambarnya tidak menghapus objek lama dari bucket, jadi file yatim bisa menumpuk dan perlu dibersihkan berkala / lewat endpoint khusus nanti.
