import type { CartLine } from '@/types/cart'
import { formatRupiah } from '@/utils/format'

interface CartItemProps {
  item: CartLine
  onUpdate: (id: number, quantity: number) => void
  onRemove: (id: number) => void
}

export function CartItem({ item, onUpdate, onRemove }: CartItemProps) {
  const subtotal = item.price * item.quantity

  return (
    <div className="flex items-center justify-between border-b border-gray-100 py-3 last:border-b-0">
      <div className="min-w-0 flex-1 pr-3">
        <h4 className="truncate text-sm font-medium text-gray-900">{item.name}</h4>
        <p className="text-xs text-gray-500">{formatRupiah(item.price)}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-md border border-gray-200">
          <button
            type="button"
            onClick={() => onUpdate(item.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
            aria-label={`Kurangi ${item.name}`}
            className="h-8 w-8 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
          >
            −
          </button>
          <span className="w-6 text-center text-sm font-medium tabular-nums">{item.quantity}</span>
          <button
            type="button"
            onClick={() => onUpdate(item.id, item.quantity + 1)}
            aria-label={`Tambah ${item.name}`}
            className="h-8 w-8 text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
          >
            +
          </button>
        </div>

        <span className="w-24 text-right text-sm font-medium tabular-nums">
          {formatRupiah(subtotal)}
        </span>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Hapus ${item.name}`}
          className="rounded px-1 text-xs text-gray-400 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          Hapus
        </button>
      </div>
    </div>
  )
}