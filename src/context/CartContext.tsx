import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '../types';
import { getProductById } from '../data/products';
import { loadFromStorage, saveToStorage } from '../services/storage';
import { DELIVERY_FEE, MIN_ORDER } from '../data/constants';

interface CartContextValue {
  items: CartItem[];
  addItem: (productId: string, qty?: number) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  minOrder: number;
  meetsMinOrder: boolean;
  amountToMin: number;
  getLineTotal: (productId: string) => number;
  isInCart: (productId: string) => boolean;
  lastAdded: { name: string; at: number } | null;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => loadFromStorage<CartItem[]>('cart', []));
  const [lastAdded, setLastAdded] = useState<{ name: string; at: number } | null>(null);

  useEffect(() => {
    saveToStorage('cart', items);
  }, [items]);

  const addItem = (productId: string, qty = 1) => {
    const product = getProductById(productId);
    if (!product || !product.inStock) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [...prev, { productId, quantity: qty }];
    });
    setLastAdded({ name: product?.name || 'Produit', at: Date.now() });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(99, qty) } : i)));
  };

  const clearCart = () => setItems([]);

  const enriched = useMemo(() => {
    return items
      .map((i) => ({ ...i, product: getProductById(i.productId) as Product | undefined }))
      .filter((i) => i.product);
  }, [items]);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => enriched.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0),
    [enriched]
  );
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;
  const meetsMinOrder = subtotal >= MIN_ORDER || subtotal === 0;
  const amountToMin = Math.max(0, MIN_ORDER - subtotal);

  const getLineTotal = (productId: string) => {
    const item = enriched.find((i) => i.productId === productId);
    return (item?.product?.price || 0) * (item?.quantity || 0);
  };
  const isInCart = (productId: string) => items.some((i) => i.productId === productId);

  const value: CartContextValue = {
    items,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    itemCount,
    subtotal,
    deliveryFee,
    total,
    minOrder: MIN_ORDER,
    meetsMinOrder,
    amountToMin,
    getLineTotal,
    isInCart,
    lastAdded,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
