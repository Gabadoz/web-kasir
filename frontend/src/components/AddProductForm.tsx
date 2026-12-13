import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { Product } from '@/types/product'
import { apiUrl } from '@/config/api'

interface AddProductFormProps {
    onProductAdded: () => void | Promise<void>
    initialProduct?: Product | null
    onCancel?: () => void
}

export function AddProductForm({ onProductAdded, initialProduct, onCancel }: AddProductFormProps) {
    const [name, setName] = useState(initialProduct?.name ?? '')
    const [price, setPrice] = useState(initialProduct ? String(initialProduct.price) : '')
    const [stock, setStock] = useState(initialProduct ? String(initialProduct.stock) : '')
    const [image, setImage] = useState(initialProduct?.image ?? '')
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl)
        }
        const file = event.target.files?.[0] ?? null
        setSelectedFile(file)
        setFilePreviewUrl(file ? URL.createObjectURL(file) : null)
    }

    const previewUrl = filePreviewUrl ?? (image.trim() === '' ? null : image.trim())

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    setError(null)
    try {
        let uploadedImageUrl: string | null = null

        if (selectedFile) {
            const formData = new FormData()
            formData.append('image', selectedFile)

            const uploadResponse = await fetch(apiUrl('/uploads'), {
                method: 'POST',
                body: formData,
            })

            if (!uploadResponse.ok) {
                const uploadErrorData = (await uploadResponse.json()) as { message: string }
                throw new Error(uploadErrorData.message)
            }

            const uploadData = (await uploadResponse.json()) as { url: string }
            uploadedImageUrl = uploadData.url
        }

        const response = await fetch(
            initialProduct ? apiUrl(`/products/${initialProduct.id}`) : apiUrl('/products'),
            {
                method: initialProduct ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    price: Number(price),
                    stock: Number(stock),
                    image: uploadedImageUrl ?? (image.trim() === '' ? null : image.trim()),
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
        setSelectedFile(null)
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl)
        }
        setFilePreviewUrl(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
        await onProductAdded()
    } catch (err) {
        setError(
        err instanceof Error ? err.message : 'Gagal menyimpan produk',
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
        {initialProduct ? 'Edit Produk' : 'Tambah Produk' }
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

        <div className='mt-4'>
            <label htmlFor="product-image-file" className='mb-1 text-sm font-medium text-gray-700'>
                Upload Gambar (Optional)
            </label>
            <input
            ref={fileInputRef}
            id='product-image-file'
            type='file'
            accept='image/jpeg,image/png,image/webp'
            onChange={handleFileChange}
            className={inputClassName}
            />
            {previewUrl && (
                <img
                src={previewUrl}
                alt="Pratinjau gambar produk"
                className='mt-3 h-32 w-full rounded-md object-cover'
                />
            )}
        </div>

        <button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
        >
        {isSubmitting ? 'Menyimpan...' : initialProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
        </button>
        {initialProduct && onCancel && (
            <button
                type='button'
                onClick={onCancel}
                disabled={isSubmitting}
                className='mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500'
            >
                Batal
            </button>
        )}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </form>
    )
}