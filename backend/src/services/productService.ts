import { pool } from "../db/connection.js";
import type { CreateProductRequest, Product } from "../types/product.js";

export async function getAllProducts(): Promise<Product[]> {
  const result = await pool.query<Product>(
    "SELECT id, name, price, stock, image FROM products ORDER BY id",
  );
  return result.rows;
}

export async function createProduct(
  data: CreateProductRequest,
): Promise<Product> {
  const { name, price, stock, image } = data;
  const result = await pool.query<Product>(
    `INSERT INTO products (name, price, stock, image)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, price, stock, image`,
    [name.trim(), price, stock, image ?? null],
  );
  return result.rows[0];
}

export async function updateProduct(
  id: number,
  data: CreateProductRequest,
): Promise<Product | null> {
  const { name, price, stock, image } = data;
  const result = await pool.query<Product>(
    `UPDATE products
           SET name = $1, price = $2, stock = $3, image = $4
           WHERE id = $5
           RETURNING id, name, price, stock, image`,
    [name.trim(), price, stock, image ?? null, id],
  );
  return result.rows[0] ?? null;
}

export async function deleteProduct(id: number): Promise<boolean> {
  const result = await pool.query(
    "DELETE FROM products WHERE id = $1 RETURNING id",
    [id],
  );
  return result.rows.length > 0;
}
