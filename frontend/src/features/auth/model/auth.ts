export interface User {
  id: string
  email: string
  full_name: string
  phone: string | null
  role: 'customer' | 'administrator'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AuthTokenResponse {
  access_token: string
  token_type: string
  user: User
}

export interface RegisterPayload {
  email: string
  full_name: string
  password: string
  phone?: string
}
