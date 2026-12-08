import { apiRequest } from '../../../shared/api/http'
import type { Branch, Business, Manager, MyBusiness } from '../model/business'

export interface BusinessPayload { name: string; description?: string; email?: string; phone?: string }
export interface BranchPayload { name: string; address: string; city: string; province?: string; phone?: string }

export const businessApi = {
  list: (token: string) => apiRequest<MyBusiness[]>('/businesses', {}, token),
  create: (token: string, payload: BusinessPayload) => apiRequest<Business>('/businesses', { method: 'POST', body: JSON.stringify(payload) }, token),
  update: (token: string, id: string, payload: Partial<BusinessPayload>) => apiRequest<Business>(`/businesses/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token),
  branches: (token: string, businessId: string) => apiRequest<Branch[]>(`/businesses/${businessId}/branches`, {}, token),
  createBranch: (token: string, businessId: string, payload: BranchPayload) => apiRequest<Branch>(`/businesses/${businessId}/branches`, { method: 'POST', body: JSON.stringify(payload) }, token),
  updateBranch: (token: string, businessId: string, branchId: string, payload: Partial<BranchPayload>) => apiRequest<Branch>(`/businesses/${businessId}/branches/${branchId}`, { method: 'PATCH', body: JSON.stringify(payload) }, token),
  deactivateBranch: (token: string, businessId: string, branchId: string) => apiRequest<void>(`/businesses/${businessId}/branches/${branchId}`, { method: 'DELETE' }, token),
  managers: (token: string, businessId: string) => apiRequest<{ items: Manager[] }>(`/businesses/${businessId}/managers`, {}, token),
  addManager: (token: string, businessId: string, email: string, branch_ids: string[]) => apiRequest<Manager>(`/businesses/${businessId}/managers`, { method: 'POST', body: JSON.stringify({ email, branch_ids }) }, token),
  updateManager: (token: string, businessId: string, userId: string, branch_ids: string[]) => apiRequest<Manager>(`/businesses/${businessId}/managers/${userId}`, { method: 'PUT', body: JSON.stringify({ branch_ids }) }, token),
  removeManager: (token: string, businessId: string, userId: string) => apiRequest<void>(`/businesses/${businessId}/managers/${userId}`, { method: 'DELETE' }, token),
}
