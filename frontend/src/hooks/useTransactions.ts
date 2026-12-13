import { useEffect, useState } from "react";
import type { Transaction } from "@/types/transaction";
import { getTransactions } from "@/services/transactionService";

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      setTransactions(await getTransactions());
      setError(null);
    } catch (err) {
      console.error("Gagal mengambil transaksi:", err);
      setError(
        err instanceof Error ? err.message : "Gagal mengambil transaksi",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getTransactions()
      .then((data) => {
        if (!ignore) {
          setTransactions(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Gagal mengambil transaksi:", err);
          setError(
            err instanceof Error ? err.message : "Gagal mengambil transaksi",
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  return { transactions, isLoading, error, refreshTransactions: loadTransactions };
}
