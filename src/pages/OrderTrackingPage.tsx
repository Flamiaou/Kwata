import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, Clock, Package, Bike, Home, ChevronRight, Info, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatDate } from '../services/format';
import { DeliveryMap } from '../components/DeliveryMap';
import { buildDeliveryQrPayload } from '../services/deliveryQr';
import { KwataQrCode } from '../components/KwataQrCode';
import type { OrderStatus } from '../types';

const STEPS: { status: OrderStatus; label: string; description: string; icon: typeof CheckCircle2 }[] = [
  { status: 'received', label: 'Commande reçue', description: 'Votre commande a bien été enregistrée.', icon: CheckCircle2 },
  { status: 'preparing', label: 'Boutique en préparation', description: 'La boutique rassemble vos produits.', icon: Package },
  { status: 'ready', label: 'Panier prêt', description: 'Votre panier est prêt à être récupéré par le livreur.', icon: Clock },
  { status: 'delivering', label: 'En livraison', description: 'Le livreur est en route vers votre adresse.', icon: Bike },
  { status: 'delivered', label: 'Commande livrée', description: 'Votre panier a été remis. Bon appétit !', icon: Home },
];

function statusIndex(status: OrderStatus) {
  return STEPS.findIndex((s) => s.status === status);
}

export function OrderTrackingPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrderById, updateOrderStatus, resetDemoOrder } = useAuth();
  const order = getOrderById(orderId || '');

  if (!order) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-leaf">Commande introuvable</h1>
        <p className="mt-3 text-ink/70">Cette commande n'est pas disponible sur cet appareil.</p>
        <Link to="/compte" className="btn-primary mt-6 inline-flex">Retour à mon compte</Link>
      </div>
    );
  }

  const current = statusIndex(order.status);

  const courierText: Record<OrderStatus, string> = {
    received: 'Le livreur récupérera votre panier à la boutique dès qu’il sera prêt.',
    preparing: 'Le panier est en préparation à la boutique — le livreur attend sur place.',
    ready: 'Panier prêt : le livreur est à la boutique.',
    delivering: 'Le livreur est en route vers votre adresse (position simulée).',
    delivered: 'Commande livrée à votre adresse (démo).',
  };

  const advance = () => {
    const next = STEPS[current + 1];
    if (next) updateOrderStatus(order.id, next.status);
  };

  return (
    <div className="bg-sand min-h-screen">
      <div className="container-page py-10">
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-leaf/60 mb-6">
          <Link to="/compte" className="hover:text-leaf">Mon compte</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-leaf font-medium">Suivi de commande</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="section-kicker">Suivi de commande</p>
                <h1 className="mt-3 font-heading text-3xl font-extrabold text-leaf">Commande {order.id}</h1>
                <p className="mt-2 text-sm text-ink/65">Passée le {formatDate(order.createdAt)} • Démonstration</p>
              </div>
              <div className="rounded-2xl bg-leaf text-white px-5 py-4 text-center">
                <p className="text-xs text-white/70 uppercase tracking-wider">Code de remise</p>
                <p className="mt-1 font-heading text-3xl font-bold tracking-[0.25em] text-plantain">{order.pickupCode}</p>
              </div>
            </div>

            <div className="mt-10 space-y-0">
              {STEPS.map((step, idx) => {
                const done = idx < current;
                const active = idx === current;
                const Icon = step.icon;
                return (
                  <div key={step.status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-full border-2 ${done ? 'bg-emerald-500 border-emerald-500 text-white' : active ? 'bg-plantain border-plantain text-leaf' : 'bg-white border-leaf/15 text-leaf/30'}`}>
                        {done ? <CheckCircle2 className="h-5 w-5" /> : active ? <Icon className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                      </div>
                      {idx < STEPS.length - 1 && (
                        <div className={`w-0.5 flex-1 min-h-[40px] ${idx < current ? 'bg-emerald-400' : 'bg-leaf/10'}`} />
                      )}
                    </div>
                    <div className={`pb-8 ${idx === STEPS.length - 1 ? 'pb-0' : ''}`}>
                      <p className={`font-semibold ${active ? 'text-leaf' : done ? 'text-emerald-700' : 'text-leaf/40'}`}>{step.label}</p>
                      <p className={`mt-1 text-sm ${active || done ? 'text-ink/70' : 'text-ink/35'}`}>{step.description}</p>
                      {active && <span className="mt-2 inline-flex rounded-full bg-plantain/20 px-3 py-1 text-xs font-semibold text-leaf">Statut actuel</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            {current < STEPS.length - 1 && order.status !== 'delivering' && (
              <div className="mt-8 rounded-2xl bg-sand border border-leaf/10 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-sm text-ink/70"><span className="font-semibold text-leaf">Mode démo :</span> simulez l'avancement de la commande jusqu'à la livraison.</p>
                <button type="button" onClick={advance} className="btn-secondary !py-2.5 !px-5 text-sm whitespace-nowrap">
                  Simuler l'étape suivante
                </button>
              </div>
            )}

            {order.status === 'delivering' && (
              <div className="mt-8 rounded-2xl border border-plantain/40 bg-plantain/10 p-5">
                <p className="text-sm text-leaf">
                  <span className="font-semibold">Dernière étape verrouillée 🔒</span>{' '}
                  Votre commande sera marquée <span className="font-semibold">« Livrée » uniquement quand le livreur validera le code à 4 chiffres</span> dans l’application livreur.
                </p>
                <Link to="/livreur" className="btn-secondary mt-4 !py-2.5 !px-5 text-sm">
                  Ouvrir l’application livreur pour valider le code (démo)
                </Link>
              </div>
            )}

            {order.status === 'delivered' && (
              <div className="mt-8 rounded-2xl bg-emerald-50 border border-emerald-100 p-5">
                <p className="font-semibold text-emerald-800">Commande livrée (code validé par le livreur) — démonstration</p>
                <p className="mt-1 text-sm text-emerald-700">Merci d'avoir utilisé Kwata. Dans la version réelle, vous pourrez noter la livraison et recommander en un clic.</p>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoOrder();
                    navigate('/compte/commandes/KW-2026-001');
                  }}
                  className="btn-outline mt-4 !py-2.5 !px-5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" /> Remettre la commande démo en cours (tester la validation livreur)
                </button>
              </div>
            )}

            <p className="mt-6 flex items-start gap-2 text-xs text-leaf/55">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              Suivi de démonstration. Les statuts sont simulés localement sur cet appareil.
            </p>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h2 className="font-heading text-lg font-bold text-leaf flex items-center gap-2">
                <Bike className="h-5 w-5 text-bissap" />
                Suivi du livreur
                <span className="rounded-full bg-plantain/20 px-2.5 py-1 text-[11px] font-semibold text-leaf">Démo</span>
              </h2>
              <p className="mt-2 text-sm text-ink/70">{courierText[order.status]}</p>
              <div className="mt-4">
                <DeliveryMap
                  status={order.status}
                  pickupCode={order.pickupCode}
                  postalCode={order.address.postalCode}
                  pickupLabel={`${order.items[0]?.shopName || 'Boutique'} — Guillotière, Lyon (démo)`}
                  destinationLabel={`${order.address.line1}, ${order.address.postalCode} ${order.address.city}`}
                />
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink/70">
                <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-leaf border-2 border-white shadow" /> Boutique</li>
                <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-plantain border-2 border-leaf shadow" /> Livreur Kwata (K)</li>
                <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-bissap border-2 border-white shadow" /> Votre adresse</li>
              </ul>
              <p className="mt-3 flex items-start gap-2 text-xs text-leaf/55">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                Position simulée pour la démonstration, calculée depuis le statut de la commande. Le suivi GPS réel nécessitera l’application livreur et un backend.
              </p>
            </div>

            <div className="card p-6 text-center">
              <h2 className="font-heading text-lg font-bold text-leaf">Votre QR de remise</h2>
              <p className="mt-2 text-sm text-ink/65">
                Le livreur scannera ce QR (ou saisira votre code <span className="font-semibold text-leaf">{order.pickupCode}</span>) pour marquer la commande comme livrée.
              </p>
              <div className="mt-4 flex justify-center">
                <div className="rounded-3xl border border-leaf/10 bg-white p-3 shadow-card">
                  <KwataQrCode value={buildDeliveryQrPayload(order.id, order.pickupCode)} size={190} />
                </div>
              </div>
              <p className="mt-3 text-xs text-leaf/50">QR unique pour la commande {order.id} (démo).</p>
            </div>

            <div className="card p-6">
              <h2 className="font-heading text-lg font-bold text-leaf">Détails de livraison</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-leaf/55">Adresse</dt>
                  <dd className="font-medium text-leaf">{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}<br />{order.address.postalCode} {order.address.city}</dd>
                </div>
                <div>
                  <dt className="text-leaf/55">Créneau</dt>
                  <dd className="font-medium text-leaf">{order.slot.label}</dd>
                </div>
                <div>
                  <dt className="text-leaf/55">Produit indisponible</dt>
                  <dd className="font-medium text-leaf">{order.unavailablePreference === 'replace' ? 'Remplacement soumis à validation' : 'Remboursement de l’article'}</dd>
                </div>
                {order.instructions && (
                  <div>
                    <dt className="text-leaf/55">Instructions</dt>
                    <dd className="font-medium text-leaf">{order.instructions}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="card p-6">
              <h2 className="font-heading text-lg font-bold text-leaf">Articles</h2>
              <ul className="mt-4 space-y-3">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink/75"><span className="font-medium text-leaf">{item.quantity}×</span> {item.name}</span>
                    <span className="text-leaf">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 border-t border-leaf/10 pt-3 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-ink/60">Sous-total</span><span>{formatPrice(order.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-ink/60">Livraison</span><span>{formatPrice(order.deliveryFee)}</span></div>
                <div className="flex justify-between font-semibold text-leaf pt-1"><span>Total</span><span>{formatPrice(order.total)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
