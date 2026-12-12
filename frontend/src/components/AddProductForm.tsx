import { useState, type FormEvent } from 'react'

interface AddProductFormProps {
    onProductAdded: () => void | Promise<void>
}

export function AddProductForm({ onProductAdded }: AddProductFormProps) {
    const [name, setName] = useState('')
    const [price, setPrice] = useState('')
    const [stock, setStock] = useState('')
    const [image, setImage] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    setError(null)
    try {
        const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: name.trim(),
            price: Number(price),
            stock: Number(stock),
            image: image.trim() === '' ? null : image.trim(),
        }),
        })

        if (!response.ok) {
        const errorData = (await response.json()) as { message: string }
        throw new Error(errorData.message)
        }

        setName('')
        setPrice('')
        setStock('')
        setImage('')
        await onProductAdded()
    } catch (err) {
        setError(
        err instanceof Error ? err.message : 'Gagal menambahkan produk',
        )
    } finally {
        setIsSubmitting(false)
    }
    }

    const inputClassName ='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'

    return (
    <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
    >
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
        Tambah Produk
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
            <label htmlFor="product-name" className="mb-1 block text-sm font-medium
text-gray-700">
            Nama Produk
            </label>
            <input
            id="product-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className={inputClassName}
            />
        </div>

        <div>
            <label htmlFor="product-image" className="mb-1 block text-sm font-medium
text-gray-700">
            URL Gambar (opsional)
            </label>
            <input
            id="product-image"
            type="url"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            placeholder="https://..."
            className={inputClassName}
            />
        </div>

        <div>
            <label htmlFor="product-price" className="mb-1 block text-sm font-medium
text-gray-700">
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
            className={inputClassName}
            />
        </div>

        <div>
            <label htmlFor="product-stock" className="mb-1 block text-sm font-medium
text-gray-700">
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
            className={inputClassName}
            />
        </div>
        </div>

        <button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold
text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-200
disabled:text-gray-500"
        >
        {isSubmitting ? 'Menyimpan...' : 'Tambah Produk'}
        </button>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </form>
    )
}