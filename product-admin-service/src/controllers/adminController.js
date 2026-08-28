const axios = require('axios');
const JsonStorage = require('../utils/jsonStorage');

const productStorage = new JsonStorage('products.json');
const categoryStorage = new JsonStorage('categories.json');

const USER_ORDER_SERVICE_URL = process.env.USER_ORDER_SERVICE_URL || 'http://localhost:5001';

const getDashboardSummary = async (req, res, next) => {
  try {
    const products = await productStorage.getAll();
    const categories = await categoryStorage.getAll();

    const lowStockProducts = products.filter(p => (p.stock || 0) <= 10);

    const categoryDistribution = categories.map(cat => ({
      name: cat.name,
      count: products.filter(p => p.categoryId === cat.id).length,
    }));

    // Attempt to pull user & order metrics from user-order-service
    let orderStats = {
      totalOrders: 0,
      totalRevenue: 0,
      customersCount: 0,
      recentOrders: [],
      statusCounts: {},
    };

    try {
      const authHeader = req.headers.authorization;
      const response = await axios.get(`${USER_ORDER_SERVICE_URL}/api/orders/admin/stats`, {
        headers: { Authorization: authHeader },
        timeout: 3000,
      });
      if (response.data && response.data.data) {
        orderStats = response.data.data;
      }
    } catch {
      // Fallback if user-order-service is temporarily initializing
    }

    res.json({
      success: true,
      message: 'Admin dashboard summary retrieved',
      data: {
        totalProducts: products.length,
        totalCategories: categories.length,
        lowStockCount: lowStockProducts.length,
        lowStockProducts: lowStockProducts.slice(0, 8),
        categoryDistribution,
        ...orderStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAdminProducts = async (req, res, next) => {
  try {
    const { search, category, stockStatus } = req.query;
    let products = await productStorage.getAll();

    if (search) {
      const q = search.toLowerCase().trim();
      products = products.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'all') {
      products = products.filter(p => p.categoryId === category);
    }

    if (stockStatus === 'low') {
      products = products.filter(p => p.stock > 0 && p.stock <= 10);
    } else if (stockStatus === 'out') {
      products = products.filter(p => p.stock === 0);
    } else if (stockStatus === 'in') {
      products = products.filter(p => p.stock > 10);
    }

    products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      message: 'Admin products retrieved',
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminOrders = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const response = await axios.get(`${USER_ORDER_SERVICE_URL}/api/orders/admin/all`, {
      headers: { Authorization: authHeader },
      params: req.query,
      timeout: 4000,
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
  getAdminProducts,
  getAdminOrders,
};
