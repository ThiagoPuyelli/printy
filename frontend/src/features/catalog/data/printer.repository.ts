import { printerSeed } from './printer.seed'
import type { Printer } from '../model/printer'

export interface PrinterRepository {
  list(): Printer[]
  findById(id: string): Printer | null
}

class DemoPrinterRepository implements PrinterRepository {
  list() {
    return [...printerSeed]
  }

  findById(id: string) {
    return printerSeed.find((printer) => printer.id === id) ?? null
  }
}

export const printerRepository: PrinterRepository = new DemoPrinterRepository()
