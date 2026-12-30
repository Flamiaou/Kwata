import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBasket, Truck, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getProductById } from '../data/products';
import { getShopById } from '../data/shops';
import { formatPrice } from '../services/format';
import { DELIVERY_FEE, MIN_ORDER } from '../data/constants';

export function CartPage() {
  const { items, updateQty, removeItem, subtotal, deliveryFee, total, amountToMin, clearCart } = useCart();

  const lines = items
    .map((i) => {
      const product = getProductById(i.productId);
      if (!product) return null;
      const shop = getShopById(product.shopId);
      return { ...i, product, shop };
    })
    .filter(Boolean) as Array<{ productId: string; quantity: number; product: NonNullable<ReturnType<typeof getProductById>>; shop: ReturnType<typeof getShopById> }>;

  if (lines.length === 0) {
    return (
      <div className="bg-sand min-h-[60vh]">
        <div className="container-page py-16 sm:py-20 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-plantain/15 text-leaf">
            <ShoppingBasket className="h-10 w-10" />
          </div>
          <h1 className="mt-6 font-heading text-3xl font-bold text-leaf">Votre panier est vide</h1>
          <p className="mt-3 text-ink/70 max-w-md mx-auto">
            Découvrez nos produits africains et ajoutez vos favoris au panier.
          </p>
          <Link to="/produits" className="btn-primary mt-8 inline-flex">
            Découvrir les produits <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-white border-b border-leaf/5">
        <div className="container-page py-10">
          <p className="section-kicker">Votre panier</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Vos courses</h1>
          <p className="mt-2 text-ink/65">Vérifiez votre panier avant de passer commande.</p>
        </div>
      </div>

      <div className="container-page py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="space-y-4">
            {lines.map(({ product, quantity, shop }) => (
              <div key={product.id} className="card p-4 sm:p-5 flex gap-4 sm:gap-5">
                <Link to={`/produits/${product.slug}`} className="flex-shrink-0">
                  <img src={product.image} alt={product.name} className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl object-cover bg-[#f3eee8]" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={`/produits/${product.slug}`} className="font-heading text-lg font-bold text-leaf hover:text-leaf-400">
                        {product.name}
                      </Link>
                      <p className="text-xs text-leaf/55 mt-0.5">{product.unit}</p>
                      {shop && <p className="text-xs text-leaf/60 mt-1">Vendu par <Link to={`/boutiques/${shop.id}`} className="text-bissap hover:underline">{shop.name}</Link></p>}
                    </div>
                    <p className="font-heading text-lg font-bold text-leaf flex-shrink-0">{formatPrice(product.price * quantity)}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-leaf/15 bg-sand">
                      <button type="button" onClick={() => updateQty(product.id, quantity - 1)} className="h-9 w-9 inline-flex items-center justify-center rounded-full hover:bg-leaf/5 text-leaf" aria-label={`Diminuer ${product.name}`}>
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-leaf">{quantity}</span>
                      <button type="button" onClick={() => updateQty(product.id, quantity + 1)} className="h-9 w-9 inline-flex items-center justify-center rounded-full hover:bg-leaf/5 text-leaf" aria-label={`Augmenter ${product.name}`}>
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <button type="button" onClick={() => removeItem(product.id)} className="inline-flex items-center gap-1.5 text-sm text-leaf/55 hover:text-bissap transition-colors">
                      <Trash2 className="h-4 w-4" />
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between gap-4 pt-2">
              <Link to="/produits" className="text-sm font-semibold text-bissap hover:underline">← Continuer mes courses</Link>
              <button type="button" onClick={clearCart} className="text-sm text-leaf/50 hover:text-bissap">Vider le panier</button>
            </div>
          </div>

          {/* Summary */}
          <div className="card p-6 lg:sticky lg:top-28">
            <h2 className="font-heading text-xl font-bold text-leaf">Récapitulatif</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink/70">Sous-total</span>
                <span className="font-medium text-leaf">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink/70 flex items-center gap-2"><Truck className="h-4 w-4" /> Livraison (démo)</span>
                <span className="font-medium text-leaf">{formatPrice(deliveryFee)}</span>
              </div>
              <div className="border-t border-leaf/10 pt-3 flex items-center justify-between">
                <span className="font-semibold text-leaf">Total</span>
                <span className="font-heading text-2xl font-bold text-leaf">{formatPrice(total)}</span>
              </div>
            </div>

            {amountToMin > 0 && (
              <div className="mt-4 rounded-2xl bg-plantain/10 border border-plantain/30 p-3 text-sm text-leaf">
                <p className="font-medium">Il vous manque {formatPrice(amountToMin)} pour atteindre le minimum de commande.</p>
                <p className="mt-1 text-xs text-leaf/70">Commande minimum : {formatPrice(MIN_ORDER)} (hors livraison).</p>
              </div>
            )}

            {amountToMin <= 0 && (
              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-100 p-3 text-sm text-emerald-800">
                Votre panier atteint le minimum de commande.
              </div>
            )}

            <Link
              to="/commande"
              className={`btn-primary w-full mt-5 ${amountToMin > 0 ? 'pointer-events-none opacity-50' : ''}`}
              aria-disabled={amountToMin > 0}
              tabIndex={amountToMin > 0 ? -1 : 0}
            >
              Passer la commande <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="mt-4 flex items-start gap-2 text-xs text-leaf/55">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Commande de démonstration : aucun paiement réel ne sera effectué. Les prix et frais sont indicatifs.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
