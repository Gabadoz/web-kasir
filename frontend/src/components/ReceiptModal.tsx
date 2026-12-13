import type { Transaction } from '@web-kasir/shared'
import { formatRupiah } from '@/utils/format'

interface ReceiptModalProps {
  transaction: Transaction
  onClose: () => void
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Struk transaksi"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl"
      >
        <div className="text-center">
          <h2 className="text-base font-bold text-gray-900">Struk Transaksi</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            {transaction.id} · {transaction.createdAt.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="my-4 border-t border-dashed border-gray-300" />

        <ul className="space-y-2">
          {transaction.items.map((item) => (
            <li key={item.productId} className="flex justify-between text-sm">
              <span className="text-gray-700">
                {item.quantity}× {item.name}
              </span>
              <span className="font-mono tabular-nums text-gray-900">
                {formatRupiah(item.subtotal)}
              </span>
            </li>
          ))}
        </ul>

        <div className="my-4 border-t border-dashed border-gray-300" />

        <dl className="space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Subtotal</dt>
            <dd className="font-mono tabular-nums">{formatRupiah(transaction.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Pajak 10%</dt>
            <dd className="font-mono tabular-nums">{formatRupiah(transaction.tax)}</dd>
          </div>
          <div className="flex justify-between text-base font-bold text-gray-900">
            <dt>Total</dt>
            <dd className="font-mono tabular-nums">{formatRupiah(transaction.total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Dibayar</dt>
            <dd className="font-mono tabular-nums">{formatRupiah(transaction.paid)}</dd>
          </div>
        </dl>

        <div className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-center">
          <p className="text-xs text-emerald-700">Kembalian</p>
          <p className="font-mono text-xl font-bold tabular-nums text-emerald-800">
            {formatRupiah(transaction.change)}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-md bg-gray-900 py-2.5 text-sm font-semibold text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Transaksi Baru
        </button>
      </div>
    </div>
  )
}