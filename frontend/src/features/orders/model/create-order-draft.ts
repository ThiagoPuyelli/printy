import type { OrderFlow, OrderDraft } from './order'
import type { Printer } from '../../catalog/model/printer'

interface CreateOrderOptions {
  flow: OrderFlow
  format: 'A3' | 'A4'
  title: string
  productName: string
  printer?: Printer | null
  price?: number
  copies?: number
  pages?: number
  paper?: string
  color?: string
  sides?: string
  finishing?: string
  files?: File[]
}

export function createOrderDraft(options: CreateOrderOptions): OrderDraft {
  return {
    flow: options.flow,
    phase: 'edit',
    title: options.title,
    format: options.format,
    productName: options.productName,
    printerId: options.printer?.id ?? null,
    unitPrice: options.price ?? options.printer?.price ?? 8000,
    copies: options.copies ?? 1,
    pages: options.pages ?? 1,
    paper: options.paper ?? 'Papel obra',
    color: options.color ?? 'Blanco y negro',
    sides: options.sides ?? 'Doble faz',
    finishing: options.finishing ?? 'Sin terminación',
    delivery: 'delivery',
    uploadedFiles: options.files ?? [],
    couponCode: '',
    couponDiscount: 0,
    paymentMethod: 'Mercado Pago',
  }
}
