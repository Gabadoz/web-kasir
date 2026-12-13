import { useState } from 'react'
import { ProductCard } from '@/components/ProductCard'
import { CartItem } from '@/components/CartItem'
import { PaymentPanel } from '@/components/PaymentPanel'
import { ReceiptModal } from '@/components/ReceiptModal'
import { useTransactions } from '@/hooks/useTransactions'
import { useCart } from '@/hooks/useCart'
import { useProducts } from '@/hooks/useProducts'
import { TransactionHistory } from '@/components/TransactionHistory'
import { AddProductForm } from './components/AddProductForm'
import type { Product } from '@web-kasir/shared'
import type { Transaction } from '@web-kasir/shared'
import { formatRupiah } from '@/utils/format'
import { createTransaction } from '@/services/transactionService'

function App() {
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, subtotal, tax, total } = useCart()
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isProductFormOpen, setIsProductFormOpen] = useState(() => window.innerWidth >= 1024)
  const { products, isLoadingProducts, productsError, loadProducts, deleteProduct } = useProducts({
    onProductDeleted: (id) => {
      if (editingProduct?.id === id) {
        setEditingProduct(null)
      }
      removeFromCart(id)
    },
  })
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const { transactions, isLoading: isLoadingTransactions, error: transactionsError, refreshTransactions } = useTransactions()
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null)

  const processPayment = async (paid: number) => {
    if (isProcessingPayment) return
    setIsProcessingPayment(true)
    setPaymentError(null)
    try {
      const transaction = await createTransaction(
        cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        paid,
      )
      setLastTransaction(transaction)
      clearCart()
      await loadProducts()
      await refreshTransactions()
    } catch (error) {
      setPaymentError(
        error instanceof Error ? error.message : 'Gagal membuat transaksi',
      )
    } finally {
      setIsProcessingPayment(false)
    }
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

          <div id="product-form" className="mb-6 scroll-mt-6">
            <button
              type="button"
              aria-expanded={isProductFormOpen || editingProduct !== null}
              onClick={() =>
                editingProduct
                  ? setEditingProduct(null)
                  : setIsProductFormOpen((open) => !open)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-left text-sm font-semibold text-gray-800 shadow-sm hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {editingProduct
                ? 'Edit Produk (ketuk untuk batal)'
                : isProductFormOpen
                  ? 'Tambah Produk Baru (ketuk untuk menyembunyikan form)'
                  : '+ Tambah Produk Baru'}
            </button>

            {(editingProduct || isProductFormOpen) && (
              <div className="mt-3">
                {editingProduct ? (
                  <AddProductForm
                    key={editingProduct.id}
                    initialProduct={editingProduct}
                    onProductAdded={async () => {
                      setEditingProduct(null)
                      await loadProducts()
                    }}
                    onCancel={() => setEditingProduct(null)}
                  />
                ) : (
                  <AddProductForm
                    onProductAdded={async () => {
                      await loadProducts()
                      if (window.innerWidth < 1024) setIsProductFormOpen(false)
                    }}
                  />
                )}
              </div>
            )}
          </div>

          {isLoadingProducts ? (
            <p className="text-sm text-gray-500">Memuat produk…</p>
          ) : productsError ? (
            <p className="text-sm text-red-600">{productsError}</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} onEdit={(product) => { setEditingProduct(product); document.getElementById('product-form')?.scrollIntoView() }} onDelete={deleteProduct}/>
              ))}
            </div>
          )}
        </section>

        <aside className="w-full lg:w-96">
          <div id='keranjang' className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-6 scroll-mt-6">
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

            <PaymentPanel total={total} onProcess={processPayment}
            isProcessing={isProcessingPayment}
            />
            {paymentError && (
              <p className='mt-3 text-sm text-red-600'>{paymentError}</p>
            )}
          </div>
        </aside>
      </div>

      <div className={`mx-auto max-w-6xl px-6 lg:pb-6 ${cart.length > 0 ? "pb-28" : "pb-6"}`}>
        <TransactionHistory
          transactions={transactions}
          isLoading={isLoadingTransactions}
          error={transactionsError}
          onViewReceipt={setLastTransaction}
        />
      </div>

      {cart.length > 0 && (
        <div className='fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white px-4 py-3 shadow-lg lg:hidden'>
          <div className='mx-auto flex max-w-6xl items-center justify-between gap-3'>
            <div>
              <p className='text-xs text-gray-500'>Keranjang  ({cart.length})</p>
              <p className='font-mono text-base font-bold tabular-nums text-gray-900'>{formatRupiah(total)} </p>
            </div>
            <a href="#keranjang" className='rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'>
              Lihat Keranjang
            </a>
          </div>
        </div>
      )}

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