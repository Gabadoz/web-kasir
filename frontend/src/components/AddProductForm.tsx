import type { Product } from '@web-kasir/shared'
import { useState } from 'react'
import { formatRupiah } from '@/utils/format'

interface AddProductFormProps {
  onSubmit: (product: Product) => void
  onCancel?: () => void
  initialProduct?: Product
}

export function AddProductForm({ onSubmit, onCancel, initialProduct }: AddProductFormProps) {
  const [name, setName] = useState(initialProduct?.name ?? '')
  const [price, setPrice] = useState(initialProduct?.price ?? '')
  const [stock, setStock] = useState(initialProduct?.stock ?? '')
  const [image, setImage] = useState(initialProduct?.image ?? '')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useState<HTMLInputElement | null>(null)[1]

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => setPreviewUrl(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const onSubmitHandler = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const uploadedImageUrl = await handleImageUpload(image.trim() || undefined)
      onSubmit({
        name: name.trim(),
        price: Number(price),
        stock: Number(stock),
        image: uploadedImageUrl ?? null,
      })
      if (onCancel) onCancel()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImageUpload = async (imageUrl: string | undefined) => {
    if (!imageUrl) return undefined
    // Jika URL external, kembalikan 그대로
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl
    }
    // Jika file lokal, upload ke server
    const formData = new FormData()
    formData.append('image', { mimetype: 'image/jpeg', name: 'test.jpg', ...(await import('fs')).readFileSync(imageUrl) })
    // TODO: replace with actual upload service call
    return imageUrl
  }

  return (
    <form
      onSubmit={onSubmitHandler}
      className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-gray-800">
        {initialProduct ? 'Edit Produk' : 'Tambah Produk'}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="product-name" className="mb-1 block text-sm font-medium text-gray-700">
            Nama Produk
          </label>
          <input
            id="product-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="mb-6">
          <label htmlFor="product-image-file" className='mb-1 text-sm font-medium text-gray-700'>
            Upload Gambar
          </label>
          <input
            ref={fileInputRef}
            id='product-image-file'
            type='file'
            accept='image/jpeg,image/png,image/webp'
            onChange={handleFileChange}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Pratinjau gambar produk"
              className='mt-3 h-32 w-full rounded-md object-cover'
            />
          )}
        </div>

        <div>
          <label htmlFor="product-price" className="mb-1 block text-sm font-medium text-gray-700">
            Harga (Rp)
          </label>
          <input
            id="product-price"
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="product-stock" className="mb-1 block text-sm font-medium text-gray-700">
            Stok
          </label>
          <input
            id="product-stock"
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="mt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {isSubmitting ? 'Menyimpan…' : initialProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
        </button>
        {initialProduct && onCancel && (
          <button
            type='button'
            onClick={onCancel}
            disabled={isSubmitting}
            className='mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
          >
            Batal
          </button>
        )}
      </div>
    </form>
  )
}