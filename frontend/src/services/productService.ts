import { apiUrl } from "@/config/api";
import type { Product } from "@web-kasir/shared";

export type ProductInput = Omit<Product, "id">;

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(apiUrl("/products"));
  if (!response.ok) throw new Error("Gagal mengambil produk");
  return (await response.json()) as Product[];
}

export async function createProduct(data: ProductInput): Promise<Product> {
  const response = await fetch(apiUrl("/products"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = (await response.json()) as { message: string };
    throw new Error(errorData.message);
  }

  return (await response.json()) as Product;
}

export async function updateProduct(
  id: number,
  data: ProductInput,
): Promise<Product> {
  const response = await fetch(apiUrl(`/products/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = (await response.json()) as { message: string };
    throw new Error(errorData.message);
  }

  return (await response.json()) as Product;
}

export async function deleteProduct(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/products/${id}`), {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = (await response.json()) as { message: string };
    throw new Error(errorData.message);
  }
}

export async function uploadProductImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(apiUrl("/uploads"), {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = (await response.json()) as { message: string };
    throw new Error(errorData.message);
  }

  const data = (await response.json()) as { url: string };
  return data.url;
}
