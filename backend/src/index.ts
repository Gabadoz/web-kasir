import { app } from "./app.js";
import { testConnection } from "./db/connection.js";

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, async () => {
  console.log(`Backend jalan di http://localhost:${PORT}`);
  try {
    await testConnection();
    console.log("Database terhubung");
  } catch (error) {
    console.error("Database gagal terhubung:", error);
  }
});
