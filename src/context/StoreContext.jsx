import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { load, save, getOrders, createOrder } from '../api.js';
import { useSession } from '../auth-client.js';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => load(key, initial));
  useEffect(() => save(key, value), [key, value]);
  return [value, setValue];
}

export function StoreProvider({ children }) {
  const [cart, setCart] = usePersisted('shopease.cart', []); // [{id, qty, product}]
  const [wishlist, setWishlist] = usePersisted('shopease.wishlist', []); // [id]
  const [orders, setOrders] = useState(null); // null = loading; loaded from the server
  const [toast, setToast] = useState('');

  // Orders belong to the signed-in user: load on sign-in, clear on sign-out.
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;
  useEffect(() => {
    if (isPending) return;
    if (!userId) { setOrders(null); return; }
    let cancelled = false;
    getOrders().then((o) => !cancelled && setOrders(o)).catch(() => !cancelled && setOrders([]));
    return () => { cancelled = true; };
  }, [userId, isPending]);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 1800);
  }, []);

  const addToCart = useCallback((product, qty = 1) => {
    setCart((c) => {
      const existing = c.find((i) => i.id === product.id);
      const nextQty = Math.min((existing?.qty ?? 0) + qty, product.stock);
      return existing
        ? c.map((i) => (i.id === product.id ? { ...i, qty: nextQty } : i))
        : [...c, { id: product.id, qty: nextQty, product }];
    });
    notify(`Added "${product.name}" to cart`);
  }, [setCart, notify]);

  const setQty = useCallback((id, qty) => {
    setCart((c) =>
      c.flatMap((i) => {
        if (i.id !== id) return [i];
        const q = Math.min(qty, i.product.stock);
        return q <= 0 ? [] : [{ ...i, qty: q }];
      })
    );
  }, [setCart]);

  const removeFromCart = useCallback((id) => setCart((c) => c.filter((i) => i.id !== id)), [setCart]);

  const toggleWishlist = useCallback((id) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), [setWishlist]);

  // Throws on failure (e.g. out of stock) so the checkout page can show the message.
  const placeOrder = useCallback(async (details) => {
    const order = await createOrder({ ...details, items: cart.map((i) => ({ id: i.id, qty: i.qty })) });
    setOrders((o) => [order, ...(o ?? [])]);
    setCart([]);
    return order;
  }, [cart, setCart]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);

  const value = useMemo(
    () => ({ cart, cartCount, cartTotal, wishlist, orders, toast, addToCart, setQty, removeFromCart, toggleWishlist, placeOrder }),
    [cart, cartCount, cartTotal, wishlist, orders, toast, addToCart, setQty, removeFromCart, toggleWishlist, placeOrder]
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
