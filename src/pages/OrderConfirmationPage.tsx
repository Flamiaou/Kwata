import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, Clock, MapPin, ArrowRight, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatDate } from '../services/format';
import { buildDeliveryQrPayload } from '../services/deliveryQr';
import { KwataQrCode } from '../components/KwataQrCode';

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { getOrderById } = useAuth();
  const order = getOrderById(orderId || '');

  if (!order) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-leaf">Commande introuvable</h1>
        <p className="mt-3 text-ink/70">Nous n'avons pas trouvé cette commande sur cet appareil.</p>
        <Link to="/produits" className="btn-primary mt-6 inline-flex">Découvrir les produits</Link>
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="card p-8 sm:p-10 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-bissap">Commande confirmée (démonstration)</p>
            <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Merci, {order.customer.firstName} !</h1>
            <p className="mt-3 text-ink/70">
              Votre commande <span className="font-semibold text-leaf">{order.id}</span> a bien été enregistrée. Ceci est une simulation : aucun paiement réel n'a été effectué.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3 text-left">
              <div className="rounded-2xl bg-sand p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-leaf/60"><Clock className="h-4 w-4 text-bissap" /> Créneau</p>
                <p className="mt-2 text-sm font-medium text-leaf">{order.slot.label}</p>
              </div>
              <div className="rounded-2xl bg-sand p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-leaf/60"><MapPin className="h-4 w-4 text-bissap" /> Livraison</p>
                <p className="mt-2 text-sm font-medium text-leaf">{order.address.line1}, {order.address.postalCode} {order.address.city}</p>
              </div>
              <div className="rounded-2xl bg-sand p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-leaf/60"><Package className="h-4 w-4 text-bissap" /> Code de remise</p>
                <p className="mt-2 font-heading text-2xl font-bold text-leaf tracking-[0.2em]">{order.pickupCode}</p>
                <p className="text-xs text-leaf/55 mt-1">À communiquer au livreur</p>
              </div>
            </div>

            <div className="mt-8 border-t border-leaf/10 pt-8">
              <h2 className="font-heading text-xl font-bold text-leaf">Votre QR de remise</h2>
              <p className="mt-2 text-sm text-ink/65">
                Présentez ce QR au livreur : il le scannera pour valider la remise de votre commande {order.id}. Vous pouvez aussi lui donner le code à 4 chiffres ci-dessus.
              </p>
              <div className="mt-5 flex justify-center">
                <div className="rounded-3xl border border-leaf/10 bg-white p-4 shadow-card">
                  <KwataQrCode value={buildDeliveryQrPayload(order.id, order.pickupCode)} size={220} />
                </div>
              </div>
              <p className="mt-3 text-xs text-leaf/50">QR unique pour cette commande, avec le logo Kwata au centre (démo).</p>
            </div>
          </div>

          <div className="mt-6 card p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heading text-xl font-bold text-leaf">Détail de la commande</h2>
              <p className="text-sm text-leaf/55">{formatDate(order.createdAt)}</p>
            </div>
            <ul className="mt-5 divide-y divide-leaf/5">
              {order.items.map((item) => (
                <li key={item.productId} className="py-4 flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover bg-[#f3eee8]" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-leaf">{item.name}</p>
                    <p className="text-xs text-leaf/55">{item.shopName} • Qté {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-leaf">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-leaf/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-ink/70">Sous-total</span><span className="text-leaf">{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-ink/70">Livraison (démo)</span><span className="text-leaf">{formatPrice(order.deliveryFee)}</span></div>
              <div className="flex justify-between pt-2 border-t border-leaf/10 font-semibold text-leaf text-base">
                <span>Total</span><span className="font-heading text-xl">{formatPrice(order.total)}</span>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-sand p-4 text-sm text-ink/70">
              <p><span className="font-semibold text-leaf">Préférence en cas d'indisponibilité :</span> {order.unavailablePreference === 'replace' ? 'Proposer un remplacement (soumis à validation).' : 'Rembourser l’article manquant.'}</p>
              {order.instructions && <p className="mt-2"><span className="font-semibold text-leaf">Instructions :</span> {order.instructions}</p>}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link to={`/compte/commandes/${order.id}`} className="btn-primary">
                Suivre ma commande <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/produits" className="btn-outline">Continuer mes courses</Link>
            </div>

            <p className="mt-5 flex items-start gap-2 text-xs text-leaf/55">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              Cette confirmation est une démonstration. Dans la version réelle, vous recevriez un e-mail/SMS de confirmation et un lien de suivi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
