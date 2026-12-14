import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotalCents: 0,
  shippingCents: 0,
  taxCents: 0,
  totalCents: 0,
};

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/cart');
      setCart(data);
    } catch {
      // Backend might not be started yet during static render or offline preview
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart, user?.id]);

  const addItem = useCallback(
    async (productId, quantity = 1, { openDrawer = true } = {}) => {
      try {
        const data = await apiRequest('/cart/items', {
          method: 'POST',
          body: { productId, quantity },
        });
        setCart(data);
        if (openDrawer) setDrawerOpen(true);
        addToast('Added to bag', 'success');
        return data;
      } catch (err) {
        addToast(err.message || 'Could not add item to bag', 'error');
        throw err;
      }
    },
    [addToast]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      try {
        const data = await apiRequest(`/cart/items/${productId}`, {
          method: 'PATCH',
          body: { quantity },
        });
        setCart(data);
        return data;
      } catch (err) {
        addToast(err.message || 'Could not update quantity', 'error');
        throw err;
      }
    },
    [addToast]
  );

  const removeItem = useCallback(
    async (productId) => {
      try {
        const data = await apiRequest(`/cart/items/${productId}`, {
          method: 'DELETE',
        });
        setCart(data);
        addToast('Removed from bag', 'info');
        return data;
      } catch (err) {
        addToast(err.message || 'Could not remove item', 'error');
        throw err;
      }
    },
    [addToast]
  );

  const clearCart = useCallback(async () => {
    try {
      const data = await apiRequest('/cart', { method: 'DELETE' });
      setCart(data);
      return data;
    } catch (err) {
      addToast(err.message || 'Could not clear bag', 'error');
      throw err;
    }
  }, [addToast]);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        setDrawerOpen,
        fetchCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
