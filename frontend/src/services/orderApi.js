import { userClient } from './apiClient';

export const orderApi = {
  createOrder: async (orderPayload) => {
    const response = await userClient.post('/orders', orderPayload);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await userClient.get('/orders');
    return response.data;
  },

  getOrderById: async (id) => {
    const response = await userClient.get(`/orders/${id}`);
    return response.data;
  },
};
