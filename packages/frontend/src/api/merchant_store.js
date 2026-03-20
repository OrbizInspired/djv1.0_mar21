import { api } from './client';

export const merchantStoreApi = {
  // ==========================================
  // 1. REFERENCE DATA (Public)
  // ==========================================
  getStates: () => api.get('/public/states'),
  
  // This fetches the Master Categories
  getCategories: () => api.get('/public/categories'),
  
  // 🌟 NEW: Fetch sub-categories based on the Master Category ID
  getSubCategories: (parentId) => api.get(`/public/categories?parent_id=${parentId}`),
  
  getCities: (stateId) => api.get(`/public/cities?state_id=${stateId}`),
  
  // ==========================================
  // 2. STORE CRUD OPERATIONS
  // ==========================================
  registerStore: (payload) => api.post('/public/merchant/register', payload),
  getStoreDetails: (storeId) => api.get(`/api/v1/merchant/store/${storeId}`),
  updateStore: (storeId, payload) => api.patch(`/api/v1/merchant/store/${storeId}`, payload),
  deactivateStore: (storeId) => api.delete(`/api/v1/merchant/store/${storeId}`),
};