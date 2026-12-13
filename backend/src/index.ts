import express, {
  type Express,
  type Request,
  type Response
} from "express";
import cors from "cors";
import { testConnection } from "./db/connection.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { productRoutes } from "./routes/productRoutes.js";
import { uploadRoutes } from "./routes/uploadRoutes.js";
import { transactionRoutes } from "./routes/transactionRoutes.js";


const app: Express = express();
const PORT = Number(process.env.PORT) || 3000;

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
].filter((origin): origin is string => Boolean(origin));

app.use(cors({ origin: allowedOrigins }));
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
