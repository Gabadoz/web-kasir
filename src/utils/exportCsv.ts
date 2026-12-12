import type { Transaction } from '../types/transaction'

function escapeCsv(value: string | number): string {
  const text = String(value)
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function exportTransactionsCsv(transactions: Transaction[]): void {
  const header = ['ID', 'Tanggal', 'Item', 'Subtotal', 'Pajak', 'Total', 'Dibayar', 'Kembalian']

  const rows = transactions.map((t) => [
    t.id,
    t.createdAt.toLocaleString('id-ID'),
    t.items.map((i) => `${i.quantity}x ${i.name}`).join(' | '),
    t.subtotal,
    t.tax,
    t.total,
    t.paid,
    t.change,
  ])

  const csv = [header, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n')

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `transaksi-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}