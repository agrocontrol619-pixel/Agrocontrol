import axios from 'axios';

// Consumir URL del backend dinámicamente (en producción usa /api del mismo origen)
const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:8000/api');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Interceptor: Inyectar JWT en cada petición
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor: Si token expira (401), intentar refrescar
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const res = await axios.post(`${API_URL}/auth/refresh/`, { refresh: refreshToken });
        localStorage.setItem('access_token', res.data.access);
        api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

// ---- Servicios por módulo ----

// Auth
export const authService = {
  login: (credentials) => axios.post(`${API_URL}/auth/login/`, credentials),
  register: (payload) => axios.post(`${API_URL}/auth/register/`, payload),
  refresh: (refresh) => axios.post(`${API_URL}/auth/refresh/`, { refresh }),
};

// Users & Roles (Admin)
export const usersService = {
  getAll: (params) => api.get('/users/', { params }),
  getRoles: () => api.get('/roles/'),
  create: (data) => api.post('/users/', data),
  update: (id, data) => api.patch(`/users/${id}/`, data),
  remove: (id) => api.delete(`/users/${id}/`),
};

// Lots
export const lotsService = {
  getAll: (params) => api.get('/lots/', { params }),
  getById: (id) => api.get(`/lots/${id}/`),
  getStats: (id) => api.get(`/lots/${id}/stats/`),
  getWeighingSummary: () => api.get('/lots/weighing_summary/'),
  getWeighingDetail: (id) => api.get(`/lots/${id}/weighing_detail/`),
  create: (data) => api.post('/lots/', data),
  update: (id, data) => api.put(`/lots/${id}/`, data),
  patch: (id, data) => api.patch(`/lots/${id}/`, data),
  remove: (id) => api.delete(`/lots/${id}/`),
  bulkCreateAnimals: (id, data) => api.post(`/lots/${id}/bulk_create_animals/`, data),
};

// Animals
export const animalsService = {
  getAll: (params) => api.get('/animals/', { params }),
  getById: (id) => api.get(`/animals/${id}/`),
  getByAreteHistory: (arete) => api.get(`/animals/history/${arete}/`),
  changeStatus: (id, status) => api.patch(`/animals/${id}/change_status/`, { status }),
  create: (data) => api.post('/animals/', data),
  update: (id, data) => api.put(`/animals/${id}/`, data),
  remove: (id) => api.delete(`/animals/${id}/`),
};

// Weighings
export const weighingsService = {
  getAll: (params) => api.get('/weighings/', { params }),
  create: (data) => api.post('/weighings/', data),
  createBatchByLot: (data) => api.post('/weighings/batch_lot/', data),
  update: (id, data) => api.put(`/weighings/${id}/`, data),
  remove: (id) => api.delete(`/weighings/${id}/`),
};

// Feeding
export const feedingService = {
  getDiets: () => api.get('/diets/'),
  createDiet: (data) => api.post('/diets/', data),
  getRecords: (params) => api.get('/feeding-records/', { params }),
  createRecord: (data) => api.post('/feeding-records/', data),
  updateRecord: (id, data) => api.put(`/feeding-records/${id}/`, data),
  removeRecord: (id) => api.delete(`/feeding-records/${id}/`),
};

// Veterinary
export const veterinaryService = {
  getProducts: () => api.get('/vet-products/'),
  createProduct: (data) => api.post('/vet-products/', data),
  updateProduct: (id, data) => api.patch(`/vet-products/${id}/`, data),
  removeProduct: (id) => api.delete(`/vet-products/${id}/`),
  getTreatments: (params) => api.get('/treatments/', { params }),
  createTreatment: (data) => api.post('/treatments/', data),
  updateTreatment: (id, data) => api.patch(`/treatments/${id}/`, data),
  removeTreatment: (id) => api.delete(`/treatments/${id}/`),
  getQuarantineSummary: () => api.get('/treatments/quarantine-summary/'),
  quarantineOutbreak: (data) => api.post('/treatments/quarantine-outbreak/', data),
  addDose: (treatmentId, data) => api.post(`/treatments/${treatmentId}/add-dose/`, data),
};

// Notifications
export const notificationsService = {
  getAll: () => api.get('/notifications/'),
};

// Costs
export const costsService = {
  getCategories: () => api.get('/cost-categories/'),
  createCategory: (data) => api.post('/cost-categories/', data),
  getRecords: (params) => api.get('/cost-records/', { params }),
  createRecord: (data) => api.post('/cost-records/', data),
  updateRecord: (id, data) => api.put(`/cost-records/${id}/`, data),
  removeRecord: (id) => api.delete(`/cost-records/${id}/`),
};

// Dashboard & Reports
export const dashboardService = {
  getStats: () => api.get('/dashboard/stats/'),
};

export const reportsService = {
  getSummary: () => api.get('/reports/summary/'),
};

// Cattle Offers (Bolsa Ganadera)
export const cattleOffersService = {
  getAll: (params) => api.get('/admin/cattle-offers/', { params }),
  getById: (id) => api.get(`/admin/cattle-offers/${id}/`),
  create: (data) => api.post('/admin/cattle-offers/', data),
  update: (id, data) => api.put(`/admin/cattle-offers/${id}/`, data),
  patch: (id, data) => api.patch(`/admin/cattle-offers/${id}/`, data),
  changeStatus: (id, estado) => api.patch(`/admin/cattle-offers/${id}/change_status/`, { estado }),
  createUserFromOffer: (id) => api.post(`/admin/cattle-offers/${id}/create_user_from_offer/`),
  getMyOffers: () => api.get('/admin/cattle-offers/mis_ofertas/'),
  getMarketplace: (params) => api.get('/admin/cattle-offers/marketplace/', { params }),
  remove: (id) => api.delete(`/admin/cattle-offers/${id}/`),
};

export default api;
