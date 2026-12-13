import { apiUrl } from "@/config/api";
import type { Transaction } from "@web-kasir/shared";
import type { StoredTransaction } from "@/types/transaction";

export interface CreateTransactionItemInput {
  productId: number;
  quantity: number;
}

export async function getTransactions(): Promise<Transaction[]> {
  const response = await fetch(apiUrl("/transactions"));
  if (!response.ok) throw new Error("Gagal mengambil transaksi");
  const data = (await response.json()) as StoredTransaction[];
  return data.map((transaction) => ({
    ...transaction,
    createdAt: new Date(transaction.createdAt),
  }));
}

export async function createTransaction(
  items: CreateTransactionItemInput[],
  paid: number,
): Promise<Transaction> {
  const response = await fetch(apiUrl("/transactions"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items, paid }),
  });

  if (!response.ok) {
    const errorData = (await response.json()) as { message: string };
    throw new Error(errorData.message);
  }

  const data = (await response.json()) as StoredTransaction;
  return {
    ...data,
    createdAt: new Date(data.createdAt),
  };
}
