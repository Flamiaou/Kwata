import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Minus, Plus, ShoppingBasket, MapPin, Info, ShieldCheck } from 'lucide-react';
import { getProductBySlug, getProductsByCategory } from '../data/products';
import { getShopById } from '../data/shops';
import { getCategoryById } from '../data/categories';
import { formatPrice } from '../services/format';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug || '');
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-leaf">Produit introuvable</h1>
        <p className="mt-3 text-ink/70">Ce produit n'existe pas ou n'est plus disponible.</p>
        <Link to="/produits" className="btn-primary mt-6 inline-flex">Voir tous les produits</Link>
      </div>
    );
  }

  const shop = getShopById(product.shopId);
  const category = getCategoryById(product.categoryId);
  const related = getProductsByCategory(product.categoryId).filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="bg-sand">
      <div className="container-page py-6">
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-sm text-leaf/60">
          <Link to="/" className="hover:text-leaf">Accueil</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to="/produits" className="hover:text-leaf">Produits</Link>
          {category && (<><ChevronRight className="h-4 w-4" /><Link to={`/produits?categorie=${category.id}`} className="hover:text-leaf">{category.name}</Link></>)}
          <ChevronRight className="h-4 w-4" />
          <span className="text-leaf font-medium">{product.name}</span>
        </nav>
      </div>

      <div className="container-page pb-14">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          {/* Image */}
          <div className="overflow-hidden rounded-[2rem] bg-white border border-leaf/5 shadow-card">
            <img src={product.image} alt={product.name} className="h-[380px] w-full object-cover sm:h-[520px]" />
          </div>

          {/* Info */}
          <div>
            <div className="flex flex-wrap gap-2">
              {category && (
                <Link to={`/produits?categorie=${category.id}`} className="chip hover:bg-leaf/10">{category.name}</Link>
              )}
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${product.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-bissap/10 text-bissap'}`}>
                {product.stockLabel}
              </span>
            </div>

            <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">{product.name}</h1>
            <p className="mt-2 text-leaf/60">{product.unit}{product.quantityInfo ? ` — ${product.quantityInfo}` : ''}</p>

            <div className="mt-4 flex items-end gap-3">
              <p className="font-heading text-4xl font-extrabold text-leaf">{formatPrice(product.price)}</p>
              <p className="pb-1 text-sm text-leaf/50">Prix de démonstration</p>
            </div>

            <p className="mt-5 text-base leading-relaxed text-ink/75">{product.description}</p>

            {shop && (
              <Link to={`/boutiques/${shop.id}`} className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-leaf/10 bg-white px-4 py-3 hover:border-plantain/50 transition-colors">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-plantain/15 text-leaf">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-leaf/55">Vendu par</p>
                  <p className="text-sm font-semibold text-leaf">{shop.name}</p>
                  <p className="text-xs text-leaf/55">{shop.quartier}</p>
                </div>
              </Link>
            )}

            {/* Quantity + add to cart */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="inline-flex items-center rounded-full border border-leaf/15 bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full text-leaf hover:bg-leaf/5"
                  aria-label="Diminuer la quantité"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-semibold text-leaf">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full text-leaf hover:bg-leaf/5"
                  aria-label="Augmenter la quantité"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => { addItem(product.id, qty); setQty(1); }}
                disabled={!product.inStock}
                className="btn-primary flex-1 !py-3.5"
              >
                <ShoppingBasket className="h-5 w-5" />
                {product.inStock ? 'Ajouter au panier' : 'Produit indisponible'}
              </button>
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs text-leaf/60">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Disponibilité indicative. Les informations du produit sont fournies à titre de démonstration et doivent être confirmées par la boutique.</span>
            </p>

            {/* Details */}
            <div className="mt-8 rounded-3xl border border-leaf/10 bg-white p-6">
              <h2 className="font-heading text-lg font-bold text-leaf">Informations produit</h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div className="grid grid-cols-[140px_1fr] gap-3">
                  <dt className="font-semibold text-leaf/70">Origine</dt>
                  <dd className="text-ink/80">{product.origin || 'Non renseigné'}</dd>
                </div>
                <div className="grid grid-cols-[140px_1fr] gap-3">
                  <dt className="font-semibold text-leaf/70">Ingrédients</dt>
                  <dd className="text-ink/80">{product.ingredients || 'Non renseigné'}</dd>
                </div>
                <div className="grid grid-cols-[140px_1fr] gap-3">
                  <dt className="font-semibold text-leaf/70">Allergènes</dt>
                  <dd className="text-ink/80">{product.allergens || 'Non renseigné'}</dd>
                </div>
                <div className="grid grid-cols-[140px_1fr] gap-3">
                  <dt className="font-semibold text-leaf/70">Conservation</dt>
                  <dd className="text-ink/80">{product.conservation || 'Non renseigné'}</dd>
                </div>
              </dl>
              <p className="mt-4 flex items-start gap-2 text-xs text-leaf/55">
                <ShieldCheck className="h-4 w-4 flex-shrink-0 mt-0.5 text-plantain-700" />
                Les informations alimentaires non renseignées ne sont jamais inventées. En cas de doute, vérifiez l'étiquette du produit lors de la livraison.
              </p>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="section-kicker">Vous aimerez aussi</p>
                <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-leaf">Dans le même rayon</h2>
              </div>
              {category && <Link to={`/produits?categorie=${category.id}`} className="text-sm font-semibold text-bissap hover:underline">Voir tout le rayon</Link>}
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
