export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    me: '/auth/profile',
  },
  invoices: '/invoices',
  dashboard: '/dashboard',
  reports: '/reports',
  masters: '/masters',
};
