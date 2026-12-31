import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Package,
  Store,
  Settings as SettingsIcon,
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Lock,
  LogOut,
  Bike,
  Users,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { products, getProductById } from '../data/products';
import { shops, getShopById } from '../data/shops';
import { getProductsByShop } from '../data/products';
import { getCategoryById } from '../data/categories';
import { formatPrice, formatDate } from '../services/format';
import { DELIVERY_FEE, MIN_ORDER, DELIVERY_SLOTS, PILOT_ZONE, CONTACT } from '../data/constants';
import { loadFromStorage, saveToStorage } from '../services/storage';
import {
  checkAdminCredentials,
  isAdminAuthenticated,
  setAdminAuthenticated,
  clearAdminAuthenticated,
} from '../services/adminAuth';
import { ADMIN_DEMO_USERNAME } from '../data/adminConfig';
import type { Order, OrderItem, OrderStatus } from '../types';

type Tab = 'overview' | 'orders' | 'catalog' | 'deliveries' | 'customers' | 'settings';

interface CourierDeliveryItem {
  id: string;
  pickup: string;
  pickupAddress: string;
  customer: string;
  address: string;
  slot: string;
  itemsCount: number;
  total: number;
  code: string;
  status: 'to_pickup' | 'picked_up' | 'delivered';
  phone: string;
}

const SEED_DELIVERIES: CourierDeliveryItem[] = [
  { id: 'KW-2026-101', pickup: 'Saveurs du Quartier', pickupAddress: '12 rue de la Demo, 69007 Lyon', customer: 'A. Diallo', address: '12 rue de la Madeleine, 69007 Lyon', slot: '18 h – 21 h', itemsCount: 3, total: 24.4, code: '4281', status: 'to_pickup', phone: '06 00 00 00 01' },
  { id: 'KW-2026-102', pickup: 'Soleil d’Afrique', pickupAddress: '44 cours de la Demo, 69007 Lyon', customer: 'M. Traoré', address: '8 avenue Jean Jaurès, 69007 Lyon', slot: '18 h – 21 h', itemsCount: 2, total: 16.78, code: '7350', status: 'to_pickup', phone: '06 00 00 00 02' },
  { id: 'KW-2026-099', pickup: 'Maison Manioc', pickupAddress: '28 avenue de la Demo, 69003 Lyon', customer: 'S. Kouamé', address: '3 rue Garibaldi, 69003 Lyon', slot: '18 h – 21 h', itemsCount: 4, total: 31.2, code: '1904', status: 'picked_up', phone: '06 00 00 00 03' },
];

const STATUS_FLOW: OrderStatus[] = ['received', 'preparing', 'ready', 'delivering', 'delivered'];

const STATUS_LABELS: Record<OrderStatus, { label: string; className: string }> = {
  received: { label: 'Commande reçue', className: 'bg-plantain/20 text-leaf' },
  preparing: { label: 'En préparation', className: 'bg-amber-100 text-amber-800' },
  ready: { label: 'Panier prêt', className: 'bg-blue-100 text-blue-800' },
  delivering: { label: 'En livraison', className: 'bg-purple-100 text-purple-800' },
  delivered: { label: 'Livrée', className: 'bg-emerald-100 text-emerald-800' },
};

function seedItem(productId: string, quantity: number): OrderItem {
  const p = getProductById(productId);
  const shop = p ? getShopById(p.shopId) : undefined;
  return {
    productId,
    name: p?.name || productId,
    price: p?.price || 0,
    quantity,
    image: p?.image || '',
    shopName: shop?.name || 'Boutique',
  };
}

function makeSeedOrder(
  id: string,
  daysAgo: number,
  status: OrderStatus,
  items: [string, number][],
  customer: string,
  code: string
): Order {
  const orderItems = items.map(([pid, qty]) => seedItem(pid, qty));
  const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
  return {
    id,
    createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
    status,
    items: orderItems,
    subtotal,
    deliveryFee: DELIVERY_FEE,
    total: subtotal + DELIVERY_FEE,
    customer: { firstName: customer.split(' ')[0] || customer, lastName: customer.split(' ').slice(1).join(' ') || '', phone: '06 00 00 00 00', email: 'client.demo@kwata.fr' },
    address: { line1: '12 rue de la Madeleine', postalCode: '69007', city: 'Lyon' },
    slot: { id: 'lun-ven-18-21', label: 'Lundi au vendredi — 18 h à 21 h', day: 'Lundi au vendredi', time: '18 h – 21 h' },
    unavailablePreference: 'replace',
    pickupCode: code,
    isDemo: true,
  };
}

const SEED_ORDERS: Order[] = [
  makeSeedOrder('KW-2026-001', 0, 'received', [['p-plantain-mur', 2], ['p-epices-africaines', 1]], 'M. Traoré', '7350'),
  makeSeedOrder('KW-2026-002', 0, 'preparing', [['p-attieke', 1], ['p-feuilles-ndole', 1], ['p-huile-palme', 1]], 'A. Diallo', '4281'),
  makeSeedOrder('KW-2026-003', 1, 'delivering', [['p-miondo', 1], ['p-gingembre', 2], ['p-haricots-rouges', 1]], 'S. Kouamé', '1904'),
  makeSeedOrder('KW-2026-004', 2, 'delivered', [['p-bobolo', 2], ['p-plantain-mur', 1], ['p-bissap', 2]], 'A. Diallo', '4281'),
];

interface AdminSettings {
  status: string;
  supportEmail: string;
  announcement: string;
}

const DEFAULT_SETTINGS: AdminSettings = {
  status: 'open',
  supportEmail: CONTACT.email,
  announcement: 'Pilote en cours — secteur Guillotière, Lyon.',
};

export function AdminPage() {
  const { orders: authOrders, updateOrderStatus, user } = useAuth();
  const [authenticated, setAuthenticated] = useState<boolean>(() => isAdminAuthenticated());
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [tab, setTab] = useState<Tab>('overview');
  const [orders, setOrders] = useState<Order[]>(() => (authOrders.length > 0 ? authOrders : SEED_ORDERS));
  const [settings, setSettings] = useState<AdminSettings>(() => loadFromStorage<AdminSettings>('admin_settings', DEFAULT_SETTINGS));
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [advancedMessage, setAdvancedMessage] = useState('');
  const [productOverrides, setProductOverrides] = useState<Record<string, boolean>>(() =>
    loadFromStorage<Record<string, boolean>>('admin_product_overrides', {})
  );
  const [deliveries] = useState<CourierDeliveryItem[]>(() =>
    loadFromStorage<CourierDeliveryItem[]>('courier_deliveries', SEED_DELIVERIES)
  );

  const isRealOrder = (id: string) => authOrders.some((o) => o.id === id);

  const effectiveProducts = useMemo(
    () =>
      products.map((p) => ({
        ...p,
        inStock: productOverrides[p.id] ?? p.inStock,
      })),
    [productOverrides]
  );

  const toggleProduct = (productId: string, next: boolean) => {
    const nextOverrides = { ...productOverrides, [productId]: next };
    setProductOverrides(nextOverrides);
    saveToStorage('admin_product_overrides', nextOverrides);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    const ok = await checkAdminCredentials(loginUsername, loginPassword);
    setLoginLoading(false);
    if (!ok) {
      setLoginError('Pseudo ou mot de passe incorrect (démo).');
      return;
    }
    setAdminAuthenticated();
    setAuthenticated(true);
    setLoginPassword('');
  };

  const handleLogout = () => {
    clearAdminAuthenticated();
    setAuthenticated(false);
    setLoginPassword('');
    setLoginError('');
  };

  const stats = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + o.total, 0);
    const pending = orders.filter((o) => o.status !== 'delivered').length;
    const outOfStock = effectiveProducts.filter((p) => !p.inStock).length;
    return {
      totalOrders: orders.length,
      revenue,
      pending,
      outOfStock,
      productsCount: products.length,
      shopsCount: shops.length,
    };
  }, [orders, effectiveProducts]);

  const customers = useMemo(() => {
    const map = new Map<string, { name: string; email: string; phone: string; ordersCount: number; totalSpent: number }>();
    for (const o of orders) {
      const key = o.customer.email || `${o.customer.firstName} ${o.customer.lastName}`;
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += o.total;
      } else {
        map.set(key, {
          name: `${o.customer.firstName} ${o.customer.lastName}`.trim(),
          email: o.customer.email,
          phone: o.customer.phone,
          ordersCount: 1,
          totalSpent: o.total,
        });
      }
    }
    if (user && user.email && !map.has(user.email)) {
      map.set(user.email, {
        name: `${user.firstName} ${user.lastName}`.trim() || 'Client démo',
        email: user.email,
        phone: user.phone || '—',
        ordersCount: 0,
        totalSpent: 0,
      });
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders, user]);

  const statusCounts = useMemo(() => {
    return STATUS_FLOW.map((status) => ({
      status,
      label: STATUS_LABELS[status].label,
      count: orders.filter((o) => o.status === status).length,
    }));
  }, [orders]);
  const maxStatusCount = Math.max(1, ...statusCounts.map((s) => s.count));

  const advanceOrder = (order: Order) => {
    const idx = STATUS_FLOW.indexOf(order.status);
    const next = STATUS_FLOW[idx + 1];
    if (!next) return;
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: next } : o)));
    if (isRealOrder(order.id)) updateOrderStatus(order.id, next);
    setAdvancedMessage(`Commande ${order.id} : statut « ${STATUS_LABELS[next].label} » (démo).`);
    window.setTimeout(() => setAdvancedMessage(''), 2500);
  };

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveToStorage('admin_settings', settings);
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2500);
  };

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
    { id: 'orders', label: 'Commandes', icon: Package },
    { id: 'catalog', label: 'Boutiques & catalogue', icon: Store },
    { id: 'deliveries', label: 'Livraisons', icon: Bike },
    { id: 'customers', label: 'Clients', icon: Users },
    { id: 'settings', label: 'Paramètres pilote', icon: SettingsIcon },
  ];

  if (!authenticated) {
    return (
      <div className="bg-sand min-h-screen flex items-center">
        <div className="container-page py-12 sm:py-16">
          <div className="mx-auto max-w-md">
            <div className="card p-6 sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf text-plantain">
                <Lock className="h-7 w-7" />
              </div>
              <h1 className="mt-5 text-center font-heading text-2xl font-extrabold text-leaf">Panel admin Kwata</h1>
              <p className="mt-2 text-center text-sm text-ink/65">
                Connexion démonstration réservée à l’équipe du pilote.
              </p>
              <div className="mt-5 rounded-2xl border border-plantain/30 bg-plantain/10 p-3 text-xs text-leaf">
                Démo statique : cette protection n’est pas une vraie sécurité. Le vrai accès sera géré par Supabase Auth avec des rôles.
              </div>
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="label-field" htmlFor="admin-username">Pseudo</label>
                  <input
                    id="admin-username"
                    className="input-field"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div>
                  <label className="label-field" htmlFor="admin-password">Mot de passe</label>
                  <input
                    id="admin-password"
                    type="password"
                    className="input-field"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                {loginError && (
                  <div className="rounded-2xl bg-bissap/5 border border-bissap/15 p-3 text-sm text-bissap">{loginError}</div>
                )}
                <button type="submit" disabled={loginLoading} className="btn-primary w-full">
                  <Lock className="h-4 w-4" />
                  {loginLoading ? 'Vérification…' : 'Se connecter à l’admin (démo)'}
                </button>
              </form>
              <Link to="/" className="mt-5 block text-center text-sm font-medium text-leaf/60 hover:text-leaf">
                ← Retour à l’accueil
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      {/* Header */}
      <div className="bg-leaf text-white weave-pattern-dark">
        <div className="container-page py-10 sm:py-12">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-plantain">
            <ShieldCheck className="h-4 w-4" />
            Espace administrateur — démonstration
          </p>
          <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-extrabold">Panel admin Kwata</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Vue d’ensemble du pilote : commandes, boutiques partenaires et catalogue. Aucune donnée réelle — tout est simulé localement, sans backend.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/commercant" className="btn-secondary !bg-plantain !text-leaf !py-2.5 text-sm">Espace commerçant</Link>
            <Link to="/livreur" className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors">Espace livreur</Link>
            <Link to="/compte" className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors">Espace client</Link>
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors">
              <LogOut className="h-4 w-4" /> Se déconnecter ({ADMIN_DEMO_USERNAME})
            </button>
          </div>
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        {advancedMessage && (
          <div className="mb-5 rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-800">{advancedMessage}</div>
        )}

        {/* KPI */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm text-ink/60"><ShoppingBag className="h-4 w-4 text-bissap" /> Commandes (démo)</p>
            <p className="mt-2 font-heading text-3xl font-bold text-leaf">{stats.totalOrders}</p>
            <p className="mt-1 text-xs text-leaf/55">{stats.pending} en cours</p>
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm text-ink/60"><TrendingUp className="h-4 w-4 text-bissap" /> Volume de commandes</p>
            <p className="mt-2 font-heading text-3xl font-bold text-leaf">{formatPrice(stats.revenue)}</p>
            <p className="mt-1 text-xs text-leaf/55">Montants de démonstration uniquement</p>
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm text-ink/60"><Store className="h-4 w-4 text-bissap" /> Boutiques partenaires</p>
            <p className="mt-2 font-heading text-3xl font-bold text-leaf">{stats.shopsCount}</p>
            <p className="mt-1 text-xs text-leaf/55">Pilote Guillotière, Lyon</p>
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm text-ink/60"><Package className="h-4 w-4 text-bissap" /> Catalogue</p>
            <p className="mt-2 font-heading text-3xl font-bold text-leaf">{stats.productsCount}</p>
            <p className="mt-1 text-xs text-leaf/55">{stats.outOfStock} produit(s) indisponible(s)</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-plantain/30 bg-plantain/10 p-4 text-sm text-leaf">
          <span className="font-semibold">Mode démo :</span> session admin de démonstration (pseudo <span className="font-semibold">{ADMIN_DEMO_USERNAME}</span>) — ce n’est pas une vraie protection sur un site statique. Les données sont lues sur cet appareil (ou des exemples). La version réelle utilisera Supabase Auth avec des rôles sécurisés (admin, commerçant, livreur).
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 overflow-x-auto rounded-full bg-white p-1 border border-leaf/10 w-full sm:w-fit">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${tab === t.id ? 'bg-leaf text-white' : 'text-leaf/70 hover:text-leaf'}`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === 'overview' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf">Commandes par statut</h2>
              <div className="mt-5 space-y-4">
                {statusCounts.map((s) => (
                  <div key={s.status}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/75">{s.label}</span>
                      <span className="font-semibold text-leaf">{s.count}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-leaf/10">
                      <div
                        className="h-full rounded-full bg-plantain transition-all duration-500"
                        style={{ width: `${Math.max(s.count > 0 ? 8 : 0, (s.count / maxStatusCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-bold text-leaf">Dernières commandes</h2>
                <button onClick={() => setTab('orders')} className="text-sm font-semibold text-bissap hover:underline">Tout voir</button>
              </div>
              <ul className="mt-5 space-y-3">
                {orders.slice(0, 4).map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3 rounded-2xl border border-leaf/10 p-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-leaf">{o.id}</p>
                      <p className="text-xs text-ink/60 truncate">{o.customer.firstName} {o.customer.lastName} • {formatDate(o.createdAt)}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${STATUS_LABELS[o.status].className}`}>
                      {STATUS_LABELS[o.status].label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {tab === 'orders' && (
          <div className="mt-6 space-y-4">
            {orders.length === 0 && (
              <div className="card p-10 text-center text-ink/60">Aucune commande pour le moment. Passez une commande démo pour la voir ici.</div>
            )}
            {orders.map((o) => (
              <div key={o.id} className="card p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-lg font-bold text-leaf">{o.id}</p>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_LABELS[o.status].className}`}>{STATUS_LABELS[o.status].label}</span>
                      <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-medium text-leaf/60">Démo</span>
                    </div>
                    <p className="mt-1 text-sm text-ink/65">
                      {o.customer.firstName} {o.customer.lastName} • {formatDate(o.createdAt)} • {o.slot.label}
                    </p>
                    <p className="mt-1 text-xs text-leaf/55 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" /> {o.address.line1}, {o.address.postalCode} {o.address.city} • Code : <span className="font-bold text-leaf tracking-widest">{o.pickupCode}</span>
                    </p>
                  </div>
                  <p className="font-heading text-xl font-bold text-leaf">{formatPrice(o.total)}</p>
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-ink/75">
                  {o.items.map((it) => (
                    <li key={it.productId + it.name} className="flex items-center justify-between gap-3">
                      <span><span className="font-medium text-leaf">{it.quantity}×</span> {it.name} <span className="text-leaf/50">({it.shopName})</span></span>
                      <span>{formatPrice(it.price * it.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-3">
                  {o.status !== 'delivered' && o.status !== 'delivering' && (
                    <button onClick={() => advanceOrder(o)} className="btn-primary !py-2.5 !px-5 text-sm">
                      <CheckCircle2 className="h-4 w-4" /> Passer à : {STATUS_LABELS[STATUS_FLOW[STATUS_FLOW.indexOf(o.status) + 1]].label}
                    </button>
                  )}
                  {o.status === 'delivering' && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-plantain/15 border border-plantain/30 px-4 py-2.5 text-sm font-semibold text-leaf">
                      🔒 En attente du code validé par le livreur
                    </span>
                  )}
                  {isRealOrder(o.id) && (
                    <Link to={`/compte/commandes/${o.id}`} className="btn-outline !py-2.5 !px-5 text-sm">
                      Suivi client <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'catalog' && (
          <div className="mt-6 space-y-8">
            <section>
              <h2 className="font-heading text-xl font-bold text-leaf">Boutiques du pilote</h2>
              <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {shops.map((shop) => (
                  <div key={shop.id} className="card overflow-hidden flex flex-col">
                    <img src={shop.image} alt={shop.name} className="h-36 w-full object-cover bg-[#f3eee8]" loading="lazy" />
                    <div className="p-4 flex flex-1 flex-col">
                      <p className="font-heading font-bold text-leaf">{shop.name}</p>
                      <p className="text-xs text-leaf/60 mt-1 flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{shop.quartier}</p>
                      <p className="mt-2 text-sm text-ink/65">{getProductsByShop(shop.id).length} produit(s) au catalogue démo</p>
                      <div className="mt-4 flex gap-2">
                        <Link to={`/boutiques/${shop.id}`} className="btn-outline !py-2 !px-4 text-xs">Voir la boutique</Link>
                        <Link to="/commercant" className="btn-ghost !py-2 !px-3 text-xs">Gérer (démo)</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card overflow-hidden">
              <div className="p-5 border-b border-leaf/10">
                <h2 className="font-heading text-xl font-bold text-leaf">Catalogue démo — disponibilité</h2>
                <p className="mt-1 text-sm text-ink/65">Activez ou masquez un produit en un geste. En démo, ce réglage est enregistré sur cet appareil ; en production, il sera synchronisé avec le stock réel de la boutique.</p>
              </div>
              <div className="divide-y divide-leaf/5">
                {effectiveProducts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={p.image} alt={p.name} className="h-12 w-12 rounded-xl object-cover bg-[#f3eee8] flex-shrink-0" loading="lazy" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-leaf truncate">{p.name}</p>
                        <p className="text-xs text-ink/55 truncate">
                          {getCategoryById(p.categoryId)?.name || 'Catégorie'} • {getShopById(p.shopId)?.name || 'Boutique'} • {formatPrice(p.price)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`hidden sm:inline rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${p.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-bissap/10 text-bissap'}`}>
                        {p.inStock ? p.stockLabel : 'Indisponible'}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleProduct(p.id, !p.inStock)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${p.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-sand text-leaf/50'}`}
                        aria-pressed={p.inStock}
                        aria-label={`${p.inStock ? 'Rendre indisponible' : 'Rendre disponible'} : ${p.name}`}
                      >
                        {p.inStock ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                        <span className="hidden md:inline">{p.inStock ? 'Disponible' : 'Masqué'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === 'deliveries' && (
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="card p-4">
                <p className="text-sm text-ink/60">À récupérer</p>
                <p className="mt-1 font-heading text-2xl font-bold text-leaf">{deliveries.filter((d) => d.status === 'to_pickup').length}</p>
              </div>
              <div className="card p-4">
                <p className="text-sm text-ink/60">En cours</p>
                <p className="mt-1 font-heading text-2xl font-bold text-leaf">{deliveries.filter((d) => d.status === 'picked_up').length}</p>
              </div>
              <div className="card p-4">
                <p className="text-sm text-ink/60">Livrées</p>
                <p className="mt-1 font-heading text-2xl font-bold text-emerald-700">{deliveries.filter((d) => d.status === 'delivered').length}</p>
              </div>
            </div>
            {deliveries.map((d) => (
              <div key={d.id} className="card p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-lg font-bold text-leaf">{d.id}</p>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${d.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' : d.status === 'picked_up' ? 'bg-blue-100 text-blue-800' : 'bg-plantain/20 text-leaf'}`}>
                        {d.status === 'delivered' ? 'Livrée' : d.status === 'picked_up' ? 'En cours' : 'À récupérer'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-ink/70">
                      <span className="font-medium text-leaf">{d.pickup}</span> → <span className="font-medium text-leaf">{d.customer}</span> • {d.slot} • {d.itemsCount} article(s)
                    </p>
                    <p className="mt-1 text-xs text-leaf/55">Récupération : {d.pickupAddress} • Livraison : {d.address} • Code : <span className="font-bold text-leaf tracking-widest">{d.code}</span></p>
                  </div>
                  <p className="font-heading text-lg font-bold text-leaf">{formatPrice(d.total)}</p>
                </div>
              </div>
            ))}
            <Link to="/livreur" className="btn-outline inline-flex !py-2.5 text-sm">
              <Bike className="h-4 w-4" /> Ouvrir l’espace livreur <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="text-xs text-leaf/50">Supervision uniquement : les actions « récupérée / livrée » se font dans l’espace livreur (démo).</p>
          </div>
        )}

        {tab === 'customers' && (
          <div className="mt-6 card overflow-hidden">
            <div className="p-5 border-b border-leaf/10">
              <h2 className="font-heading text-xl font-bold text-leaf">Clients (démo)</h2>
              <p className="mt-1 text-sm text-ink/65">Comptes démo et clients des commandes passées sur cet appareil. Aucune donnée réelle.</p>
            </div>
            {customers.length === 0 ? (
              <p className="p-6 text-sm text-ink/60">Aucun client pour le moment.</p>
            ) : (
              <div className="divide-y divide-leaf/5">
                {customers.map((c) => (
                  <div key={c.email || c.name} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5">
                    <div>
                      <p className="font-semibold text-leaf">{c.name}</p>
                      <p className="text-xs text-ink/60">{c.email || '—'} • {c.phone || '—'}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-ink/65">{c.ordersCount} commande(s)</span>
                      <span className="font-semibold text-leaf">{formatPrice(c.totalSpent)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
            <form onSubmit={saveSettings} className="card p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold text-leaf">Paramètres de démonstration</h2>
              <p className="text-sm text-ink/65">Enregistrés uniquement dans ce navigateur (démo). Dans la version réelle, ils seront stockés en base et appliqués au checkout.</p>
              <div>
                <label className="label-field" htmlFor="admin-status">Statut du pilote</label>
                <select id="admin-status" className="input-field" value={settings.status} onChange={(e) => setSettings({ ...settings, status: e.target.value })}>
                  <option value="open">Ouvert — commandes acceptées</option>
                  <option value="paused">En pause temporaire</option>
                </select>
              </div>
              <div>
                <label className="label-field" htmlFor="admin-email">E-mail de support affiché</label>
                <input id="admin-email" className="input-field" value={settings.supportEmail} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} />
              </div>
              <div>
                <label className="label-field" htmlFor="admin-announce">Annonce pilote</label>
                <textarea id="admin-announce" className="input-field min-h-[90px]" value={settings.announcement} onChange={(e) => setSettings({ ...settings, announcement: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary !py-2.5">Enregistrer (démo)</button>
              {settingsSaved && <p className="text-sm text-emerald-700">Paramètres enregistrés localement.</p>}
            </form>

            <div className="space-y-4">
              <div className="card p-6">
                <h3 className="font-heading text-lg font-bold text-leaf flex items-center gap-2"><Clock className="h-5 w-5 text-bissap" /> Règles pilote actuelles</h3>
                <ul className="mt-4 space-y-3 text-sm text-ink/75">
                  <li className="flex justify-between gap-3"><span>Frais de livraison (démo)</span><span className="font-semibold text-leaf">{formatPrice(DELIVERY_FEE)}</span></li>
                  <li className="flex justify-between gap-3"><span>Commande minimum</span><span className="font-semibold text-leaf">{formatPrice(MIN_ORDER)}</span></li>
                  <li className="flex justify-between gap-3"><span>Zone</span><span className="font-semibold text-leaf text-right">{PILOT_ZONE}</span></li>
                  {DELIVERY_SLOTS.map((s) => (
                    <li key={s.id} className="flex justify-between gap-3"><span>{s.day}</span><span className="font-semibold text-leaf">{s.time}</span></li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-leaf text-white p-6 weave-pattern-dark">
                <p className="font-heading text-lg font-bold text-plantain">Prochaine étape : le backend</p>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  Comptes sécurisés, commandes temps réel, stocks, paiements et notifications viendront s’y brancher via Supabase et un prestataire de paiement. Ce panel restera le point de contrôle de l’équipe Kwata.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
