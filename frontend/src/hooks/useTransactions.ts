import { useEffect, useState } from "react";
import type { StoredTransaction, Transaction } from "@/types/transaction";
import { apiUrl } from "@/config/api";


async function fetchTransactions(): Promise<Transaction[]> {
  const response = await fetch(apiUrl('/transactions'));
  if (!response.ok) throw new Error("Gagal mengambil transaksi");
  const data = (await response.json()) as StoredTransaction[];
  return data.map((transaction) => ({
    ...transaction,
    createdAt: new Date(transaction.createdAt),
  }));
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const loadTransactions = async () => {
    try {
      setTransactions(await fetchTransactions());
    } catch (error) {
      console.error("Gagal mengambil transaksi:", error);
    }
  };

  useEffect(() => {
    let ignore = false;
    fetchTransactions()
      .then((data) => {
        if (!ignore) {
          setTransactions(data);
        }
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Gagal mengambil transaksi:", error);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  return { transactions, refreshTransactions: loadTransactions };
}
