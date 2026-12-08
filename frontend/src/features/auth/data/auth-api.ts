import { apiRequest } from '../../../shared/api/http'
import type { AuthTokenResponse, RegisterPayload, User } from '../model/auth'

export const authApi = {
  register: (payload: RegisterPayload) => apiRequest<User>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  login: (email: string, password: string) => apiRequest<AuthTokenResponse>('/auth/token', {
    method: 'POST',
    body: new URLSearchParams({ username: email, password }),
  }),
  me: (token: string) => apiRequest<User>('/users/me', {}, token),
}
