export interface Printer {
  id: string
  name: string
  address: string
  minutes: number
  distance: number
  rating: number
  price: number
  logo: string
  color: 'sun' | 'blue' | 'leaf' | 'coral'
}

export interface PublicPrinterBranch {
  id: string
  business_id: string
  name: string
  address: string
  city: string
  province: string | null
  phone: string | null
  is_active: boolean
}

export interface PublicPrinter {
  id: string
  name: string
  description: string | null
  email: string | null
  phone: string | null
  branches: PublicPrinterBranch[]
}
