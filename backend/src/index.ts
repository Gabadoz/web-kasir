import express, {
  type Express,
  type Request,
  type Response
} from "express";
import { testConnection } from "./db/connection.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { productRoutes } from "./routes/productRoutes.js";
import { uploadRoutes } from "./routes/uploadRoutes.js";
import { transactionRoutes } from "./routes/transactionRoutes.js";


const app: Express = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "POS Kasir API jalan" });
});

app.use("/api/products", productRoutes);

app.use("/api/uploads", uploadRoutes);

app.use(errorHandler);

app.use("/api/transactions", transactionRoutes);

app.listen(PORT, async () => {
  console.log(`Backend jalan di http://localhost:${PORT}`);
  try {
    await testConnection();
    console.log("Database terhubung");
  } catch (error) {
    console.error("Database gagal terhubung:", error);
  }
});
