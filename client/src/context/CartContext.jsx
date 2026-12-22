import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const LS_KEY = 'lynxes_cart_v1';

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [coupon, setCoupon] = useState(null);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
  }, [items]);

  const syncToServer = useCallback(
    async (nextItems) => {
      if (!user) return;
      try {
        await apiRequest('/cart/sync', {
          method: 'POST',
          body: JSON.stringify({
            items: nextItems.map((i) => ({
              productId: i.productId,
              qty: i.qty,
              variant: i.variant,
            })),
          }),
        });
      } catch {
        // non-blocking sync
      }
    },
    [user]
  );

  useEffect(() => {
    if (!user) return;
    apiRequest('/cart')
      .then((data) => {
        if (data.items?.length > 0 && items.length === 0) {
          setItems(data.items);
        } else if (items.length > 0) {
          syncToServer(items);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addToCart = (product, qty = 1, variant = null) => {
    const chosenVariant = variant || {
      color: product.variants?.colors?.[0] || '',
      size: product.variants?.sizes?.[0] || '',
    };
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product._id);
      const next = [...prev];
      if (idx > -1) {
        next[idx] = { ...next[idx], qty: Math.min(10, next[idx].qty + qty) };
      } else {
        next.push({ productId: product._id, qty, variant: chosenVariant, product });
      }
      syncToServer(next);
      return next;
    });
    addToast(`Added "${product.title.slice(0, 32)}..." to cart`, 'success');
  };

  const updateQty = (productId, delta) => {
    setItems((prev) => {
      const next = prev
        .map((i) => (i.productId === productId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0 && i.qty <= 10);
      syncToServer(next);
      return next;
    });
  };

  const removeFromCart = (productId) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.productId !== productId);
      syncToServer(next);
      return next;
    });
    addToast('Item removed from cart.');
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
    syncToServer([]);
  };

  const mrpTotal = items.reduce((s, i) => s + (i.product?.mrp || 0) * i.qty, 0);
  const sellingTotal = items.reduce((s, i) => s + (i.product?.price || 0) * i.qty, 0);
  const productDiscount = mrpTotal - sellingTotal;
  const deliveryFee = sellingTotal === 0 || sellingTotal >= 499 ? 0 : 49;
  const couponDiscount = coupon ? Math.min(coupon.discount, sellingTotal) : 0;
  const finalAmount = Math.max(0, sellingTotal - couponDiscount + deliveryFee);
  const itemCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        mrpTotal,
        sellingTotal,
        productDiscount,
        deliveryFee,
        coupon,
        setCoupon,
        couponDiscount,
        finalAmount,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
