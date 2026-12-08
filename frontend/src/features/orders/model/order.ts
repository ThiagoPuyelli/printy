export type OrderFlow = 'promo' | 'format' | 'repeat' | 'assistant'
export type OrderPhase = 'edit' | 'choose-printer'

export interface OrderDraft {
  flow: OrderFlow
  phase: OrderPhase
  title: string
  format: 'A3' | 'A4'
  productName: string
  printerId: string | null
  unitPrice: number
  copies: number
  pages: number
  paper: string
  color: string
  sides: string
  finishing: string
  delivery: 'delivery' | 'pickup'
  uploadedFiles: File[]
  couponCode: string
  couponDiscount: number
  paymentMethod: string
}

export interface PlacedOrder {
  id: string
  title: string
  printerId: string
  total: number
  etaMinutes: number
  createdAt: string
  repeatSettings: Pick<OrderDraft, 'flow' | 'format' | 'productName' | 'printerId' | 'unitPrice' | 'copies' | 'pages' | 'paper' | 'color' | 'sides' | 'finishing' | 'delivery'>
}
