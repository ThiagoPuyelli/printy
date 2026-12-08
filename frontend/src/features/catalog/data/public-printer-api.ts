import { apiRequest } from '../../../shared/api/http'
import type { PublicPrinter } from '../model/printer'

export const publicPrinterApi = {
  list: () => apiRequest<PublicPrinter[]>('/printers'),
}
