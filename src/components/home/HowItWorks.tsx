import { Search, Store, ShoppingBasket, Bike, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps = [
  {
    icon: Search,
    number: '01',
    title: 'Recherchez vos produits',
    text: 'Tapez le nom d’un produit, d’un plat ou d’une boutique. Kwata vous montre où le trouver.',
    color: 'bg-plantain/20 text-plantain-700',
  },
  {
    icon: Store,
    number: '02',
    title: 'Choisissez votre boutique',
    text: 'Comparez les prix, les disponibilités et les épiceries près de chez vous.',
    color: 'bg-bissap/10 text-bissap',
  },
  {
    icon: ShoppingBasket,
    number: '03',
    title: 'Commandez vos courses',
    text: 'Ajoutez vos produits au panier, choisissez un créneau et validez votre commande.',
    color: 'bg-leaf/10 text-leaf',
  },
  {
    icon: Bike,
    number: '04',
    title: 'Recevez votre panier à domicile',
    text: 'Votre commande est préparée puis livrée dans le créneau choisi, à votre porte.',
    color: 'bg-plantain/20 text-plantain-700',
  },
];

export function HowItWorks() {
  return (
    <section className="py-16 sm:py-20 bg-sand" id="comment-ca-marche">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <p className="section-kicker justify-center">Comment ça marche ?</p>
          <h2 className="mt-3 section-title">Vos courses africaines, en 4 gestes simples.</h2>
          <p className="mt-4 text-lg text-ink/70">
            Kwata vous rapproche des épiceries du quartier. Simple, clair et pratique.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative rounded-3xl bg-white p-6 shadow-card border border-leaf/5">
                <div className="flex items-start justify-between gap-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${step.color}`}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="font-heading text-4xl font-extrabold text-leaf/10">{step.number}</span>
                </div>
                <h3 className="mt-5 font-heading text-xl font-bold text-leaf">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{step.text}</p>
              </div>
            );
          })}
        </div>

        {/* Delivery path illustration (simple SVG) */}
        <div className="mt-12 rounded-3xl bg-leaf p-6 sm:p-8 text-white weave-pattern-dark overflow-hidden">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-plantain">Le parcours de votre panier</p>
              <h3 className="mt-3 font-heading text-2xl sm:text-3xl font-bold">De l'épicerie à votre porte, en toute simplicité.</h3>
              <p className="mt-3 text-white/75 max-w-2xl">
                Vous commandez, la boutique prépare, le livreur récupère votre panier et vous le remet avec un code de remise à 4 chiffres.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/produits" className="btn-secondary !bg-plantain !text-leaf">
                  Commencer mes courses <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="mx-auto w-full max-w-md">
              <svg viewBox="0 0 520 180" className="w-full h-auto" aria-label="Illustration du parcours de livraison">
                <defs>
                  <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#FFC933" />
                  </marker>
                </defs>
                {/* path */}
                <path d="M60 120 C 140 120, 140 60, 200 60 C 260 60, 260 120, 340 110 C 400 102, 420 70, 470 70" fill="none" stroke="#FFC933" strokeWidth="3" strokeDasharray="8 8" markerEnd="url(#arrow)" />
                {/* points */}
                <g>
                  <circle cx="60" cy="120" r="26" fill="#FFC933" />
                  <text x="60" y="126" textAnchor="middle" fontSize="22">🛒</text>
                  <text x="60" y="165" textAnchor="middle" fontSize="12" fill="#FFFFFF" fontFamily="Figtree, sans-serif">Vous commandez</text>
                </g>
                <g>
                  <circle cx="200" cy="60" r="26" fill="#FFFFFF" />
                  <text x="200" y="66" textAnchor="middle" fontSize="22">🏪</text>
                  <text x="200" y="20" textAnchor="middle" fontSize="12" fill="#FFFFFF" fontFamily="Figtree, sans-serif">Boutique prépare</text>
                </g>
                <g>
                  <circle cx="340" cy="110" r="26" fill="#FFC933" />
                  <text x="340" y="116" textAnchor="middle" fontSize="22">🚲</text>
                  <text x="340" y="155" textAnchor="middle" fontSize="12" fill="#FFFFFF" fontFamily="Figtree, sans-serif">Livreur récupère</text>
                </g>
                <g>
                  <circle cx="470" cy="70" r="26" fill="#A3154A" />
                  <text x="470" y="76" textAnchor="middle" fontSize="22">🏠</text>
                  <text x="470" y="30" textAnchor="middle" fontSize="12" fill="#FFFFFF" fontFamily="Figtree, sans-serif">Livré chez vous</text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
