import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartApi } from '../services/cartApi';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({
    totalItems: 0,
    subtotal: 0,
    discount: 0,
    deliveryCharge: 0,
    grandTotal: 0,
  });
  const [loading, setLoading] = useState(false);

  // Recalculate local summaries
  const computeTotals = (cartItems) => {
    const totalCount = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);
    const subtotal = cartItems.reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 1), 0);
    const discount = subtotal > 150 ? +(subtotal * 0.1).toFixed(2) : 0;
    const deliveryCharge = subtotal > 50 || subtotal === 0 ? 0 : 10;
    const grandTotal = +(subtotal - discount + deliveryCharge).toFixed(2);

    return {
      totalItems: totalCount,
      subtotal: +subtotal.toFixed(2),
      discount,
      deliveryCharge,
      grandTotal,
    };
  };

  // Fetch cart from backend if authenticated
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      // Load guest cart from localStorage
      const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
      setItems(guestCart);
      setCartSummary(computeTotals(guestCart));
      return;
    }

    try {
      setLoading(true);
      const res = await cartApi.getCart();
      if (res.success && res.data) {
        setItems(res.data.items || []);
        setCartSummary({
          totalItems: res.data.totalItems || 0,
          subtotal: res.data.subtotal || 0,
          discount: res.data.discount || 0,
          deliveryCharge: res.data.deliveryCharge || 0,
          grandTotal: res.data.grandTotal || 0,
        });
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated) {
      try {
        const res = await cartApi.addToCart({
          productId: product.id,
          name: product.name,
          price: product.price,
          discountPrice: product.discountPrice,
          image: product.image,
          brand: product.brand,
          stock: product.stock,
          quantity,
        });
        if (res.success && res.data) {
          setItems(res.data.items || []);
          setCartSummary({
            totalItems: res.data.totalItems,
            subtotal: res.data.subtotal,
            discount: res.data.discount,
            deliveryCharge: res.data.deliveryCharge,
            grandTotal: res.data.grandTotal,
          });
          return { success: true, message: 'Added to cart' };
        }
        return { success: false, message: res.message || 'Could not add to cart' };
      } catch (err) {
        const msg = err.response?.data?.message || 'Error adding item to cart';
        return { success: false, message: msg };
      }
    } else {
      // Guest mode
      const current = [...items];
      const existingIdx = current.findIndex(i => i.productId === product.id || i.id === product.id);
      const effectivePrice = product.discountPrice || product.price;

      if (existingIdx > -1) {
        const newQty = current[existingIdx].quantity + quantity;
        if (product.stock && newQty > product.stock) {
          return { success: false, message: `Only ${product.stock} items available in stock.` };
        }
        current[existingIdx].quantity = newQty;
      } else {
        if (product.stock && quantity > product.stock) {
          return { success: false, message: `Only ${product.stock} items available in stock.` };
        }
        current.push({
          id: `guest_${product.id}`,
          productId: product.id,
          name: product.name,
          price: effectivePrice,
          originalPrice: product.price,
          image: product.image,
          brand: product.brand,
          stock: product.stock,
          quantity,
        });
      }
      setItems(current);
      setCartSummary(computeTotals(current));
      localStorage.setItem('guest_cart', JSON.stringify(current));
      return { success: true, message: 'Added to cart' };
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;

    if (isAuthenticated) {
      try {
        const res = await cartApi.updateQuantity(itemId, quantity);
        if (res.success && res.data) {
          setItems(res.data.items || []);
          setCartSummary({
            totalItems: res.data.totalItems,
            subtotal: res.data.subtotal,
            discount: res.data.discount,
            deliveryCharge: res.data.deliveryCharge,
            grandTotal: res.data.grandTotal,
          });
          return { success: true };
        }
        return { success: false, message: res.message };
      } catch (err) {
        return { success: false, message: err.response?.data?.message || 'Update failed' };
      }
    } else {
      const current = items.map(item => {
        if (item.id === itemId || item.productId === itemId) {
          return { ...item, quantity };
        }
        return item;
      });
      setItems(current);
      setCartSummary(computeTotals(current));
      localStorage.setItem('guest_cart', JSON.stringify(current));
      return { success: true };
    }
  };

  const removeFromCart = async (itemId) => {
    if (isAuthenticated) {
      try {
        const res = await cartApi.removeFromCart(itemId);
        if (res.success && res.data) {
          setItems(res.data.items || []);
          setCartSummary({
            totalItems: res.data.totalItems,
            subtotal: res.data.subtotal,
            discount: res.data.discount,
            deliveryCharge: res.data.deliveryCharge,
            grandTotal: res.data.grandTotal,
          });
        }
      } catch (err) {
        console.error('Error removing item from cart:', err);
      }
    } else {
      const current = items.filter(item => item.id !== itemId && item.productId !== itemId);
      setItems(current);
      setCartSummary(computeTotals(current));
      localStorage.setItem('guest_cart', JSON.stringify(current));
    }
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await cartApi.clearCart();
      } catch (err) {
        console.error('Error clearing cart:', err);
      }
    }
    setItems([]);
    setCartSummary({
      totalItems: 0,
      subtotal: 0,
      discount: 0,
      deliveryCharge: 0,
      grandTotal: 0,
    });
    localStorage.removeItem('guest_cart');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        cartSummary,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
