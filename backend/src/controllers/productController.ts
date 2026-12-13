import type { Request, Response } from "express";
import * as productService from "../services/productService.js";
import { productSchema } from "../schemas/productSchema.js";

export async function getProducts(req: Request, res: Response) {
  try {
    const products = await productService.getAllProducts();
    res.json(products);
  } catch (error) {
    console.error("Gagal mengambil products:", error);
    res.status(500).json({ message: "Gagal mengambil products" });
  }
}

export async function createProduct(req: Request, res: Response) {
  const parsed = productSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0].message });
    return;
  }

  const { name, price, stock, image } = parsed.data;

  try {
    const product = await productService.createProduct({
      name,
      price,
      stock,
      image,
    });
    res.status(201).json(product);
  } catch (error) {
    console.error("Gagal menambahkan product:", error);
    res.status(500).json({ message: "Gagal menambahkan product" });
  }
}

export async function updateProduct(req: Request, res: Response) {
  const productId = Number(req.params.id);

  if (!Number.isInteger(productId) || productId < 1) {
    res.status(400).json({ message: "id produk tidak valid" });
    return;
  }

  const parsed = productSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0].message });
    return;
  }

  const { name, price, stock, image } = parsed.data;

  try {
    const product = await productService.updateProduct(productId, {
      name,
      price,
      stock,
      image,
    });

    if (!product) {
      res.status(404).json({ message: "Produk tidak ditemukan" });
      return;
    }

    res.json(product);
  } catch (error) {
    console.error("Gagal mengupdate product:", error);
    res.status(500).json({ message: "Gagal mengupdate product" });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  const productId = Number(req.params.id);

  if (!Number.isInteger(productId) || productId < 1) {
    res.status(400).json({ message: "id produk tidak valid" });
    return;
  }

  try {
    const deleted = await productService.deleteProduct(productId);

    if (!deleted) {
      res.status(404).json({ message: "Produk tidak ditemukan" });
      return;
    }

    res.json({ message: "Produk berhasil dihapus" });
  } catch (error) {
    const pgError = error as { code?: string };

    if (pgError.code === "23503") {
      res.status(409).json({
        message: "Produk sudah digunakan dalam transaksi",
      });
      return;
    }

    console.error("Gagal menghapus product:", error);
    res.status(500).json({ message: "Gagal menghapus product" });
  }
}
