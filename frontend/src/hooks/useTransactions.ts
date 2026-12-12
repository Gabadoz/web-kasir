import { useEffect, useState } from 'react'
import type { StoredTransaction, Transaction } from '@/types/transaction'

const STORAGE_KEY = 'pos-kasir-transaksi'

function readStoredTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.map((item) => {
      const typed = item as StoredTransaction
      return { ...typed, createdAt: new Date(typed.createdAt) }
    })
  } catch {
    return []
  }
}

function writeStoredTransactions(transactions: Transaction[]): void {
  try {
    const stored: StoredTransaction[] = transactions.map((t) => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
  } catch {
    // localStorage penuh / diblokir browser - abaikan, data tetap ada di memori
  }
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(readStoredTransactions)

  useEffect(() => {
    writeStoredTransactions(transactions)
  }, [transactions])

  const addTransaction = (transaction: Transaction) => {
    setTransactions((prev) => [...prev, transaction])
  }

  return { transactions, addTransaction }
}
