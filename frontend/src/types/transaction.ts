import type { Transaction } from "@web-kasir/shared";

export type StoredTransaction = Omit<Transaction, "createdAt"> & {
  createdAt: string;
};
