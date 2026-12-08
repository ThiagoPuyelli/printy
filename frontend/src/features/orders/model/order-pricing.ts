import type { OrderDraft } from './order'

export interface OrderTotals {
  products: number
  promotion: number
  shipping: number
  serviceFee: number
  coupon: number
  total: number
}

export function calculateOrderTotals(order: OrderDraft): OrderTotals {
  const products = order.unitPrice * order.copies
  const promotion = order.flow === 'promo' && order.copies > 1 ? order.unitPrice / 2 : 0
  const shipping = order.delivery === 'delivery' ? 1200 : 0
  const serviceFee = 440
  const coupon = order.couponDiscount

  return {
    products,
    promotion,
    shipping,
    serviceFee,
    coupon,
    total: Math.max(0, products - promotion + shipping + serviceFee - coupon),
  }
}
