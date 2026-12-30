import { Link } from 'react-router-dom';
import { ArrowRight, Store } from 'lucide-react';
import { shops } from '../../data/shops';
import { ShopCard } from '../ShopCard';

export function ShopsSection() {
  return (
    <section className="py-16 sm:py-20 bg-white" id="boutiques">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="section-kicker">Boutiques partenaires</p>
            <h2 className="mt-3 section-title">Les épiceries du quartier, réunies au même endroit.</h2>
            <p className="mt-4 max-w-2xl text-lg text-ink/70">
              Cinq boutiques pilotes situées autour de la Guillotière vous ouvrent leurs rayons. Comparez, choisissez, commandez.
            </p>
          </div>
          <Link to="/boutiques" className="inline-flex items-center gap-2 font-semibold text-bissap hover:text-bissap-600 transition-colors">
            Voir toutes les boutiques <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shops.slice(0, 3).map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {shops.slice(3).map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-plantain/30 bg-plantain/10 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-plantain text-leaf flex-shrink-0">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-leaf">Vous tenez une épicerie africaine à Lyon ?</h3>
              <p className="mt-1 text-sm text-ink/70">Rejoignez le pilote Kwata et faites découvrir vos produits à plus de clients du quartier.</p>
            </div>
          </div>
          <Link to="/contact" className="btn-secondary whitespace-nowrap">
            Devenir partenaire
          </Link>
        </div>

        <p className="mt-4 text-xs text-leaf/50">
          Les boutiques présentées sont des exemples de démonstration pour le pilote. Aucune enseigne réelle n'est engagée à ce stade.
        </p>
      </div>
    </section>
  );
}
