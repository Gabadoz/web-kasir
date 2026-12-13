import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Express } from "express";
import type { Pool } from "pg";
import type { Product, Transaction } from "@web-kasir/shared";

// Integration tests wajib memakai database khusus test lewat TEST_DATABASE_URL
// (project Supabase test terpisah atau Postgres lokal dengan backend/db/schema.sql
// yang sudah diterapkan). Kalau variabelnya kosong, seluruh suite di-skip supaya
// test tidak pernah menyentuh DATABASE_URL utama — kalaupun proses test terputus
// di tengah, data uji yang tertinggal hanya ada di database test.
// Setiap test juga membuat produk/transaksi sendiri lalu membersihkannya di afterEach.
try {
  process.loadEnvFile();
} catch {
  // backend/.env boleh tidak ada kalau env diberikan lewat shell/CI.
}

const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL?.trim() || undefined;

describe.skipIf(!TEST_DATABASE_URL)("backend integration tests", () => {
  let app: Express;
  let pool: Pool;

  const createdProductIds: number[] = [];
  const createdTransactionIds: string[] = [];

  async function createTestProduct(
    overrides: { price?: number; stock?: number } = {},
  ): Promise<Product> {
    const response = await request(app)
      .post("/api/products")
      .send({
        name: `Test Product ${Date.now()}-${Math.random().toString(36).slice(2)}`,
        price: overrides.price ?? 10_000,
        stock: overrides.stock ?? 10,
        image: null,
      });

    expect(response.status).toBe(201);
    const product = response.body as Product;
    createdProductIds.push(product.id);
    return product;
  }

  async function getProductStock(id: number): Promise<number> {
    const result = await pool.query<{ stock: number }>(
      "SELECT stock FROM products WHERE id = $1",
      [id],
    );
    return result.rows[0].stock;
  }

  beforeAll(async () => {
    // Source backend membaca DATABASE_URL (lihat src/db/connection.ts), jadi
    // arahkan ke database test sebelum app/pool di-import.
    process.env.DATABASE_URL = TEST_DATABASE_URL;
    const appModule = await import("../src/app.js");
    const connectionModule = await import("../src/db/connection.js");
    app = appModule.app;
    pool = connectionModule.pool;
  });

  afterEach(async () => {
    for (const id of createdTransactionIds.splice(0)) {
      await pool.query("DELETE FROM transactions WHERE id = $1", [id]);
    }
    for (const id of createdProductIds.splice(0)) {
      await pool.query("DELETE FROM products WHERE id = $1", [id]);
    }
  });

  afterAll(async () => {
    await pool.end();
  });

  describe("POST /api/transactions", () => {
    it("mengurangi stok dan menghitung subtotal, pajak, dan total", async () => {
      const product = await createTestProduct({ price: 10_000, stock: 10 });

      const response = await request(app)
        .post("/api/transactions")
        .send({
          items: [{ productId: product.id, quantity: 2 }],
          paid: 22_000,
        });

      expect(response.status).toBe(201);
      const transaction = response.body as Transaction;
      createdTransactionIds.push(transaction.id);

      expect(transaction.id).toMatch(/^TRX-\d+$/);
      expect(transaction.subtotal).toBe(20_000);
      expect(transaction.tax).toBe(2_000);
      expect(transaction.total).toBe(22_000);
      expect(transaction.paid).toBe(22_000);
      expect(transaction.change).toBe(0);
      expect(transaction.items).toHaveLength(1);
      expect(transaction.items[0].productId).toBe(product.id);
      expect(transaction.items[0].quantity).toBe(2);

      expect(await getProductStock(product.id)).toBe(8);
    });

    it("menolak checkout saat stok tidak mencukupi dengan 409", async () => {
      const product = await createTestProduct({ price: 10_000, stock: 1 });

      const response = await request(app)
        .post("/api/transactions")
        .send({
          items: [{ productId: product.id, quantity: 2 }],
          paid: 999_999,
        });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        message: "Stok produk tidak mencukupi",
      });
      expect(await getProductStock(product.id)).toBe(1);
    });

    it("menolak checkout saat pembayaran kurang dengan 400", async () => {
      const product = await createTestProduct({ price: 10_000, stock: 10 });

      const response = await request(app)
        .post("/api/transactions")
        .send({
          items: [{ productId: product.id, quantity: 1 }],
          paid: 1_000,
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: "Pembayaran kurang dari total",
      });
      expect(await getProductStock(product.id)).toBe(10);
    });
  });

  describe("DELETE /api/products/:id", () => {
    it("menolak hapus produk yang sudah dipakai transaksi dengan 409", async () => {
      const product = await createTestProduct({ price: 10_000, stock: 10 });

      const transactionResponse = await request(app)
        .post("/api/transactions")
        .send({
          items: [{ productId: product.id, quantity: 1 }],
          paid: 11_000,
        });

      expect(transactionResponse.status).toBe(201);
      createdTransactionIds.push(
        (transactionResponse.body as Transaction).id,
      );

      const response = await request(app).delete(
        `/api/products/${product.id}`,
      );

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        message: "Produk sudah digunakan dalam transaksi",
      });
    });
  });
});
