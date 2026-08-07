import apiClient from '../../../api/client';
import { API_ENDPOINTS } from '../../../constants/api';

export const authService = {
  login: (payload) => apiClient.post(API_ENDPOINTS.auth.login, payload),
  getMe: () => apiClient.get(API_ENDPOINTS.auth.me),
};
