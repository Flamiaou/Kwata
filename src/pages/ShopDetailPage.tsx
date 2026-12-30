import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, MapPin, Clock, Package, Search } from 'lucide-react';
import { getShopById } from '../data/shops';
import { getProductsByShop } from '../data/products';
import { categories } from '../data/categories';
import { ProductCard } from '../components/ProductCard';

export function ShopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const shop = getShopById(id || '');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const products = useMemo(() => getProductsByShop(shop?.id || ''), [shop?.id]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (cat !== 'all' && p.categoryId !== cat) return false;
      if (q.trim()) {
        const n = (p.name + ' ' + p.description + ' ' + p.keywords.join(' ')).toLowerCase();
        return n.includes(q.toLowerCase());
      }
      return true;
    });
  }, [products, q, cat]);

  if (!shop) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-leaf">Boutique introuvable</h1>
        <p className="mt-3 text-ink/70">Cette boutique n'existe pas.</p>
        <Link to="/boutiques" className="btn-primary mt-6 inline-flex">Voir les boutiques</Link>
      </div>
    );
  }

  const shopCategories = categories.filter((c) => products.some((p) => p.categoryId === c.id));

  return (
    <div className="bg-sand min-h-screen">
      <div className="relative bg-leaf text-white overflow-hidden">
        <div className="absolute inset-0">
          <img src={shop.image} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-leaf via-leaf/95 to-leaf/70" />
        </div>
        <div className="container-page relative py-10 sm:py-14">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-sm text-white/60 mb-6">
            <Link to="/" className="hover:text-white">Accueil</Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/boutiques" className="hover:text-white">Boutiques</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">{shop.name}</span>
          </nav>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-plantain">
                Boutique partenaire de démonstration
              </p>
              <h1 className="mt-4 font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold">{shop.name}</h1>
              <p className="mt-4 max-w-2xl text-white/80 leading-relaxed">{shop.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
                <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-plantain" />{shop.quartier}</span>
                <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 text-plantain" />{shop.openingHours}</span>
                <span className="inline-flex items-center gap-2"><Package className="h-4 w-4 text-plantain" />{products.length} produits</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm p-4 text-sm text-white/85 max-w-sm border border-white/10">
              <p className="font-semibold text-white">Adresse (démonstration)</p>
              <p className="mt-1 text-white/70">{shop.address}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-leaf">Catalogue de la boutique</h2>
            <p className="mt-1 text-sm text-ink/65">Parcourez les produits proposés par {shop.name}.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-leaf/40" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher dans cette boutique..."
                className="input-field !pl-9 !py-2.5 sm:w-72"
              />
            </div>
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="input-field !py-2.5 sm:w-52">
              <option value="all">Toutes les catégories</option>
              {shopCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-leaf/20 bg-white p-10 text-center">
            <p className="font-heading text-xl font-bold text-leaf">Aucun produit ne correspond</p>
            <p className="mt-2 text-sm text-ink/70">Essayez un autre mot-clé ou une autre catégorie.</p>
            <button onClick={() => { setQ(''); setCat('all'); }} className="btn-outline mt-5 !py-2.5 !px-5 text-sm">Réinitialiser</button>
          </div>
        )}
      </div>
    </div>
  );
}
