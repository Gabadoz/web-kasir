import { useEffect, useState } from "react";
import type { Transaction } from "@/types/transaction";
import { getTransactions } from "@/services/transactionService";

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const loadTransactions = async () => {
    try {
      setTransactions(await getTransactions());
    } catch (error) {
      console.error("Gagal mengambil transaksi:", error);
    }
  };

  useEffect(() => {
    let ignore = false;
    getTransactions()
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
