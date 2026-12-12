import { useState } from 'react'
import { ProductCard } from '@/components/ProductCard'
import { CartItem } from '@/components/CartItem'
import { PaymentPanel } from '@/components/PaymentPanel'
import { ReceiptModal } from '@/components/ReceiptModal'
import { useTransactions } from '@/hooks/useTransactions'
import { TransactionHistory } from '@/components/TransactionHistory'
import { products } from '@/data/products'
import type { Product } from '@/types/product'
import type { CartLine } from '@/types/cart'
import type { Transaction } from '@/types/transaction'
import { formatRupiah } from '@/utils/format'

function App() {
  const [cart, setCart] = useState<CartLine[]>([])
  const { transactions, addTransaction } = useTransactions()
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null)

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) return
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    )
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = Math.round(subtotal * 0.1)
  const total = subtotal + tax

  const processPayment = (paid: number, change: number) => {
    const transaction: Transaction = {
      id: `TRX-${String(transactions.length + 1).padStart(4, '0')}`,
      createdAt: new Date(),
      items: cart.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
      })),
      subtotal,
      tax,
      total,
      paid,
      change,
    }

    addTransaction(transaction)
    setLastTransaction(transaction)
    setCart([])
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6 lg:flex-row">
        <section className="flex-1">
          <header className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">POS Kasir</h1>
            <p className="text-sm text-gray-500">
              Pilih produk untuk ditambahkan ke keranjang
            </p>
          </header>

          <h2 className="mb-4 text-lg font-semibold text-gray-800">Katalog Produk</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        </section>

        <aside className="w-full lg:w-96">
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Keranjang ({cart.length})
            </h2>

            <div className="max-h-[320px] overflow-y-auto">
              {cart.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-400">
                  Keranjang masih kosong
                </p>
              ) : (
                cart.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onUpdate={updateQuantity}
                    onRemove={removeFromCart}
                  />
                ))
              )}
            </div>

            <div className="mt-2 space-y-1 border-t border-gray-200 pt-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Pajak 10%</span>
                <span className="font-mono tabular-nums">{formatRupiah(tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-900">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatRupiah(total)}</span>
              </div>
            </div>

            <PaymentPanel total={total} onProcess={processPayment} />
          </div>
        </aside>
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-6">
        <TransactionHistory
          transactions={transactions}
          onViewReceipt={setLastTransaction}
        />
      </div>

      {lastTransaction && (
        <ReceiptModal
          transaction={lastTransaction}
          onClose={() => setLastTransaction(null)}
        />
      )}
    </main>
  )
}

export default App