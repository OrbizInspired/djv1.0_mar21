import { api } from './client';

export const merchantStoreApi = {
  // ==========================================
  // 1. REFERENCE DATA (Public)
  // ==========================================
  getStates: () => api.get('/public/states'),
  getCategories: () => api.get('/public/categories'),
  getCities: (stateId) => api.get(`/public/cities?state_id=${stateId}`),
  
  // ==========================================
  // 2. STORE CRUD OPERATIONS (Protected/Action)
  // ==========================================
  
  // CREATE: Register a brand new store
  registerStore: (payload) => api.post('/public/merchant/register', payload),

  // READ: Fetch details for a specific store (for the dashboard)
  getStoreDetails: (storeId) => api.get(`/api/v1/merchant/store/${storeId}`),

  // UPDATE: Modify existing store details (e.g., changing the address or name)
  // Note: PATCH is best for partial updates, PUT is for replacing the whole object
  updateStore: (storeId, payload) => api.patch(`/api/v1/merchant/store/${storeId}`, payload),

  // DELETE: Soft delete or deactivate a store
  deactivateStore: (storeId) => api.delete(`/api/v1/merchant/store/${storeId}`),
};