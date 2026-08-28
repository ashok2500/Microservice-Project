import { userClient } from './apiClient';

export const cartApi = {
  getCart: async () => {
    const response = await userClient.get('/cart');
    return response.data;
  },

  addToCart: async (productItem) => {
    const response = await userClient.post('/cart', productItem);
    return response.data;
  },

  updateQuantity: async (id, quantity) => {
    const response = await userClient.put(`/cart/${id}`, { quantity });
    return response.data;
  },

  removeFromCart: async (id) => {
    const response = await userClient.delete(`/cart/${id}`);
    return response.data;
  },

  clearCart: async () => {
    const response = await userClient.delete('/cart');
    return response.data;
  },
};
