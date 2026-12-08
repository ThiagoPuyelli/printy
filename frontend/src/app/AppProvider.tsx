import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AppRoute, MainTab } from './routes'
import { PrintyAppContext } from './printy-app-context'
import { printerRepository } from '../features/catalog/data/printer.repository'
import { calculateOrderTotals } from '../features/orders/model/order-pricing'
import type { OrderDraft, PlacedOrder } from '../features/orders/model/order'

interface AppProviderProps {
  children: ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  const [route, setRoute] = useState<AppRoute>('home')
  const routeStackRef = useRef<AppRoute[]>([])
  const [activeTab, setActiveTab] = useState<MainTab>('home')
  const [order, setOrder] = useState<OrderDraft | null>(null)
  const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(null)
  const [placedOrders, setPlacedOrders] = useState<PlacedOrder[]>([])
  const [selectedPrinterId, setSelectedPrinterId] = useState('imprimer')

  const navigate = useCallback((nextRoute: AppRoute) => {
    routeStackRef.current = [...routeStackRef.current, route]
    setRoute(nextRoute)
  }, [route])

  const goBack = useCallback(() => {
    const nextStack = [...routeStackRef.current]
    const previous = nextStack.pop()
    routeStackRef.current = nextStack
    setRoute(previous ?? 'home')
  }, [])

  const goToTab = useCallback((tab: MainTab) => {
    setActiveTab(tab)
    routeStackRef.current = []
    setRoute(tab)
  }, [])

  const beginOrder = useCallback((draft: OrderDraft, fromTab?: MainTab) => {
    if (fromTab) setActiveTab(fromTab)
    routeStackRef.current = [...routeStackRef.current, route]
    setOrder(draft)
    setRoute('configure-order')
  }, [route])

  const updateOrder = useCallback((changes: Partial<OrderDraft>) => {
    setOrder((current) => current ? { ...current, ...changes } : current)
  }, [])

  const addFiles = useCallback((files: FileList | File[]) => {
    const incoming = Array.from(files)
    if (!incoming.length) return
    setOrder((current) => {
      if (!current) return current
      const nextFiles = current.flow === 'promo'
        ? [...current.uploadedFiles, ...incoming]
        : [incoming[incoming.length - 1]]
      return { ...current, uploadedFiles: nextFiles }
    })
  }, [])

  const removeFile = useCallback((index: number) => {
    setOrder((current) => current
      ? { ...current, uploadedFiles: current.uploadedFiles.filter((_, fileIndex) => fileIndex !== index) }
      : current)
  }, [])

  const applyCoupon = useCallback((code: string) => {
    const normalizedCode = code.trim().toUpperCase()
    if (!normalizedCode) return
    setOrder((current) => current
      ? { ...current, couponCode: normalizedCode, couponDiscount: 2000 }
      : current)
  }, [])

  const placeOrder = useCallback(() => {
    if (!order) return
    const printer = order.printerId ? printerRepository.findById(order.printerId) : null
    const placed: PlacedOrder = {
      id: `PR-${String(Date.now()).slice(-6)}`,
      title: order.title,
      printerId: order.printerId ?? 'imprimer',
      total: calculateOrderTotals(order).total,
      etaMinutes: printer?.minutes ?? 35,
      createdAt: new Date().toLocaleDateString('es-AR'),
      repeatSettings: {
        flow: order.flow,
        format: order.format,
        productName: order.productName,
        printerId: order.printerId ?? 'imprimer',
        unitPrice: order.unitPrice,
        copies: order.copies,
        pages: order.pages,
        paper: order.paper,
        color: order.color,
        sides: order.sides,
        finishing: order.finishing,
        delivery: order.delivery,
      },
    }
    setLastOrder(placed)
    setPlacedOrders((current) => [placed, ...current])
    setOrder(null)
    routeStackRef.current = [...routeStackRef.current, route]
    setRoute('order-confirmation')
  }, [order, route])

  const selectPrinter = useCallback((printerId: string) => {
    setSelectedPrinterId(printerId)
  }, [])

  const value = useMemo(() => ({
    route,
    activeTab,
    order,
    lastOrder,
    placedOrders,
    selectedPrinterId,
    navigate,
    goBack,
    goToTab,
    beginOrder,
    updateOrder,
    addFiles,
    removeFile,
    applyCoupon,
    placeOrder,
    selectPrinter,
  }), [route, activeTab, order, lastOrder, placedOrders, selectedPrinterId, navigate, goBack, goToTab, beginOrder, updateOrder, addFiles, removeFile, applyCoupon, placeOrder, selectPrinter])

  return <PrintyAppContext.Provider value={value}>{children}</PrintyAppContext.Provider>
}
