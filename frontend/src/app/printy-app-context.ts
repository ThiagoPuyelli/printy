import { createContext } from 'react'
import type { AppRoute, MainTab } from './routes'
import type { OrderDraft, PlacedOrder } from '../features/orders/model/order'

export interface PrintyAppContextValue {
  route: AppRoute
  activeTab: MainTab
  order: OrderDraft | null
  lastOrder: PlacedOrder | null
  placedOrders: PlacedOrder[]
  selectedPrinterId: string
  navigate: (route: AppRoute) => void
  goBack: () => void
  goToTab: (tab: MainTab) => void
  beginOrder: (order: OrderDraft, fromTab?: MainTab) => void
  updateOrder: (changes: Partial<OrderDraft>) => void
  addFiles: (files: FileList | File[]) => void
  removeFile: (index: number) => void
  applyCoupon: (code: string) => void
  placeOrder: () => void
  selectPrinter: (printerId: string) => void
}

export const PrintyAppContext = createContext<PrintyAppContextValue | null>(null)
