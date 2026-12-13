export interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    image?: string | null;
}
export interface CreateProductRequest {
    name: string;
    price: number;
    stock: number;
    image?: string | null;
}
