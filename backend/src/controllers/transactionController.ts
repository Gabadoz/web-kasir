import type { Request, Response } from "express";
import * as transactionService from "../services/transactionService.js";
import type { CreateTransactionRequest } from "../types/transaction.js";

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
  const { items, paid } = req.body as CreateTransactionRequest;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ message: "items wajib berupa array tidak kosong" });
    return;
  }

  const isItemValid = items.every(
    (item) =>
      Number.isInteger(item.productId) &&
      item.productId > 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0,
  );

  if (!isItemValid || !Number.isInteger(paid) || paid < 0) {
    res.status(400).json({
      message: "productId, quantity, dan paid harus bilangan bulat yang valid",
    });
    return;
  }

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
