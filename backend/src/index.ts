import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response
} from "express";
import { pool, testConnection } from "./db/connection.js";
import type { CreateProductRequest, Product } from "./types/product.js";
import type {
  CreateTransactionRequest,
  Transaction,
  TransactionItem,
} from "./types/transaction.js";
import multer from "multer";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    "SUPABASE_URL dan SUPABASE_SECRET_KEY wajib diisi di backend/.env",
  );
}

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: { persistSession: false },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

    if (allowedMimeTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(new Error("Format gambar harus JPG, PNG, atau WebP"));
    }
  },
});

const app: Express = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "POS Kasir API jalan" });
});

app.get("/api/products", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT id, name, price, stock, image FROM products ORDER BY id",
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil products:", error);
    res.status(500).json({ message: "Gagal mengambil products" });
  }
});

app.post("/api/products", async (req: Request, res: Response) => {
  const { name, price, stock, image } = req.body as CreateProductRequest;

  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    !Number.isInteger(price) ||
    price < 0 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    (image !== undefined && image !== null && typeof image !== "string")
  ) {
    res.status(400).json({
      message: "name, price, stock, dan image harus valid",
    });
    return;
  }

  try {
    const result = await pool.query<Product>(
      `INSERT INTO products (name, price, stock, image)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, price, stock, image`,
      [name.trim(), price, stock, image ?? null],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal menambahkan product:", error);
    res.status(500).json({ message: "Gagal menambahkan product" });
  }
});

app.put("/api/products/:id", async (req: Request, res: Response) => {
  const productId = Number(req.params.id);
  const { name, price, stock, image } = req.body as CreateProductRequest;

  if (!Number.isInteger(productId) || productId < 1) {
    res.status(400).json({ message: "id produk tidak valid" });
    return;
  }

  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    !Number.isInteger(price) ||
    price < 0 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    (image !== undefined && image !== null && typeof image !== "string")
  ) {
    res.status(400).json({
      message: "name, price, stock, dan image harus valid",
    });
    return;
  }

  try {
    const result = await pool.query<Product>(
      `UPDATE products
         SET name = $1, price = $2, stock = $3, image = $4
         WHERE id = $5
         RETURNING id, name, price, stock, image`,
      [name.trim(), price, stock, image ?? null, productId],
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Produk tidak ditemukan" });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengupdate product:", error);
    res.status(500).json({ message: "Gagal mengupdate product" });
  }
});

app.delete("/api/products/:id", async (req: Request, res: Response) => {
  const productId = Number(req.params.id);

  if (!Number.isInteger(productId) || productId < 1) {
    res.status(400).json({ message: "id produk tidak valid" });
    return;
  }

  try {
    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING id",
      [productId],
    );

    if (result.rows.length === 0) {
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
});

app.post(
  "/api/uploads",
  upload.single("image"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        res
          .status(400)
          .json({ message: "File gambar wajib dikirim dengan field image" });
        return;
      }

      const extension =
        req.file.mimetype === "image/jpeg"
          ? "jpg"
          : req.file.mimetype === "image/png"
            ? "png"
            : "webp";
      const fileName = `${Date.now()}-${Math.floor(Math.random() * 1_000_000_000)}.${extension}`;
      const filePath = `products/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, req.file.buffer, {
          contentType: req.file.mimetype,
        });

      if (uploadError) {
        console.error("Gagal upload gambar:", uploadError);
        res.status(500).json({ message: "Gagal upload gambar" });
        return;
      }

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      res.status(201).json({ url: data.publicUrl });
    } catch (error) {
      console.error("Gagal upload gambar:", error);
      res.status(500).json({ message: "Gagal upload gambar" });
    }
  },
);

app.use((error: Error, _req: Request, res: Response, next: NextFunction) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Ukuran gambar maksimal 2 MB"
        : error.message;
    res.status(400).json({ message });
    return;
  }

  if (error.message === "Format gambar harus JPG, PNG, atau WebP") {
    res.status(400).json({ message: error.message });
    return;
  }

  next(error);
});

app.get("/api/transactions", async (req: Request, res: Response) => {
  try {
    const transactionResult = await pool.query<{
      id: string;
      created_at: Date;
      subtotal: number;
      tax: number;
      total: number;
      paid: number;
      change: number;
    }>(
      `SELECT id, created_at, subtotal, tax, total, paid, change
          FROM transactions
          ORDER BY created_at ASC, id ASC`,
    );

    const transactionIds = transactionResult.rows.map((row) => row.id);
    const itemsByTransactionId = new Map<string, TransactionItem[]>();

    if (transactionIds.length > 0) {
      const itemResult = await pool.query<{
        transaction_id: string;
        product_id: number;
        name: string;
        price: number;
        quantity: number;
        subtotal: number;
      }>(
        `SELECT transaction_id, product_id, name, price, quantity, subtotal
            FROM transaction_items
            WHERE transaction_id = ANY($1)
            ORDER BY id ASC`,
        [transactionIds],
      );

      for (const row of itemResult.rows) {
        const item: TransactionItem = {
          productId: row.product_id,
          name: row.name,
          price: row.price,
          quantity: row.quantity,
          subtotal: row.subtotal,
        };
        const items = itemsByTransactionId.get(row.transaction_id) ?? [];
        items.push(item);
        itemsByTransactionId.set(row.transaction_id, items);
      }
    }

    const transactions: Transaction[] = transactionResult.rows.map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      items: itemsByTransactionId.get(row.id) ?? [],
      subtotal: row.subtotal,
      tax: row.tax,
      total: row.total,
      paid: row.paid,
      change: row.change,
    }));

    res.json(transactions);
  } catch (error) {
    console.error("Gagal mengambil transactions:", error);
    res.status(500).json({ message: "Gagal mengambil transactions" });
  }
});

app.post("/api/transactions", async (req: Request, res: Response) => {
  const { items, paid } = req.body as CreateTransactionRequest;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ message: "items wajib berupa array tidak kosong" });
    return;
  }

  const isItemValid = items.every(
    (item) =>
      Number.isInteger(item.productId) &&
      item.productId > 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0,
  );

  if (!isItemValid || !Number.isInteger(paid) || paid < 0) {
    res.status(400).json({
      message: "productId, quantity, dan paid harus bilangan bulat yang valid",
    });
    return;
  }

  const productIds = items.map((item) => item.productId);
  if (new Set(productIds).size !== productIds.length) {
    res.status(400).json({ message: "productId tidak boleh duplikat" });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productResult = await client.query<Product>(
      "SELECT id, name, price, stock FROM products WHERE id = ANY($1) FOR UPDATE",
      [productIds],
    );

    if (productResult.rows.length !== productIds.length) {
      await client.query("ROLLBACK");
      res.status(404).json({ message: "Produk tidak ditemukan" });
      return;
    }

    const productById = new Map(
      productResult.rows.map((product) => [product.id, product]),
    );

    const transactionItems: TransactionItem[] = items.map((item) => {
      const product = productById.get(item.productId)!;
      return {
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
      };
    });

    const hasInsufficientStock = items.some((item) => {
      const product = productById.get(item.productId)!;
      return product.stock < item.quantity;
    });

    if (hasInsufficientStock) {
      await client.query("ROLLBACK");
      res.status(409).json({ message: "Stok produk tidak mencukupi" });
      return;
    }

    const subtotal = transactionItems.reduce(
      (sum, item) => sum + item.subtotal,
      0,
    );
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;
    const change = paid - total;

    if (change < 0) {
      await client.query("ROLLBACK");
      res.status(400).json({ message: "Pembayaran kurang dari total" });
      return;
    }

    const countResult = await client.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM transactions",
    );
    const transactionId = `TRX-${String(countResult.rows[0].count + 1).padStart(
      4,
      "0",
    )}`;

    for (const item of items) {
      await client.query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2",
        [item.quantity, item.productId],
      );
    }

    const transactionResult = await client.query<{ created_at: Date }>(
      `INSERT INTO transactions (id, subtotal, tax, total, paid, change)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING created_at`,
      [transactionId, subtotal, tax, total, paid, change],
    );

    for (const item of transactionItems) {
      await client.query(
        `INSERT INTO transaction_items
              (transaction_id, product_id, name, price, quantity, subtotal)
            VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          transactionId,
          item.productId,
          item.name,
          item.price,
          item.quantity,
          item.subtotal,
        ],
      );
    }

    await client.query("COMMIT");

    const transaction: Transaction = {
      id: transactionId,
      createdAt: transactionResult.rows[0].created_at,
      items: transactionItems,
      subtotal,
      tax,
      total,
      paid,
      change,
    };
    res.status(201).json(transaction);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Gagal membuat transaksi:", error);
    res.status(500).json({ message: "Gagal membuat transaksi" });
  } finally {
    client.release();
  }
});

app.listen(PORT, async () => {
  console.log(`Backend jalan di http://localhost:${PORT}`);
  try {
    await testConnection();
    console.log("Database terhubung");
  } catch (error) {
    console.error("Database gagal terhubung:", error);
  }
});
