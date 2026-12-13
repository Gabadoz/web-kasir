import { useEffect, useState } from "react";
import type { Product } from "@web-kasir/shared";
import {
  getProducts,
  deleteProduct as deleteProductRequest,
} from "@/services/productService";

interface UseProductsOptions {
  onProductDeleted?: (id: number) => void;
}

export function useProducts({ onProductDeleted }: UseProductsOptions = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const loadProducts = async () => {
    setIsLoadingProducts(true);
    setProductsError(null);
    try {
      setProducts(await getProducts());
    } catch {
      setProductsError("Gagal mengambil produk dari server");
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getProducts()
      .then((data) => {
        if (!ignore) {
          setProducts(data);
          setProductsError(null);
        }
      })
      .catch(() => {
        if (!ignore) {
          setProductsError("Gagal mengambil produk dari server");
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoadingProducts(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const deleteProduct = async (product: Product) => {
    const confirmed = window.confirm(`Hapus produk "${product.name}"?`);
    if (!confirmed) return;

    try {
      await deleteProductRequest(product.id);
      onProductDeleted?.(product.id);
      await loadProducts();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Gagal menghapus produk",
      );
    }
  };

  return {
    products,
    isLoadingProducts,
    productsError,
    loadProducts,
    deleteProduct,
  };
}
