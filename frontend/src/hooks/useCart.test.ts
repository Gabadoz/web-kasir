import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Product } from "@web-kasir/shared";
import { useCart } from "./useCart";

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: "Kopi",
    price: 15_000,
    stock: 10,
    image: null,
    ...overrides,
  };
}

describe("useCart", () => {
  it("menghitung subtotal, pajak, dan total dari barang di keranjang", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addToCart(makeProduct());
      result.current.addToCart(
        makeProduct({ id: 2, name: "Teh", price: 5_000 }),
      );
    });

    expect(result.current.cart).toHaveLength(2);
    expect(result.current.subtotal).toBe(20_000);
    expect(result.current.tax).toBe(2_000);
    expect(result.current.total).toBe(22_000);
  });

  it("membulatkan pajak 10% ke bilangan rupiah terdekat", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addToCart(makeProduct({ price: 3_333 }));
      result.current.updateQuantity(1, 3);
    });

    expect(result.current.subtotal).toBe(9_999);
    expect(result.current.tax).toBe(1_000);
    expect(result.current.total).toBe(10_999);
  });

  it("tidak menambahkan produk yang stoknya habis", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addToCart(makeProduct({ stock: 0 }));
    });

    expect(result.current.cart).toHaveLength(0);
    expect(result.current.total).toBe(0);
  });

  it("membatasi quantity hasil addToCart sampai stok produk", () => {
    const { result } = renderHook(() => useCart());
    const product = makeProduct({ stock: 2 });

    act(() => {
      result.current.addToCart(product);
      result.current.addToCart(product);
      result.current.addToCart(product);
    });

    expect(result.current.cart).toHaveLength(1);
    expect(result.current.cart[0].quantity).toBe(2);
  });

  it("membatasi updateQuantity sampai stok produk", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addToCart(makeProduct({ stock: 3 }));
      result.current.updateQuantity(1, 99);
    });

    expect(result.current.cart[0].quantity).toBe(3);
  });

  it("mengabaikan updateQuantity di bawah 1", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addToCart(makeProduct());
      result.current.updateQuantity(1, 0);
    });

    expect(result.current.cart[0].quantity).toBe(1);
  });
});
