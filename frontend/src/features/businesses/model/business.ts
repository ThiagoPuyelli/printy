import type { User } from '../../auth/model/auth'

export type BusinessRole = 'owner' | 'manager'

export interface Business {
  id: string
  name: string
  description: string | null
  email: string | null
  phone: string | null
  created_by_user_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MyBusiness {
  business: Business
  relationship: BusinessRole
}

export interface Branch {
  id: string
  business_id: string
  name: string
  address: string
  city: string
  province: string | null
  phone: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Manager {
  user: User
  branch_ids: string[]
}
