import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Order, OrderItem, SavedAddress, UserProfile, DeliverySlot, UnavailablePreference } from '../types';
import { loadFromStorage, saveToStorage, removeFromStorage } from '../services/storage';
import { sha256Hex } from '../services/hash';
import { DELIVERY_FEE } from '../data/constants';
import { DEMO_CLIENT_EMAIL, DEMO_CLIENT_PASSWORD_SHA256 } from '../data/demoAccounts';
import { getProductById } from '../data/products';
import { getShopById } from '../data/shops';

interface RegisteredUserRecord {
  profile: UserProfile;
  passwordHash: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  register: (data: { firstName: string; lastName: string; email: string; phone: string; password: string }) => Promise<{ ok: boolean; message?: string }>;
  resetDemoOrder: () => void;
  loginDemo: () => void;
  logout: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  orders: Order[];
  placeOrder: (payload: {
    customer: { firstName: string; lastName: string; phone: string; email: string };
    address: { line1: string; line2?: string; postalCode: string; city: string };
    slot: DeliverySlot;
    instructions?: string;
    unavailablePreference: UnavailablePreference;
    items: { productId: string; quantity: number }[];
  }) => Order | null;
  getOrderById: (id: string) => Order | undefined;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  reorderItems: (orderId: string) => { productId: string; quantity: number }[];
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function pickupCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

const DEMO_USER: UserProfile = {
  firstName: 'Aminata',
  lastName: 'Diallo',
  email: 'aminata.demo@kwata.fr',
  phone: '06 00 00 00 00',
  addresses: [
    {
      id: 'addr_demo_1',
      label: 'Domicile',
      line1: '12 rue de la Madeleine',
      postalCode: '69007',
      city: 'Lyon',
    },
  ],
};

function seedDemoOrders(): Order[] {
  const bobolo = getProductById('p-bobolo');
  const plantain = getProductById('p-plantain-mur');
  const bissap = getProductById('p-bissap');
  const shop1 = getShopById('maison-manioc');
  const shop2 = getShopById('soleil-dafrique');
  const shop3 = getShopById('chez-aissatou');
  const items: OrderItem[] = [
    { productId: 'p-bobolo', name: bobolo?.name || 'Bobolo', price: bobolo?.price || 3.5, quantity: 2, image: bobolo?.image || '', shopName: shop1?.name || 'Maison Manioc' },
    { productId: 'p-plantain-mur', name: plantain?.name || 'Plantain mûr', price: plantain?.price || 2.99, quantity: 1, image: plantain?.image || '', shopName: shop2?.name || 'Soleil d’Afrique' },
    { productId: 'p-bissap', name: bissap?.name || 'Jus de bissap', price: bissap?.price || 3, quantity: 2, image: bissap?.image || '', shopName: shop3?.name || 'Chez Aïssatou' },
  ];
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return [
    {
      id: 'KW-2026-001',
      createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      status: 'delivering',
      items,
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total: subtotal + DELIVERY_FEE,
      customer: { firstName: 'Aminata', lastName: 'Diallo', phone: '06 00 00 00 00', email: 'aminata.demo@kwata.fr' },
      address: { line1: '12 rue de la Madeleine', postalCode: '69007', city: 'Lyon' },
      slot: { id: 'lun-ven-18-21', label: 'Lundi au vendredi — 18 h à 21 h', day: 'Lundi au vendredi', time: '18 h – 21 h' },
      instructions: 'Laisser au gardien si absent.',
      unavailablePreference: 'replace',
      pickupCode: '4281',
      isDemo: true,
    },
  ];
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => loadFromStorage<UserProfile | null>('user', null));
  const [orders, setOrders] = useState<Order[]>(() => loadFromStorage<Order[]>('orders', []));

  useEffect(() => { saveToStorage('user', user); }, [user]);
  useEffect(() => { saveToStorage('orders', orders); }, [orders]);

  // Synchronisation entre onglets du même navigateur : ex. le livreur valide
  // le QR/code dans un onglet, le suivi client se met à jour dans l'autre.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      try {
        if (e.key === 'kwata_orders') {
          setOrders(e.newValue ? (JSON.parse(e.newValue) as Order[]) : []);
        } else if (e.key === 'kwata_user') {
          setUser(e.newValue ? (JSON.parse(e.newValue) as UserProfile) : null);
        }
      } catch {
        // ignore les valeurs illisibles
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const activateDemoClient = () => {
    setUser(DEMO_USER);
    setOrders((prev) => {
      if (prev.length > 0) return prev;
      const seeded = seedDemoOrders();
      saveToStorage('orders', seeded);
      return seeded;
    });
  };

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return { ok: false, message: 'Veuillez saisir votre adresse e-mail.' };
    if (!password) return { ok: false, message: 'Veuillez saisir votre mot de passe.' };
    const hash = await sha256Hex(password).catch(() => '');

    if (cleanEmail === DEMO_CLIENT_EMAIL.toLowerCase()) {
      if (hash !== DEMO_CLIENT_PASSWORD_SHA256) {
        return { ok: false, message: 'Mot de passe incorrect pour le compte utilisateur démo.' };
      }
      activateDemoClient();
      return { ok: true };
    }

    const registered = loadFromStorage<RegisteredUserRecord[]>('demo_registered_users', []);
    const found = registered.find((r) => r.profile.email.toLowerCase() === cleanEmail);
    if (!found) {
      return { ok: false, message: 'Aucun compte trouvé avec ces identifiants (démo). Créez un compte ou utilisez le compte démo.' };
    }
    if (hash !== found.passwordHash) {
      return { ok: false, message: 'Mot de passe incorrect.' };
    }
    setUser(found.profile);
    return { ok: true };
  };

  const register = async (data: { firstName: string; lastName: string; email: string; phone: string; password: string }) => {
    const cleanEmail = data.email.trim().toLowerCase();
    if (!cleanEmail || !data.firstName.trim()) {
      return { ok: false, message: 'Veuillez renseigner au moins votre prénom et votre e-mail.' };
    }
    if (data.password.length < 4) {
      return { ok: false, message: 'Mot de passe trop court (4 caractères minimum, démo).' };
    }
    if (cleanEmail === DEMO_CLIENT_EMAIL.toLowerCase()) {
      return { ok: false, message: 'Cet e-mail appartient au compte utilisateur démo. Connectez-vous.' };
    }
    const registered = loadFromStorage<RegisteredUserRecord[]>('demo_registered_users', []);
    if (registered.some((r) => r.profile.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'Un compte existe déjà avec cet e-mail (démo). Connectez-vous.' };
    }
    const profile: UserProfile = {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: cleanEmail,
      phone: data.phone.trim(),
      addresses: [],
    };
    const record: RegisteredUserRecord = { profile, passwordHash: await sha256Hex(data.password) };
    saveToStorage('demo_registered_users', [...registered, record]);
    setUser(profile);
    return { ok: true };
  };

  const loginDemo = () => {
    activateDemoClient();
  };

  // Remet la commande démo d'Aminata en cours (en livraison) pour retester la validation livreur (code/QR).
  const resetDemoOrder = () => {
    const seeded = seedDemoOrders();
    setOrders(seeded);
    saveToStorage('orders', seeded);
    removeFromStorage('courier_app_jobs');
  };

  const logout = () => {
    setUser(null);
    removeFromStorage('user');
    // keep orders in storage for demo continuity? remove for privacy
    // We'll keep orders but user is logged out; they remain in localStorage.
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const addAddress = (address: Omit<SavedAddress, 'id'>) => {
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, addresses: [...prev.addresses, { ...address, id: uid('addr') }] };
    });
  };

  const removeAddress = (id: string) => {
    setUser((prev) => (prev ? { ...prev, addresses: prev.addresses.filter((a) => a.id !== id) } : prev));
  };

  const placeOrder: AuthContextValue['placeOrder'] = (payload) => {
    const items: OrderItem[] = payload.items
      .map((i) => {
        const p = getProductById(i.productId);
        if (!p) return null;
        const shop = getShopById(p.shopId);
        return {
          productId: p.id,
          name: p.name,
          price: p.price,
          quantity: i.quantity,
          image: p.image,
          shopName: shop?.name || 'Boutique',
        };
      })
      .filter(Boolean) as OrderItem[];

    if (items.length === 0) return null;
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const order: Order = {
      id: `KW-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`,
      createdAt: new Date().toISOString(),
      status: 'received',
      items,
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total: subtotal + DELIVERY_FEE,
      customer: payload.customer,
      address: payload.address,
      slot: payload.slot,
      instructions: payload.instructions,
      unavailablePreference: payload.unavailablePreference,
      pickupCode: pickupCode(),
      isDemo: true,
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  };

  const getOrderById = (id: string) => orders.find((o) => o.id === id);

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const reorderItems = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return [];
    return order.items
      .filter((i) => {
        const p = getProductById(i.productId);
        return p && p.inStock;
      })
      .map((i) => ({ productId: i.productId, quantity: i.quantity }));
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      login,
      register,
      loginDemo,
      resetDemoOrder,
      logout,
      updateProfile,
      addAddress,
      removeAddress,
      orders,
      placeOrder,
      getOrderById,
      updateOrderStatus,
      reorderItems,
    }),
    [user, orders]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
