import { userClient } from './apiClient';

export const authApi = {
  register: async (userData) => {
    const response = await userClient.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await userClient.post('/auth/login', credentials);
    return response.data;
  },

  logout: async () => {
    const response = await userClient.post('/auth/logout');
    return response.data;
  },

  getMe: async () => {
    const response = await userClient.get('/auth/me');
    return response.data;
  },
};
