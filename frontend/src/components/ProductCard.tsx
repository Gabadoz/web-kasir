import type { Product } from '@web-kasir/shared'
import { formatRupiah } from '@/utils/format'

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
  onEdit?: (product: Product) => void
  onDelete?: (product: Product) => void
}

export function ProductCard({ product, onAddToCart, onEdit, onDelete }: ProductCardProps) {
  const isOutOfStock = product.stock === 0

  return (
    <div className="flex flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      {product.image ? (
        <img
        src={product.image}
        alt={product.name}
        title={product.name}
        width={640}
        height={192}
        loading="lazy"
        className='mb-3 h-24 w-full rounded-md object-cover'
        />
      ) : (
        <div className='mb-3 h-24 rounded-md bg-gray-100' title={product.name}/>
      )}
      <h3 className="font-semibold text-gray-900">{product.name}</h3>
      <p className="text-sm text-gray-600">{formatRupiah(product.price)}</p>
      <p className="text-xs text-gray-500">Stok: {product.stock}</p>
      <button
        type="button"
        onClick={() => onAddToCart(product)}
        disabled={isOutOfStock}
        className={`mt-3 w-full rounded-md px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${isOutOfStock ? 'cursor-not-allowed bg-gray-300 text-gray-500' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
      >
        {isOutOfStock ? 'Stok Habis' : '+ Keranjang'}
      </button>
      {onEdit && (
        <button
          type='button'
          onClick={() => onEdit?.(product)}
          className='mt-2 w-full rounded-md border border-blue-600 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
        >
          Edit
        </button>
      )}
      {onDelete && (
        <button
          type='button'
          onClick={() => { if (window.confirm(`Hapus produk “${product.name}”?`)) onDelete?.(product) }}
          className='mt-2 w-full rounded-md border border-red-600 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500'
        >
          Hapus
        </button>
      )}
    </div>
  )
}