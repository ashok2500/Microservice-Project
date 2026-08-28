import { userClient } from './apiClient';

export const userApi = {
  getProfile: async () => {
    const response = await userClient.get('/users/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await userClient.put('/users/profile', profileData);
    return response.data;
  },

  getAddresses: async () => {
    const response = await userClient.get('/addresses');
    return response.data;
  },

  createAddress: async (addressData) => {
    const response = await userClient.post('/addresses', addressData);
    return response.data;
  },

  updateAddress: async (id, addressData) => {
    const response = await userClient.put(`/addresses/${id}`, addressData);
    return response.data;
  },

  deleteAddress: async (id) => {
    const response = await userClient.delete(`/addresses/${id}`);
    return response.data;
  },
};
