import type { Request, Response } from "express";
import * as transactionService from "../services/transactionService.js";
import { createTransactionSchema } from "../schemas/transactionSchema.js";

export async function getTransactions(req: Request, res: Response) {
  try {
    const transactions = await transactionService.getAllTransactions();
    res.json(transactions);
  } catch (error) {
    console.error("Gagal mengambil transactions:", error);
    res.status(500).json({ message: "Gagal mengambil transactions" });
  }
}

export async function createTransaction(req: Request, res: Response) {
  const parsed = createTransactionSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0].message });
    return;
  }

  const { items, paid } = parsed.data;

  const productIds = items.map((item) => item.productId);
  if (new Set(productIds).size !== productIds.length) {
    res.status(400).json({ message: "productId tidak boleh duplikat" });
    return;
  }

  try {
    const result = await transactionService.createTransaction(items, paid);

    if (!result.ok) {
      if (result.reason === "PRODUCT_NOT_FOUND") {
        res.status(404).json({ message: "Produk tidak ditemukan" });
        return;
      }
      if (result.reason === "INSUFFICIENT_STOCK") {
        res.status(409).json({ message: "Stok produk tidak mencukupi" });
        return;
      }
      res.status(400).json({ message: "Pembayaran kurang dari total" });
      return;
    }

    res.status(201).json(result.transaction);
  } catch (error) {
    console.error("Gagal membuat transaksi:", error);
    res.status(500).json({ message: "Gagal membuat transaksi" });
  }
}
