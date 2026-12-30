import { Clock, Euro, MapPin, Info, Package } from 'lucide-react';
import { DELIVERY_FEE, MIN_ORDER, DELIVERY_CUTOFF_NOTE } from '../../data/constants';
import { formatPrice } from '../../services/format';

export function DeliverySection() {
  return (
    <section className="py-16 sm:py-20 bg-white" id="livraison">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-kicker">Livraison</p>
            <h2 className="mt-3 section-title">Une livraison de quartier, simple et organisée.</h2>
            <p className="mt-4 text-lg text-ink/70 max-w-xl">
              Pour vous garantir un service fiable, les livraisons sont regroupées par quartier. Vous choisissez votre créneau, nous nous occupons du reste.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-4 rounded-2xl border border-leaf/10 bg-sand p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-plantain/20 text-leaf flex-shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-leaf">Créneaux du pilote</p>
                  <ul className="mt-1 text-sm text-ink/75 space-y-1">
                    <li><span className="font-medium text-leaf">Lundi au vendredi :</span> 18 h – 21 h</li>
                    <li><span className="font-medium text-leaf">Samedi :</span> 10 h – 13 h</li>
                  </ul>
                  <p className="mt-2 text-sm text-bissap font-medium">{DELIVERY_CUTOFF_NOTE}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-leaf/10 bg-sand p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-plantain/20 text-leaf flex-shrink-0">
                  <Euro className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-leaf">Frais de livraison</p>
                  <p className="mt-1 text-sm text-ink/75">
                    <span className="font-semibold text-leaf">{formatPrice(DELIVERY_FEE)}</span> (tarif de démonstration). Commande minimum : <span className="font-semibold text-leaf">{formatPrice(MIN_ORDER)}</span>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-leaf/10 bg-sand p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-plantain/20 text-leaf flex-shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-leaf">Zone de livraison (pilote)</p>
                  <p className="mt-1 text-sm text-ink/75">
                    Secteur Guillotière, Lyon (69001, 69002, 69003, 69007 et quartiers proches selon disponibilité).
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-leaf/5 p-4 text-sm text-ink/75">
              <Info className="h-5 w-5 text-bissap flex-shrink-0 mt-0.5" />
              <p>
                Les commandes sont regroupées par quartier afin de rendre la livraison plus efficace et plus respectueuse des commerçants. Nous ne proposons pas de livraison instantanée : nous privilégions la fiabilité.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] bg-plantain/10 rotate-1" />
            <div className="relative overflow-hidden rounded-[2rem] bg-leaf text-white shadow-lifted">
              <div className="absolute inset-0 weave-pattern-dark" />
              <div className="relative p-8 sm:p-10">
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-plantain">
                  <Package className="h-4 w-4" />
                  Votre panier, bien organisé
                </p>
                <h3 className="mt-6 font-heading text-3xl font-bold leading-tight">
                  Du marché à votre cuisine, sans le détour.
                </h3>
                <p className="mt-4 text-white/75 leading-relaxed">
                  Vous passez commande, la boutique prépare vos produits, et un livreur les récupère lors d'une tournée de quartier.
                </p>

                <div className="mt-8 space-y-4">
                  {[
                    { time: 'Avant 15 h', text: 'Passez votre commande pour une livraison le soir même (selon créneau).' },
                    { time: '18 h – 21 h', text: 'Le livreur récupère les paniers et effectue la tournée du quartier.' },
                    { time: 'À la porte', text: 'Vous recevez votre commande avec un code de remise à 4 chiffres.' },
                  ].map((row) => (
                    <div key={row.time} className="flex gap-4">
                      <div className="w-28 flex-shrink-0">
                        <span className="inline-block rounded-full bg-plantain px-3 py-1 text-xs font-bold text-leaf">{row.time}</span>
                      </div>
                      <p className="text-sm text-white/80">{row.text}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-sm text-white/90">
                    <span className="font-semibold text-plantain">Astuce :</span> Regroupez vos produits dans un même panier pour profiter d'une seule livraison.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
