import { Link } from 'react-router-dom';
import { ShoppingBasket, MapPin } from 'lucide-react';
import type { Product } from '../types';
import { formatPrice } from '../services/format';
import { getShopById } from '../data/shops';
import { useCart } from '../context/CartContext';

interface Props {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact }: Props) {
  const { addItem } = useCart();
  const shop = getShopById(product.shopId);

  return (
    <article className="group card flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lifted">
      <Link to={`/produits/${product.slug}`} className="relative block overflow-hidden bg-[#f3eee8]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-56"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {!product.inStock && (
            <span className="rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-white">
              Indisponible
            </span>
          )}
          {product.inStock && product.stockLabel === 'Stock limité' && (
            <span className="rounded-full bg-plantain px-3 py-1 text-xs font-semibold text-leaf">
              Stock limité
            </span>
          )}
          {product.popular && product.inStock && (
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-leaf shadow-sm">
              Populaire
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/produits/${product.slug}`} className="block">
              <h3 className="font-heading text-lg font-bold text-leaf leading-snug group-hover:text-leaf-400 transition-colors">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1 text-xs text-leaf/55">{product.unit}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="font-heading text-xl font-bold text-leaf">{formatPrice(product.price)}</p>
          </div>
        </div>

        {!compact && (
          <p className="mt-3 text-sm leading-relaxed text-ink/70 line-clamp-2">{product.description}</p>
        )}

        <div className="mt-3 flex items-center gap-1.5 text-xs text-leaf/65">
          <MapPin className="h-3.5 w-3.5 text-bissap flex-shrink-0" />
          <Link to={`/boutiques/${product.shopId}`} className="hover:text-bissap transition-colors truncate">
            {shop?.name || 'Boutique'}
          </Link>
          <span className="text-leaf/30">•</span>
          <span className={product.inStock ? 'text-emerald-700' : 'text-bissap'}>{product.stockLabel}</span>
        </div>

        <div className="mt-4 flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => addItem(product.id, 1)}
            disabled={!product.inStock}
            className="btn-primary flex-1 !px-4 !py-2.5 text-sm disabled:!bg-leaf/20 disabled:!text-leaf/50"
          >
            <ShoppingBasket className="h-4 w-4" />
            {product.inStock ? 'Ajouter au panier' : 'Indisponible'}
          </button>
        </div>
      </div>
    </article>
  );
}
