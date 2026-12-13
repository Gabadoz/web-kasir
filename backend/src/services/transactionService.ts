import { pool } from "../db/connection.js";
import type { Product } from "../types/product.js";
import type {
  Transaction,
  TransactionItem,
  TransactionItemInput,
} from "../types/transaction.js";

export type CreateTransactionResult =
  | { ok: true; transaction: Transaction }
  | {
      ok: false;
      reason: "PRODUCT_NOT_FOUND" | "INSUFFICIENT_STOCK" | "UNDERPAID";
    };

export async function getAllTransactions(): Promise<Transaction[]> {
  const transactionResult = await pool.query<{
    id: string;
    created_at: Date;
    subtotal: number;
    tax: number;
    total: number;
    paid: number;
    change: number;
  }>(
    `SELECT id, created_at, subtotal, tax, total, paid, change
        FROM transactions
        ORDER BY created_at ASC, id ASC`,
  );

  const transactionIds = transactionResult.rows.map((row) => row.id);
  const itemsByTransactionId = new Map<string, TransactionItem[]>();

  if (transactionIds.length > 0) {
    const itemResult = await pool.query<{
      transaction_id: string;
      product_id: number;
      name: string;
      price: number;
      quantity: number;
      subtotal: number;
    }>(
      `SELECT transaction_id, product_id, name, price, quantity, subtotal
          FROM transaction_items
          WHERE transaction_id = ANY($1)
          ORDER BY id ASC`,
      [transactionIds],
    );

    for (const row of itemResult.rows) {
      const item: TransactionItem = {
        productId: row.product_id,
        name: row.name,
        price: row.price,
        quantity: row.quantity,
        subtotal: row.subtotal,
      };
      const items = itemsByTransactionId.get(row.transaction_id) ?? [];
      items.push(item);
      itemsByTransactionId.set(row.transaction_id, items);
    }
  }

  return transactionResult.rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    items: itemsByTransactionId.get(row.id) ?? [],
    subtotal: row.subtotal,
    tax: row.tax,
    total: row.total,
    paid: row.paid,
    change: row.change,
  }));
}

export async function createTransaction(
  items: TransactionItemInput[],
  paid: number,
): Promise<CreateTransactionResult> {
  const productIds = items.map((item) => item.productId);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productResult = await client.query<Product>(
      "SELECT id, name, price, stock FROM products WHERE id = ANY($1) FOR UPDATE",
      [productIds],
    );

    if (productResult.rows.length !== productIds.length) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "PRODUCT_NOT_FOUND" };
    }

    const productById = new Map(
      productResult.rows.map((product) => [product.id, product]),
    );

    const transactionItems: TransactionItem[] = items.map((item) => {
      const product = productById.get(item.productId)!;
      return {
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
      };
    });

    const hasInsufficientStock = items.some((item) => {
      const product = productById.get(item.productId)!;
      return product.stock < item.quantity;
    });

    if (hasInsufficientStock) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "INSUFFICIENT_STOCK" };
    }

    const subtotal = transactionItems.reduce(
      (sum, item) => sum + item.subtotal,
      0,
    );
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;
    const change = paid - total;

    if (change < 0) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "UNDERPAID" };
    }

    const countResult = await client.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM transactions",
    );
    const transactionId = `TRX-${String(countResult.rows[0].count + 1).padStart(
      4,
      "0",
    )}`;

    for (const item of items) {
      await client.query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2",
        [item.quantity, item.productId],
      );
    }

    const transactionResult = await client.query<{ created_at: Date }>(
      `INSERT INTO transactions (id, subtotal, tax, total, paid, change)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING created_at`,
      [transactionId, subtotal, tax, total, paid, change],
    );

    for (const item of transactionItems) {
      await client.query(
        `INSERT INTO transaction_items
              (transaction_id, product_id, name, price, quantity, subtotal)
            VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          transactionId,
          item.productId,
          item.name,
          item.price,
          item.quantity,
          item.subtotal,
        ],
      );
    }

    await client.query("COMMIT");

    const transaction: Transaction = {
      id: transactionId,
      createdAt: transactionResult.rows[0].created_at,
      items: transactionItems,
      subtotal,
      tax,
      total,
      paid,
      change,
    };
    return { ok: true, transaction };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
