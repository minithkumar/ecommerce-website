import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  subtotal: 0,
  totalItems: 0,
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }

    setLoading(true);
    try {
      const res = await cartService.getCart();
      setCart(res.data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      fetchCart();
    }
  }, [authLoading, fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    const res = await cartService.addItem(productId, quantity);
    setCart(res.data);
    return res;
  };

  const updateQuantity = async (productId, quantity) => {
    const res = await cartService.updateItem(productId, quantity);
    setCart(res.data);
    return res;
  };

  const removeItem = async (productId) => {
    const res = await cartService.removeItem(productId);
    setCart(res.data);
    return res;
  };

  const clearLocalCart = () => {
    setCart(EMPTY_CART);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart.items,
        subtotal: cart.subtotal,
        totalItems: cart.totalItems,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearLocalCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
};
