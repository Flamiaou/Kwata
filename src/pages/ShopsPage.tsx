import { shops } from '../data/shops';
import { ShopCard } from '../components/ShopCard';

export function ShopsPage() {
  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-leaf text-white weave-pattern-dark">
        <div className="container-page py-10 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-plantain">Boutiques partenaires</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold">Nos boutiques</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Découvrez les épiceries africaines du pilote Kwata à Lyon. Chaque boutique propose ses produits, ses prix et ses spécialités.
          </p>
        </div>
      </div>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shops.map((shop) => <ShopCard key={shop.id} shop={shop} />)}
        </div>
        <p className="mt-8 text-xs text-leaf/50">
          Les boutiques présentées sont des exemples de démonstration pour le pilote. Aucune enseigne réelle n'est engagée à ce stade.
        </p>
      </div>
    </div>
  );
}
