import { productClient } from './apiClient';

export const productApi = {
  getProducts: async (params = {}) => {
    const response = await productClient.get('/products', { params });
    return response.data;
  },

  getProductById: async (id) => {
    const response = await productClient.get(`/products/${id}`);
    return response.data;
  },

  getCategories: async () => {
    const response = await productClient.get('/categories');
    return response.data;
  },

  getCategoryById: async (id) => {
    const response = await productClient.get(`/categories/${id}`);
    return response.data;
  },
};
