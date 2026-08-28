const axios = require('axios');
const JsonStorage = require('../utils/jsonStorage');

const orderStorage = new JsonStorage('orders.json');
const orderItemStorage = new JsonStorage('order-items.json');
const cartStorage = new JsonStorage('carts.json');
const userStorage = new JsonStorage('users.json');

const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';

const createOrder = async (req, res, next) => {
  try {
    const {
      shippingAddress,
      paymentMethod = 'Cash on Delivery',
      items: directItems,
      discount = 0,
      deliveryCharge = 0,
    } = req.body;

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.pincode) {
      return res.status(400).json({
        success: false,
        message: 'Complete shipping address is required',
      });
    }

    let orderItemsData = directItems;
    let userCart = null;

    if (!orderItemsData || orderItemsData.length === 0) {
      userCart = await cartStorage.findOne(c => c.userId === req.user.id);
      if (!userCart || !userCart.items || userCart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot place order with an empty cart',
        });
      }
      orderItemsData = userCart.items;
    }

    const user = await userStorage.getById(req.user.id);
    const customerName = user ? user.name : req.user.name || 'Valued Customer';
    const customerEmail = user ? user.email : req.user.email;
    const customerPhone = shippingAddress.phone || (user ? user.phone : '');

    const subtotal = orderItemsData.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const calculatedDiscount = discount || (subtotal > 5000 ? Math.round(subtotal * 0.1) : 0);
    const calculatedDelivery = deliveryCharge !== undefined ? deliveryCharge : (subtotal > 999 ? 0 : 99);
    const totalAmount = Math.max(0, subtotal - calculatedDiscount + calculatedDelivery);

    const orderId = `ORD-IN-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = await orderStorage.create({
      id: orderId,
      userId: req.user.id,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
      orderStatus: 'Confirmed',
      subtotal: Math.round(subtotal),
      discount: calculatedDiscount,
      deliveryCharge: calculatedDelivery,
      totalAmount,
    });

    const createdItems = [];
    for (const item of orderItemsData) {
      const orderItem = await orderItemStorage.create({
        orderId,
        productId: item.productId,
        productName: item.name || item.productName,
        brand: item.brand || '',
        image: item.image || '',
        price: item.price,
        quantity: item.quantity,
        totalPrice: Math.round(item.price * item.quantity),
      });
      createdItems.push(orderItem);

      try {
        await axios.put(
          `${PRODUCT_SERVICE_URL}/api/products/${item.productId}/stock`,
          { decrement: item.quantity },
          { timeout: 3000 }
        );
      } catch (err) {
        console.warn(`[Warning] Could not decrement stock for product ${item.productId}:`, err.message);
      }
    }

    if (userCart) {
      await cartStorage.update(userCart.id, { items: [] });
    } else {
      const cartToClean = await cartStorage.findOne(c => c.userId === req.user.id);
      if (cartToClean) {
        await cartStorage.update(cartToClean.id, { items: [] });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: {
        ...newOrder,
        items: createdItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await orderStorage.find(o => o.userId === req.user.id);
    const allItems = await orderItemStorage.getAll();

    const ordersWithItems = orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(order => ({
        ...order,
        items: allItems.filter(item => item.orderId === order.id),
      }));

    res.json({
      success: true,
      message: 'User orders retrieved successfully',
      data: ordersWithItems,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await orderStorage.getById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this order',
      });
    }

    const items = await orderItemStorage.find(item => item.orderId === order.id);

    res.json({
      success: true,
      message: 'Order retrieved successfully',
      data: {
        ...order,
        items,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Valid statuses: ${validStatuses.join(', ')}`,
      });
    }

    const order = await orderStorage.getById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const updated = await orderStorage.update(id, { orderStatus: status });
    const items = await orderItemStorage.find(item => item.orderId === id);

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: {
        ...updated,
        items,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let orders = await orderStorage.getAll();
    const allItems = await orderItemStorage.getAll();

    if (status) {
      orders = orders.filter(o => o.orderStatus.toLowerCase() === status.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      orders = orders.filter(o =>
        o.id.toLowerCase().includes(q) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(q))
      );
    }

    const ordersWithItems = orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(order => ({
        ...order,
        items: allItems.filter(item => item.orderId === order.id),
      }));

    res.json({
      success: true,
      message: 'All orders retrieved',
      data: ordersWithItems,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderStatsAdmin = async (req, res, next) => {
  try {
    const orders = await orderStorage.getAll();
    const users = await userStorage.getAll();

    const customersCount = users.filter(u => u.role === 'CUSTOMER').length;
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter(o => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const recentOrders = orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const statusCounts = orders.reduce((acc, o) => {
      acc[o.orderStatus] = (acc[o.orderStatus] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      message: 'Admin order stats retrieved',
      data: {
        totalOrders,
        totalRevenue: Math.round(totalRevenue),
        customersCount,
        recentOrders,
        statusCounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrdersAdmin,
  getOrderStatsAdmin,
};
