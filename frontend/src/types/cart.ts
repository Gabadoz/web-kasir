import type { Product } from '@web-kasir/shared'

export interface CartLine extends Product {
  quantity: number
}