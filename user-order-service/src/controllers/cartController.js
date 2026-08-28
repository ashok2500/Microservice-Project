const axios = require('axios');
const JsonStorage = require('../utils/jsonStorage');

const cartStorage = new JsonStorage('carts.json');
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';

// Helper to calculate totals in INR (₹)
const calculateCartTotals = (items) => {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = subtotal > 5000 ? Math.round(subtotal * 0.1) : 0; // 10% discount on orders > ₹5000
  const deliveryCharge = subtotal > 999 || subtotal === 0 ? 0 : 99; // Free delivery over ₹999
  const grandTotal = Math.max(0, subtotal - discount + deliveryCharge);

  return {
    items,
    totalItems: items.reduce((acc, item) => acc + item.quantity, 0),
    subtotal: Math.round(subtotal),
    discount,
    deliveryCharge,
    grandTotal,
  };
};

const getCart = async (req, res, next) => {
  try {
    let userCart = await cartStorage.findOne(c => c.userId === req.user.id);
    if (!userCart) {
      userCart = await cartStorage.create({
        userId: req.user.id,
        items: [],
      });
    }

    const summary = calculateCartTotals(userCart.items || []);

    res.json({
      success: true,
      message: 'Cart retrieved successfully',
      data: {
        cartId: userCart.id,
        ...summary,
      },
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, name, price, discountPrice, image, brand, quantity = 1, stock } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required',
      });
    }

    // Attempt to verify live stock from Product Service
    let availableStock = stock || 99;
    try {
      const response = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/${productId}`, { timeout: 2000 });
      if (response.data && response.data.data) {
        availableStock = response.data.data.stock;
      }
    } catch {
      // Fallback
    }

    let userCart = await cartStorage.findOne(c => c.userId === req.user.id);
    if (!userCart) {
      userCart = await cartStorage.create({
        userId: req.user.id,
        items: [],
      });
    }

    const items = userCart.items || [];
    const existingIndex = items.findIndex(item => item.productId === productId);

    const effectivePrice = discountPrice || price;

    if (existingIndex > -1) {
      const newQuantity = items[existingIndex].quantity + quantity;
      if (newQuantity > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more. Only ${availableStock} items in stock.`,
        });
      }
      items[existingIndex].quantity = newQuantity;
      items[existingIndex].price = effectivePrice;
      items[existingIndex].originalPrice = price;
      if (image) items[existingIndex].image = image;
      if (name) items[existingIndex].name = name;
      if (brand) items[existingIndex].brand = brand;
    } else {
      if (quantity > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Cannot add ${quantity}. Only ${availableStock} items in stock.`,
        });
      }
      items.push({
        id: `cart_item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        productId,
        name,
        price: effectivePrice,
        originalPrice: price,
        image,
        brand,
        quantity,
        stock: availableStock,
      });
    }

    const updated = await cartStorage.update(userCart.id, { items });
    const summary = calculateCartTotals(updated.items);

    res.json({
      success: true,
      message: 'Item added to cart',
      data: {
        cartId: userCart.id,
        ...summary,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1',
      });
    }

    let userCart = await cartStorage.findOne(c => c.userId === req.user.id);
    if (!userCart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const items = userCart.items || [];
    const itemIndex = items.findIndex(item => item.id === id || item.productId === id);

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart',
      });
    }

    const productId = items[itemIndex].productId;
    let availableStock = items[itemIndex].stock || 99;
    try {
      const response = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/${productId}`, { timeout: 2000 });
      if (response.data && response.data.data) {
        availableStock = response.data.data.stock;
      }
    } catch {
      // Fallback
    }

    if (quantity > availableStock) {
      return res.status(400).json({
        success: false,
        message: `Requested quantity exceeds available stock of ${availableStock}.`,
      });
    }

    items[itemIndex].quantity = quantity;
    items[itemIndex].stock = availableStock;

    const updated = await cartStorage.update(userCart.id, { items });
    const summary = calculateCartTotals(updated.items);

    res.json({
      success: true,
      message: 'Cart updated successfully',
      data: {
        cartId: userCart.id,
        ...summary,
      },
    });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    let userCart = await cartStorage.findOne(c => c.userId === req.user.id);
    if (!userCart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const items = (userCart.items || []).filter(item => item.id !== id && item.productId !== id);
    const updated = await cartStorage.update(userCart.id, { items });
    const summary = calculateCartTotals(updated.items);

    res.json({
      success: true,
      message: 'Item removed from cart',
      data: {
        cartId: userCart.id,
        ...summary,
      },
    });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    let userCart = await cartStorage.findOne(c => c.userId === req.user.id);
    if (userCart) {
      await cartStorage.update(userCart.id, { items: [] });
    }

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: {
        items: [],
        totalItems: 0,
        subtotal: 0,
        discount: 0,
        deliveryCharge: 0,
        grandTotal: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
