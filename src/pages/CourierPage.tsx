import { useState } from 'react';
import { Bike, MapPin, Package, CheckCircle2, Clock, Navigation, KeyRound, Phone } from 'lucide-react';
import { formatPrice } from '../services/format';
import { loadFromStorage, saveToStorage } from '../services/storage';

type DeliveryStatus = 'to_pickup' | 'picked_up' | 'delivered';

interface CourierDelivery {
  id: string;
  pickup: string;
  pickupAddress: string;
  customer: string;
  address: string;
  slot: string;
  itemsCount: number;
  total: number;
  code: string;
  status: DeliveryStatus;
  phone: string;
}

const seedDeliveries: CourierDelivery[] = [
  {
    id: 'KW-2026-101',
    pickup: 'Saveurs du Quartier',
    pickupAddress: '12 rue de la Demo, 69007 Lyon',
    customer: 'A. Diallo',
    address: '12 rue de la Madeleine, 69007 Lyon',
    slot: '18 h – 21 h',
    itemsCount: 3,
    total: 24.4,
    code: '4281',
    status: 'to_pickup',
    phone: '06 00 00 00 01',
  },
  {
    id: 'KW-2026-102',
    pickup: 'Soleil d’Afrique',
    pickupAddress: '44 cours de la Demo, 69007 Lyon',
    customer: 'M. Traoré',
    address: '8 avenue Jean Jaurès, 69007 Lyon',
    slot: '18 h – 21 h',
    itemsCount: 2,
    total: 16.78,
    code: '7350',
    status: 'to_pickup',
    phone: '06 00 00 00 02',
  },
  {
    id: 'KW-2026-099',
    pickup: 'Maison Manioc',
    pickupAddress: '28 avenue de la Demo, 69003 Lyon',
    customer: 'S. Kouamé',
    address: '3 rue Garibaldi, 69003 Lyon',
    slot: '18 h – 21 h',
    itemsCount: 4,
    total: 31.2,
    code: '1904',
    status: 'picked_up',
    phone: '06 00 00 00 03',
  },
];

export function CourierPage() {
  const [deliveries, setDeliveries] = useState<CourierDelivery[]>(() => loadFromStorage('courier_deliveries', seedDeliveries));
  const [filter, setFilter] = useState<'all' | DeliveryStatus>('all');

  const persist = (next: CourierDelivery[]) => { setDeliveries(next); saveToStorage('courier_deliveries', next); };

  const updateStatus = (id: string, status: DeliveryStatus) => {
    persist(deliveries.map((d) => (d.id === id ? { ...d, status } : d)));
  };

  const visible = deliveries.filter((d) => filter === 'all' || d.status === filter);
  const toPickup = deliveries.filter((d) => d.status === 'to_pickup').length;
  const inProgress = deliveries.filter((d) => d.status === 'picked_up').length;
  const done = deliveries.filter((d) => d.status === 'delivered').length;

  const statusBadge = (s: DeliveryStatus) => {
    if (s === 'to_pickup') return <span className="rounded-full bg-plantain/20 text-leaf px-2.5 py-1 text-[11px] font-semibold">À récupérer</span>;
    if (s === 'picked_up') return <span className="rounded-full bg-blue-100 text-blue-800 px-2.5 py-1 text-[11px] font-semibold">En cours</span>;
    return <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-1 text-[11px] font-semibold">Livrée</span>;
  };

  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-leaf text-white weave-pattern-dark">
        <div className="container-page py-10">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-plantain">Espace livreur (démo)</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold">Tournée du jour</h1>
          <p className="mt-2 text-white/75 max-w-2xl">Visualisez vos récupérations, suivez vos livraisons et validez chaque remise avec le code client.</p>
        </div>
      </div>

      <div className="container-page py-8">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm text-ink/60 flex items-center gap-2"><Package className="h-4 w-4 text-bissap" /> À récupérer</p>
            <p className="mt-2 font-heading text-3xl font-bold text-leaf">{toPickup}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/60 flex items-center gap-2"><Bike className="h-4 w-4 text-bissap" /> En cours</p>
            <p className="mt-2 font-heading text-3xl font-bold text-leaf">{inProgress}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/60 flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Livrées</p>
            <p className="mt-2 font-heading text-3xl font-bold text-emerald-700">{done}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Toutes' },
            { id: 'to_pickup', label: 'À récupérer' },
            { id: 'picked_up', label: 'En cours' },
            { id: 'delivered', label: 'Livrées' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`rounded-full px-4 py-2 text-sm font-semibold border transition-colors ${filter === f.id ? 'bg-leaf text-white border-leaf' : 'bg-white text-leaf/75 border-leaf/10 hover:border-leaf/30'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {visible.map((d, index) => (
            <div key={d.id} className="card p-5 sm:p-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-leaf text-white text-xs font-bold">{index + 1}</span>
                    <p className="font-heading text-lg font-bold text-leaf">{d.id}</p>
                    {statusBadge(d.status)}
                    <span className="text-xs text-leaf/50 inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {d.slot}</span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-sand p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-leaf/50">Récupération</p>
                      <p className="mt-1 font-semibold text-leaf">{d.pickup}</p>
                      <p className="mt-1 text-sm text-ink/70 flex items-start gap-1.5"><MapPin className="h-4 w-4 text-bissap flex-shrink-0 mt-0.5" />{d.pickupAddress}</p>
                    </div>
                    <div className="rounded-2xl bg-sand p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-leaf/50">Livraison</p>
                      <p className="mt-1 font-semibold text-leaf">{d.customer}</p>
                      <p className="mt-1 text-sm text-ink/70 flex items-start gap-1.5"><Navigation className="h-4 w-4 text-bissap flex-shrink-0 mt-0.5" />{d.address}</p>
                      <p className="mt-1 text-xs text-leaf/55 flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {d.phone} (démo)</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/70">
                    <span>{d.itemsCount} article(s)</span>
                    <span>Total : <span className="font-semibold text-leaf">{formatPrice(d.total)}</span></span>
                    <span className="inline-flex items-center gap-1.5"><KeyRound className="h-4 w-4 text-bissap" /> Code de remise : <span className="font-heading font-bold text-leaf tracking-widest">{d.code}</span></span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 lg:w-56 flex-shrink-0">
                  {d.status === 'to_pickup' && (
                    <button onClick={() => updateStatus(d.id, 'picked_up')} className="btn-primary !py-2.5 !px-4 text-sm w-full">
                      <Package className="h-4 w-4" /> Commande récupérée
                    </button>
                  )}
                  {d.status === 'picked_up' && (
                    <button onClick={() => updateStatus(d.id, 'delivered')} className="btn-secondary !py-2.5 !px-4 text-sm w-full">
                      <CheckCircle2 className="h-4 w-4" /> Livraison effectuée
                    </button>
                  )}
                  {d.status === 'delivered' && (
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3 text-sm text-emerald-800 text-center font-medium">
                      Livraison terminée
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {visible.length === 0 && (
            <div className="card p-10 text-center text-ink/60">Aucune livraison dans cette catégorie.</div>
          )}
        </div>

        <p className="mt-8 text-xs text-leaf/50">
          Espace livreur de démonstration. Données fictives, aucune géolocalisation réelle.
        </p>
      </div>
    </div>
  );
}
