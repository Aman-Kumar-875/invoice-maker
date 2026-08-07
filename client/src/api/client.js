import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  // Remove default Content-Type header - let each request define it
  // This is especially important for FormData which needs multipart/form-data
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Set Content-Type based on request data type
    if (config.data instanceof FormData) {
      // FormData - let axios set multipart/form-data with boundary
      delete config.headers['Content-Type'];
    } else if (config.data && !config.headers['Content-Type']) {
      // JSON data - set application/json
      config.headers['Content-Type'] = 'application/json';
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;

// API helper functions
export const authAPI = {
  login: (data) => apiClient.post('/auth/login', data),
  getMe: () => apiClient.get('/auth/profile'),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
  listUsers: (params) => apiClient.get('/users', { params }),
  createUser: (data) => apiClient.post('/users', data),
  updateUser: (id, data) => apiClient.patch(`/users/${id}`, data),
};

export const dealerAPI = {
  list: (params) => apiClient.get('/dealers', { params }),
  get: (id) => apiClient.get(`/dealers/${id}`),
  create: (data) => apiClient.post('/dealers', data),
  update: (id, data) => apiClient.patch(`/dealers/${id}`, data),
  getMyInfo: () => apiClient.get('/dealers/me'),
  updateMySettings: (data) => apiClient.patch('/dealers/me', data),
  getNextInvoiceNumber: () => apiClient.get('/dealers/next-invoice-number'),
};

export const masterAPI = {
  list: (params) => apiClient.get('/masters', { params }),
  get: (id) => apiClient.get(`/masters/${id}`),
  create: (data) => apiClient.post('/masters', data),
  update: (id, data) => apiClient.patch(`/masters/${id}`, data),
  getActive: (type) => apiClient.get(`/masters/active/${type}`),
};

export const aiAPI = {
  extract: (formData) => {
    // Simply pass FormData - axios will automatically set multipart/form-data with correct boundary
    return apiClient.post('/ai/extract', formData, {
      timeout: 120000,
    });
  },
};

export const invoiceAPI = {
  list: (params) => apiClient.get('/invoices', { params }),
  get: (id) => apiClient.get(`/invoices/${id}`),
  getByNumber: (number) => apiClient.get(`/invoices/number/${number}`),
  create: (data) => apiClient.post('/invoices', data),
  update: (id, data) => apiClient.patch(`/invoices/${id}`, data),
};