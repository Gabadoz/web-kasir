import { useState } from 'react'
import type { Transaction } from '@web-kasir/shared'
import { formatRupiah } from '@/utils/format'
import { exportTransactionsCsv } from '@/utils/exportCsv'


type HistoryFilter = 'today' | 'all'

interface TransactionHistoryProps {
  transactions: Transaction[]
  isLoading: boolean
  error: string | null
  onViewReceipt: (transaction: Transaction) => void
}

function isToday(date: Date): boolean {
  const now = new Date()
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

export function TransactionHistory({ transactions, isLoading, error, onViewReceipt }: TransactionHistoryProps) {
  const [filter, setFilter] = useState<HistoryFilter>('today')
  const [query, setQuery] = useState('')

  const visible = transactions.filter((t) => {
    if (filter === 'today' && !isToday(t.createdAt)) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      t.id.toLowerCase().includes(q) ||
      t.items.some((i) => i.name.toLowerCase().includes(q))
    )
  })

  const omzet = visible.reduce((sum, t) => sum + t.total, 0)

  const emptyMessage = query.trim()
    ? `Tidak ada transaksi untuk “${query.trim()}”`
    : filter === 'today'
      ? 'Belum ada transaksi hari ini'
      : 'Belum ada transaksi'

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Riwayat Transaksi</h2>
          <p className="text-sm text-gray-500">
            {visible.length} transaksi · Omzet {formatRupiah(omzet)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-gray-200 p-0.5">
            <button
              type="button"
              onClick={() => setFilter('today')}
              className={`rounded px-3 py-1 text-xs font-medium ${
                filter === 'today'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
            >
              Hari ini
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded px-3 py-1 text-xs font-medium ${
                filter === 'all'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
            >
              Semua
            </button>
          </div>

          <button
            type="button"
            onClick={() => exportTransactionsCsv(visible)}
            disabled={visible.length === 0}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4">
        <input
          type="text"
          aria-label="Cari transaksi"
          placeholder="Cari transaksi..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-sm text-gray-500">Memuat riwayat…</p>
      ) : error ? (
        <p className="py-8 text-center text-sm text-red-600">{error}</p>
      ) : visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-400">{emptyMessage}</p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-100">
          {visible.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-semibold text-gray-900">{t.id}</p>
                <p className="text-xs text-gray-500">
                  {t.createdAt.toLocaleString('id-ID')} ·{' '}
                  {t.items.reduce((sum, i) => sum + i.quantity, 0)} item
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold tabular-nums text-gray-900">
                  {formatRupiah(t.total)}
                </span>
                <button
                  type="button"
                  onClick={() => onViewReceipt(t)}
                  className="rounded border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  Struk
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}