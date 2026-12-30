import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, CreditCard, Info, Lock, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../services/format';
import { DELIVERY_SLOTS, SERVED_POSTAL_PREFIXES } from '../data/constants';
import { getProductById } from '../data/products';
import type { DeliverySlot, UnavailablePreference } from '../types';

export function CheckoutPage() {
  const { items, subtotal, deliveryFee, total, amountToMin, clearCart } = useCart();
  const { user, placeOrder } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [line1, setLine1] = useState(user?.addresses[0]?.line1 || '');
  const [line2, setLine2] = useState(user?.addresses[0]?.line2 || '');
  const [postalCode, setPostalCode] = useState(user?.addresses[0]?.postalCode || '');
  const [city, setCity] = useState(user?.addresses[0]?.city || 'Lyon');
  const [slotId, setSlotId] = useState<string>(DELIVERY_SLOTS[0].id);
  const [instructions, setInstructions] = useState('');
  const [unavailablePreference, setUnavailablePreference] = useState<UnavailablePreference>('replace');
  const [acceptDemo, setAcceptDemo] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName((v) => v || user.firstName);
      setLastName((v) => v || user.lastName);
      setEmail((v) => v || user.email);
      setPhone((v) => v || user.phone);
      if (user.addresses[0]) {
        setLine1((v) => v || user.addresses[0].line1);
        setLine2((v) => v || user.addresses[0].line2 || '');
        setPostalCode((v) => v || user.addresses[0].postalCode);
        setCity((v) => v || user.addresses[0].city);
      }
    }
  }, [user]);

  const slot = useMemo(() => DELIVERY_SLOTS.find((s) => s.id === slotId) as DeliverySlot, [slotId]);

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-leaf">Votre panier est vide</h1>
        <p className="mt-3 text-ink/70">Ajoutez des produits avant de passer commande.</p>
        <Link to="/produits" className="btn-primary mt-6 inline-flex">Découvrir les produits</Link>
      </div>
    );
  }

  if (amountToMin > 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-leaf">Minimum de commande non atteint</h1>
        <p className="mt-3 text-ink/70">Il vous manque {formatPrice(amountToMin)} pour valider votre commande.</p>
        <Link to="/panier" className="btn-primary mt-6 inline-flex">Retour au panier</Link>
      </div>
    );
  }

  const validate = (): string | null => {
    if (!firstName.trim()) return 'Veuillez indiquer votre prénom.';
    if (!lastName.trim()) return 'Veuillez indiquer votre nom.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Veuillez indiquer une adresse e-mail valide.';
    if (phone.trim().length < 8) return 'Veuillez indiquer un numéro de téléphone valide.';
    if (!line1.trim()) return 'Veuillez indiquer votre adresse de livraison.';
    if (!/^\d{5}$/.test(postalCode.trim())) return 'Veuillez indiquer un code postal valide (5 chiffres).';
    if (!city.trim()) return 'Veuillez indiquer votre ville.';
    if (!SERVED_POSTAL_PREFIXES.includes(postalCode.trim())) {
      return "Ce code postal n'est pas encore couvert par le pilote Kwata (secteur Guillotière, Lyon).";
    }
    if (!slot) return 'Veuillez choisir un créneau de livraison.';
    if (!acceptDemo) return 'Veuillez confirmer que vous comprenez qu’il s’agit d’une commande de démonstration.';
    return null;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const v = validate();
    if (v) { setError(v); return; }
    setSubmitting(true);
    // Simulate a short processing delay
    window.setTimeout(() => {
      const order = placeOrder({
        customer: { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), phone: phone.trim() },
        address: { line1: line1.trim(), line2: line2.trim() || undefined, postalCode: postalCode.trim(), city: city.trim() },
        slot,
        instructions: instructions.trim() || undefined,
        unavailablePreference,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      setSubmitting(false);
      if (!order) {
        setError('Une erreur est survenue lors de la création de la commande de démonstration.');
        return;
      }
      clearCart();
      navigate(`/commande/confirmation/${order.id}`, { state: { orderId: order.id } });
    }, 700);
  };

  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-white border-b border-leaf/5">
        <div className="container-page py-8 sm:py-10">
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-leaf/60 mb-4">
            <Link to="/panier" className="hover:text-leaf">Panier</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-leaf font-medium">Commande</span>
          </nav>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Finaliser votre commande</h1>
          <p className="mt-2 text-ink/65">Renseignez vos informations pour planifier la livraison de votre panier.</p>
        </div>
      </div>

      <div className="container-page py-10">
        <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="space-y-6">
            {/* Contact */}
            <section className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf">Vos coordonnées</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-field" htmlFor="firstName">Prénom *</label>
                  <input id="firstName" className="input-field" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" required />
                </div>
                <div>
                  <label className="label-field" htmlFor="lastName">Nom *</label>
                  <input id="lastName" className="input-field" value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" required />
                </div>
                <div>
                  <label className="label-field" htmlFor="email">Adresse e-mail *</label>
                  <input id="email" type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                </div>
                <div>
                  <label className="label-field" htmlFor="phone">Téléphone *</label>
                  <input id="phone" type="tel" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="06 00 00 00 00" required />
                </div>
              </div>
            </section>

            {/* Address */}
            <section className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf flex items-center gap-2"><MapPin className="h-5 w-5 text-bissap" /> Adresse de livraison</h2>
              <div className="mt-5 grid gap-4">
                <div>
                  <label className="label-field" htmlFor="line1">Adresse *</label>
                  <input id="line1" className="input-field" value={line1} onChange={(e) => setLine1(e.target.value)} autoComplete="address-line1" placeholder="Numéro et nom de rue" required />
                </div>
                <div>
                  <label className="label-field" htmlFor="line2">Complément d'adresse (optionnel)</label>
                  <input id="line2" className="input-field" value={line2} onChange={(e) => setLine2(e.target.value)} autoComplete="address-line2" placeholder="Bâtiment, étage, code d'accès..." />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-field" htmlFor="postalCode">Code postal *</label>
                    <input id="postalCode" className="input-field" value={postalCode} onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 5))} inputMode="numeric" autoComplete="postal-code" placeholder="69007" required />
                  </div>
                  <div>
                    <label className="label-field" htmlFor="city">Ville *</label>
                    <input id="city" className="input-field" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" required />
                  </div>
                </div>
                <p className="text-xs text-leaf/55">Zone pilote couverte : Lyon 1er à 9e (secteur Guillotière prioritaire).</p>
              </div>
            </section>

            {/* Slot */}
            <section className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf">Créneau de livraison</h2>
              <p className="mt-1 text-sm text-ink/65">Pour une livraison le soir même, la commande doit être passée avant 15 h.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {DELIVERY_SLOTS.map((s) => (
                  <label key={s.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${slotId === s.id ? 'border-plantain bg-plantain/10' : 'border-leaf/10 bg-white hover:border-leaf/25'}`}>
                    <input type="radio" name="slot" value={s.id} checked={slotId === s.id} onChange={() => setSlotId(s.id)} className="mt-1 text-bissap focus:ring-plantain" />
                    <div>
                      <p className="font-semibold text-leaf">{s.day}</p>
                      <p className="text-sm text-ink/70">{s.time}</p>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Preferences */}
            <section className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf">Préférences de commande</h2>
              <div className="mt-4">
                <p className="label-field">Si un produit est indisponible</p>
                <div className="space-y-3">
                  <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${unavailablePreference === 'replace' ? 'border-plantain bg-plantain/10' : 'border-leaf/10'}`}>
                    <input type="radio" name="unavailable" value="replace" checked={unavailablePreference === 'replace'} onChange={() => setUnavailablePreference('replace')} className="mt-1 text-bissap focus:ring-plantain" />
                    <div>
                      <p className="font-medium text-leaf">Me proposer un remplacement</p>
                      <p className="text-sm text-ink/65">Le commerçant vous proposera un produit équivalent. Le remplacement sera soumis à votre validation.</p>
                    </div>
                  </label>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${unavailablePreference === 'refund' ? 'border-plantain bg-plantain/10' : 'border-leaf/10'}`}>
                    <input type="radio" name="unavailable" value="refund" checked={unavailablePreference === 'refund'} onChange={() => setUnavailablePreference('refund')} className="mt-1 text-bissap focus:ring-plantain" />
                    <div>
                      <p className="font-medium text-leaf">Rembourser l'article manquant</p>
                      <p className="text-sm text-ink/65">L'article indisponible sera retiré et son montant remboursé (dans la version réelle).</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="mt-5">
                <label className="label-field" htmlFor="instructions">Instructions de livraison (optionnel)</label>
                <textarea id="instructions" className="input-field min-h-[100px]" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Digicode, étage, consigne au gardien..." />
              </div>
            </section>

            {/* Payment (demo) */}
            <section className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf flex items-center gap-2"><CreditCard className="h-5 w-5 text-bissap" /> Paiement (démonstration)</h2>
              <div className="mt-4 rounded-2xl border border-plantain/30 bg-plantain/10 p-4">
                <p className="font-semibold text-leaf">Aucun paiement réel n'est effectué.</p>
                <p className="mt-1 text-sm text-ink/75">
                  Ceci est une démo du parcours de commande Kwata. Aucun moyen de paiement ne sera débité. L'intégration d'un paiement sécurisé (Stripe Connect ou Mangopay) sera ajoutée dans la version réelle.
                </p>
              </div>
              <div className="mt-4 flex items-start gap-3">
                <input id="acceptDemo" type="checkbox" checked={acceptDemo} onChange={(e) => setAcceptDemo(e.target.checked)} className="mt-1 h-4 w-4 rounded border-leaf/30 text-bissap focus:ring-plantain" />
                <label htmlFor="acceptDemo" className="text-sm text-ink/75">
                  Je comprends qu'il s'agit d'une commande de démonstration et qu'aucun paiement réel ne sera encaissé. *
                </label>
              </div>
            </section>

            {error && (
              <div className="rounded-2xl border border-bissap/20 bg-bissap/5 p-4 text-sm text-bissap">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button type="submit" disabled={submitting} className="btn-primary flex-1 !py-3.5">
                <Lock className="h-4 w-4" />
                {submitting ? 'Validation en cours...' : 'Valider la commande (démo)'}
              </button>
              <Link to="/panier" className="btn-outline">Retour au panier</Link>
            </div>
          </div>

          {/* Summary */}
          <div className="card p-6 lg:sticky lg:top-28">
            <h2 className="font-heading text-xl font-bold text-leaf">Récapitulatif</h2>
            <ul className="mt-4 divide-y divide-leaf/5">
              {items.map((i) => {
                const p = getProductById(i.productId);
                if (!p) return null;
                return (
                  <li key={i.productId} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink/75"><span className="font-medium text-leaf">{i.quantity}×</span> {p.name}</span>
                    <span className="text-leaf font-medium whitespace-nowrap">{formatPrice(p.price * i.quantity)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 border-t border-leaf/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-ink/70">Sous-total</span><span className="text-leaf">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-ink/70">Livraison (démo)</span><span className="text-leaf">{formatPrice(deliveryFee)}</span></div>
              <div className="flex justify-between pt-2 border-t border-leaf/10 font-semibold text-leaf">
                <span>Total</span><span className="font-heading text-xl">{formatPrice(total)}</span>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-sand p-4 text-xs text-ink/65 space-y-2">
              <p className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" /> Créneau : {slot.label}</p>
              <p className="flex items-start gap-2"><Info className="h-4 w-4 text-leaf/50 flex-shrink-0 mt-0.5" /> Les commandes sont regroupées par quartier pour une livraison plus efficace.</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
