import type { Product } from '@/types/product'

export interface CartLine extends Product {
  quantity: number
}