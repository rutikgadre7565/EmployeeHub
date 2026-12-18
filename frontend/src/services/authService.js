import { apiClient, setCsrfToken } from './apiClient';

export const authService = {
  async getHealth() {
    const response = await apiClient.get('/health');
    return response.data;
  },

  async fetchCsrfToken() {
    const response = await apiClient.get('/auth/csrf-token');
    const token = response.data?.data?.csrfToken;
    if (token) setCsrfToken(token);
    return token;
  },

  async login(credentials) {
    const response = await apiClient.post('/auth/login', credentials);
    const csrfToken = response.data?.data?.csrfToken;
    if (csrfToken) setCsrfToken(csrfToken);
    return response.data?.data?.user;
  },

  async logout() {
    await apiClient.post('/auth/logout');
    setCsrfToken(null);
  },

  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return response.data?.data?.user;
  },
};
