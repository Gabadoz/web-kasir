import { Pool } from "pg";

process.loadEnvFile();

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

export async function testConnection(): Promise<boolean> {
    await pool.query("SELECT 1");
    return true;
}
