import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getPopularProducts } from '../../data/products';
import { ProductCard } from '../ProductCard';

export function PopularProducts() {
  const products = getPopularProducts().slice(0, 8);
  return (
    <section className="py-16 sm:py-20 bg-sand weave-pattern" id="produits-populaires">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="section-kicker">Les plus demandés</p>
            <h2 className="mt-3 section-title">Les favoris du quartier.</h2>
            <p className="mt-4 max-w-2xl text-lg text-ink/70">
              Des produits que l'on recherche souvent, réunis au même endroit. Ajoutez-les à votre panier en quelques clics.
            </p>
          </div>
          <Link to="/produits" className="inline-flex items-center gap-2 font-semibold text-bissap hover:text-bissap-600 transition-colors">
            Tout le catalogue <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-leaf/55">
          Prix affichés à titre de démonstration. Les prix réels seront confirmés par les boutiques partenaires.
        </p>
      </div>
    </section>
  );
}
