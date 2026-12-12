import { useEffect, useState } from "react";
import type { StoredTransaction, Transaction } from "@/types/transaction";

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const loadTransactions = async () => {
    try {
      const response = await fetch("/api/transactions");
      if (!response.ok) throw new Error("Gagal mengambil transaksi");
      const data = (await response.json()) as StoredTransaction[];
      setTransactions(
        data.map((transaction) => ({
          ...transaction,
          createdAt: new Date(transaction.createdAt),
        })),
      );
    } catch (error) {
      console.error("Gagal mengambil transaksi:", error);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  return { transactions, refreshTransactions: loadTransactions };
}
