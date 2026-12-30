import { useMemo, useState } from 'react';
import { Store, Package, CheckCircle2, AlertTriangle, Clock, ChevronRight, ShoppingBag, ToggleLeft, ToggleRight } from 'lucide-react';
import { products as initialProducts } from '../data/products';
import { shops } from '../data/shops';
import { formatPrice } from '../services/format';
import { loadFromStorage, saveToStorage } from '../services/storage';

type MerchantOrderStatus = 'new' | 'accepted' | 'preparing' | 'ready' | 'issue';

interface MerchantOrder {
  id: string;
  customer: string;
  slot: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: MerchantOrderStatus;
  note?: string;
  createdAt: string;
}

const seedOrders: MerchantOrder[] = [
  {
    id: 'KW-2026-101',
    customer: 'A. Diallo',
    slot: 'Aujourd’hui — 18 h à 21 h',
    items: [
      { name: 'Bobolo', qty: 2, price: 3.5 },
      { name: 'Feuilles de ndolé', qty: 1, price: 5.5 },
      { name: 'Jus de bissap', qty: 2, price: 3.0 },
    ],
    total: 18.5,
    status: 'new',
    note: 'Laisser au gardien si absent.',
    createdAt: 'Il y a 10 min',
  },
  {
    id: 'KW-2026-102',
    customer: 'M. Traoré',
    slot: 'Aujourd’hui — 18 h à 21 h',
    items: [
      { name: 'Plantain mûr', qty: 2, price: 2.99 },
      { name: 'Mélange d\'épices africaines', qty: 1, price: 4.9 },
    ],
    total: 10.88,
    status: 'accepted',
    createdAt: 'Il y a 35 min',
  },
  {
    id: 'KW-2026-098',
    customer: 'S. Kouamé',
    slot: 'Hier — 18 h à 21 h',
    items: [
      { name: 'Attiéké', qty: 1, price: 4.5 },
      { name: 'Jus de gingembre', qty: 2, price: 3.2 },
    ],
    total: 10.9,
    status: 'ready',
    createdAt: 'Hier',
  },
];

export function MerchantPage() {
  const shop = shops[0]; // demo: Maison/Saveurs context shown as generic
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'history'>('orders');
  const [orders, setOrders] = useState<MerchantOrder[]>(() => loadFromStorage<MerchantOrder[]>('merchant_orders', seedOrders));
  const [availability, setAvailability] = useState<Record<string, boolean>>(() => {
    const saved = loadFromStorage<Record<string, boolean>>('merchant_availability', {});
    const base: Record<string, boolean> = {};
    initialProducts.forEach((p) => { base[p.id] = saved[p.id] ?? p.inStock; });
    return base;
  });
  const [message, setMessage] = useState('');

  const persistOrders = (next: MerchantOrder[]) => { setOrders(next); saveToStorage('merchant_orders', next); };
  const persistAvailability = (next: Record<string, boolean>) => { setAvailability(next); saveToStorage('merchant_availability', next); };

  const newOrders = orders.filter((o) => o.status === 'new' || o.status === 'accepted' || o.status === 'preparing' || o.status === 'issue');
  const pastOrders = orders.filter((o) => o.status === 'ready');

  const stats = useMemo(() => ({
    toPrepare: orders.filter((o) => o.status === 'new' || o.status === 'accepted' || o.status === 'preparing').length,
    issues: orders.filter((o) => o.status === 'issue').length,
    ready: orders.filter((o) => o.status === 'ready').length,
  }), [orders]);

  const updateOrder = (id: string, patch: Partial<MerchantOrder>) => {
    persistOrders(orders.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const acceptOrder = (id: string) => { updateOrder(id, { status: 'preparing' }); flash('Commande acceptée.'); };
  const markReady = (id: string) => { updateOrder(id, { status: 'ready' }); flash('Commande marquée comme prête.'); };
  const reportIssue = (id: string) => { updateOrder(id, { status: 'issue', note: (orders.find(o=>o.id===id)?.note ? orders.find(o=>o.id===id)?.note + ' ' : '') + 'Produit manquant signalé.' }); flash('Produit manquant signalé.'); };

  const flash = (msg: string) => { setMessage(msg); window.setTimeout(() => setMessage(''), 2000); };

  const statusLabel = (s: MerchantOrderStatus) => {
    const map = {
      new: { label: 'Nouvelle', cls: 'bg-plantain/20 text-leaf' },
      accepted: { label: 'Acceptée', cls: 'bg-blue-100 text-blue-800' },
      preparing: { label: 'En préparation', cls: 'bg-amber-100 text-amber-800' },
      ready: { label: 'Prête', cls: 'bg-emerald-100 text-emerald-800' },
      issue: { label: 'Produit manquant', cls: 'bg-bissap/10 text-bissap' },
    } as const;
    return map[s];
  };

  const shopProducts = initialProducts.slice(0, 8); // demo subset

  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-leaf text-white weave-pattern-dark">
        <div className="container-page py-10">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-plantain">Espace commerçant (démo)</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold">Tableau de bord boutique</h1>
          <p className="mt-2 text-white/75 max-w-2xl">Gérez vos commandes en quelques gestes. Interface de démonstration pour les commerçants partenaires.</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <Store className="h-4 w-4 text-plantain" />
            <span>{shop.name} — <span className="text-white/70">vue démo</span></span>
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        {message && <div className="mb-5 rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-800">{message}</div>}

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm text-ink/60">À préparer</p>
            <p className="mt-2 font-heading text-3xl font-bold text-leaf">{stats.toPrepare}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/60">Signalements</p>
            <p className="mt-2 font-heading text-3xl font-bold text-bissap">{stats.issues}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/60">Prêtes / terminées</p>
            <p className="mt-2 font-heading text-3xl font-bold text-emerald-700">{stats.ready}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 rounded-full bg-white p-1 border border-leaf/10 w-full sm:w-fit">
          {[
            { id: 'orders', label: 'Commandes' },
            { id: 'products', label: 'Mes produits' },
            { id: 'history', label: 'Historique' },
          ].map((t) => (
            <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${activeTab === t.id ? 'bg-leaf text-white' : 'text-leaf/70 hover:text-leaf'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'orders' && (
          <div className="mt-6 space-y-4">
            {newOrders.length === 0 && (
              <div className="card p-10 text-center text-ink/60">Aucune commande en cours.</div>
            )}
            {newOrders.map((o) => {
              const st = statusLabel(o.status);
              return (
                <div key={o.id} className="card p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-heading text-lg font-bold text-leaf">{o.id}</p>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${st.cls}`}>{st.label}</span>
                      </div>
                      <p className="mt-1 text-sm text-ink/65">{o.customer} • {o.slot} • {o.createdAt}</p>
                      {o.note && <p className="mt-2 text-sm text-bissap flex items-center gap-1.5"><AlertTriangle className="h-4 w-4" /> {o.note}</p>}
                    </div>
                    <p className="font-heading text-xl font-bold text-leaf">{formatPrice(o.total)}</p>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {o.items.map((it, idx) => (
                      <li key={idx} className="flex items-center justify-between text-sm text-ink/75">
                        <span><span className="font-medium text-leaf">{it.qty}×</span> {it.name}</span>
                        <span>{formatPrice(it.price * it.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {(o.status === 'new' || o.status === 'issue') && (
                      <button onClick={() => acceptOrder(o.id)} className="btn-primary !py-2.5 !px-5 text-sm">
                        <CheckCircle2 className="h-4 w-4" /> Accepter la commande
                      </button>
                    )}
                    {o.status === 'preparing' && (
                      <button onClick={() => markReady(o.id)} className="btn-secondary !py-2.5 !px-5 text-sm">
                        <Package className="h-4 w-4" /> Panier prêt
                      </button>
                    )}
                    {o.status !== 'ready' && o.status !== 'issue' && (
                      <button onClick={() => reportIssue(o.id)} className="btn-outline !py-2.5 !px-5 text-sm !border-bissap/30 !text-bissap hover:!bg-bissap/5">
                        <AlertTriangle className="h-4 w-4" /> Signaler un produit manquant
                      </button>
                    )}
                    {o.status === 'issue' && (
                      <button onClick={() => markReady(o.id)} className="btn-secondary !py-2.5 !px-5 text-sm">
                        <Package className="h-4 w-4" /> Marquer prêt (partiel)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="mt-6 card overflow-hidden">
            <div className="p-5 border-b border-leaf/10">
              <h2 className="font-heading text-xl font-bold text-leaf">Disponibilité des produits</h2>
              <p className="mt-1 text-sm text-ink/65">Activez ou désactivez un produit en un geste. (Démonstration locale)</p>
            </div>
            <div className="divide-y divide-leaf/5">
              {shopProducts.map((p) => {
                const on = availability[p.id] ?? p.inStock;
                return (
                  <div key={p.id} className="flex items-center justify-between gap-4 p-4 sm:p-5">
                    <div className="flex items-center gap-4 min-w-0">
                      <img src={p.image} alt={p.name} className="h-14 w-14 rounded-xl object-cover bg-[#f3eee8] flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-leaf truncate">{p.name}</p>
                        <p className="text-xs text-ink/55">{formatPrice(p.price)} • {p.unit}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => persistAvailability({ ...availability, [p.id]: !on })}
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${on ? 'bg-emerald-50 text-emerald-700' : 'bg-sand text-leaf/50'}`}
                      aria-pressed={on}
                      aria-label={`${on ? 'Désactiver' : 'Activer'} ${p.name}`}
                    >
                      {on ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                      <span className="hidden sm:inline">{on ? 'Disponible' : 'Indisponible'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="mt-6 space-y-4">
            {pastOrders.length === 0 ? (
              <div className="card p-10 text-center text-ink/60">Aucune commande passée pour le moment.</div>
            ) : (
              pastOrders.map((o) => {
                const st = statusLabel(o.status);
                return (
                  <div key={o.id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-leaf">{o.id}</p>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${st.cls}`}>{st.label}</span>
                      </div>
                      <p className="mt-1 text-sm text-ink/65">{o.customer} • {o.createdAt} • {o.items.length} article(s)</p>
                    </div>
                    <p className="font-heading text-lg font-bold text-leaf">{formatPrice(o.total)}</p>
                  </div>
                );
              })
            )}
          </div>
        )}

        <p className="mt-8 text-xs text-leaf/50">
          Espace commerçant de démonstration. Les actions sont simulées localement et ne modifient pas de vraie commande.
        </p>
      </div>
    </div>
  );
}
