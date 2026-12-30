import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, Package } from 'lucide-react';
import type { Shop } from '../types';
import { getProductsByShop } from '../data/products';

interface Props {
  shop: Shop;
}

export function ShopCard({ shop }: Props) {
  const count = getProductsByShop(shop.id).length;
  return (
    <article className="group card flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lifted">
      <Link to={`/boutiques/${shop.id}`} className="relative block overflow-hidden bg-[#f3eee8]">
        <img
          src={shop.image}
          alt={`Devanture de ${shop.name} (photo de démonstration)`}
          loading="lazy"
          className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf/50 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-leaf shadow-sm">
            <MapPin className="h-3.5 w-3.5 text-bissap" />
            {shop.quartier}
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-xl font-bold text-leaf">{shop.name}</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-leaf/5 px-2.5 py-1 text-xs font-medium text-leaf whitespace-nowrap">
            <Package className="h-3.5 w-3.5" />
            {count} produits
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink/70 line-clamp-2">{shop.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {shop.tags.map((t) => (
            <span key={t} className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-medium text-leaf/75 border border-leaf/5">
              {t}
            </span>
          ))}
        </div>
        <p className="mt-4 text-xs text-leaf/50 italic">Boutique partenaire de démonstration</p>
        <div className="mt-4 pt-2">
          <Link
            to={`/boutiques/${shop.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-bissap hover:text-bissap-600 transition-colors"
          >
            Découvrir la boutique
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
