import express, { type Express, type Request, type Response } from 'express';
import { products } from './data/products.js';
import { testConnection } from './db/connection.js';

const app: Express = express();
const PORT = 3000;

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'POS Kasir API jalan' });
});

app.get('/api/products', (req: Request, res: Response) => {
    res.json(products);
});

app.listen(PORT, async () => {
    console.log(`Backend jalan di http://localhost:${PORT}`);
    try {
        await testConnection();
        console.log('Database terhubung');
    } catch (error) {
        console.error('Database gagal terhubung:', error);
    }
});