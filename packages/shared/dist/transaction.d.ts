export interface TransactionItemInput {
    productId: number;
    quantity: number;
}
export interface CreateTransactionRequest {
    items: TransactionItemInput[];
    paid: number;
}
export interface TransactionItem {
    productId: number;
    name: string;
    price: number;
    quantity: number;
    subtotal: number;
}
export interface Transaction {
    id: string;
    createdAt: Date;
    items: TransactionItem[];
    subtotal: number;
    tax: number;
    total: number;
    paid: number;
    change: number;
}
