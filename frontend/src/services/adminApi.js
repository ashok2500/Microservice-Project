import { productClient, userClient } from './apiClient';

export const adminApi = {
  getDashboardStats: async () => {
    const response = await productClient.get('/admin/dashboard');
    return response.data;
  },

  getProducts: async (params = {}) => {
    const response = await productClient.get('/admin/products', { params });
    return response.data;
  },

  createProduct: async (productData) => {
    const response = await productClient.post('/products', productData);
    return response.data;
  },

  updateProduct: async (id, productData) => {
    const response = await productClient.put(`/products/${id}`, productData);
    return response.data;
  },

  deleteProduct: async (id) => {
    const response = await productClient.delete(`/products/${id}`);
    return response.data;
  },

  updateProductStock: async (id, stockData) => {
    const response = await productClient.put(`/products/${id}/stock`, stockData);
    return response.data;
  },

  // Category Management
  getCategories: async () => {
    const response = await productClient.get('/categories');
    return response.data;
  },

  createCategory: async (categoryData) => {
    const response = await productClient.post('/categories', categoryData);
    return response.data;
  },

  updateCategory: async (id, categoryData) => {
    const response = await productClient.put(`/categories/${id}`, categoryData);
    return response.data;
  },

  deleteCategory: async (id) => {
    const response = await productClient.delete(`/categories/${id}`);
    return response.data;
  },

  // Orders Management
  getOrders: async (params = {}) => {
    const response = await userClient.get('/orders/admin/all', { params });
    return response.data;
  },

  updateOrderStatus: async (id, status) => {
    const response = await userClient.put(`/orders/${id}/status`, { status });
    return response.data;
  },
};
