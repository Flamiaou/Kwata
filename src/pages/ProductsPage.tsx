import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { categories } from '../data/categories';
import { shops } from '../data/shops';
import { searchProducts } from '../services/search';
import type { CategoryId } from '../types';

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const qParam = params.get('q') || '';
  const catParam = (params.get('categorie') || 'all') as CategoryId | 'all';
  const shopParam = params.get('boutique') || 'all';
  const inStockParam = params.get('stock') === '1';
  const sortParam = (params.get('tri') as any) || 'relevance';

  const [query, setQuery] = useState(qParam);
  const [category, setCategory] = useState<CategoryId | 'all'>(catParam);
  const [shop, setShop] = useState(shopParam);
  const [inStockOnly, setInStockOnly] = useState(inStockParam);
  const [sort, setSort] = useState<string>(sortParam);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { setQuery(qParam); }, [qParam]);
  useEffect(() => { setCategory(catParam); }, [catParam]);
  useEffect(() => { setShop(shopParam); }, [shopParam]);

  const syncParams = (next: { q?: string; categorie?: string; boutique?: string; stock?: boolean; tri?: string }) => {
    const p = new URLSearchParams(params);
    const setOrDel = (k: string, v: string | undefined | boolean) => {
      if (v === undefined || v === '' || v === 'all' || v === false) p.delete(k);
      else p.set(k, String(v));
    };
    if ('q' in next) setOrDel('q', next.q?.trim());
    if ('categorie' in next) setOrDel('categorie', next.categorie);
    if ('boutique' in next) setOrDel('boutique', next.boutique);
    if ('stock' in next) setOrDel('stock', next.stock ? '1' : '');
    if ('tri' in next) setOrDel('tri', next.tri === 'relevance' ? '' : next.tri);
    setParams(p, { replace: true });
  };

  const products = useMemo(
    () => searchProducts({ query, categoryId: category, shopId: shop, inStockOnly, sort: sort as any }),
    [query, category, shop, inStockOnly, sort]
  );

  const activeFiltersCount = [category !== 'all', shop !== 'all', inStockOnly].filter(Boolean).length;

  const reset = () => {
    setQuery('');
    setCategory('all');
    setShop('all');
    setInStockOnly(false);
    setSort('relevance');
    setParams({}, { replace: true });
  };

  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-leaf text-white weave-pattern-dark">
        <div className="container-page py-10 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-plantain">Catalogue</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold">Nos produits</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Explorez les produits des épiceries africaines partenaires à Lyon. Recherchez, filtrez et ajoutez vos favoris au panier.
          </p>
          <div className="mt-6 max-w-2xl">
            <SearchBar
              initialQuery={query}
              onSearch={(v) => { setQuery(v); syncParams({ q: v }); }}
              placeholder="Rechercher un produit (ex. bobolo, plantain...)"
            />
          </div>
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Filters */}
          <aside className="lg:w-72 flex-shrink-0">
            <div className="flex items-center justify-between lg:hidden">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-leaf/15 bg-white px-4 py-2.5 text-sm font-semibold text-leaf"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filtres {activeFiltersCount > 0 && <span className="ml-1 rounded-full bg-plantain px-2 py-0.5 text-xs text-leaf">{activeFiltersCount}</span>}
                <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              {activeFiltersCount > 0 && (
                <button onClick={reset} className="text-sm font-medium text-bissap hover:underline">Réinitialiser</button>
              )}
            </div>

            <div className={`mt-4 space-y-5 ${showFilters ? 'block' : 'hidden'} lg:block lg:mt-0`}>
              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold text-leaf">Filtres</h2>
                  {activeFiltersCount > 0 && (
                    <button onClick={reset} className="text-xs font-medium text-bissap hover:underline hidden lg:inline">Réinitialiser</button>
                  )}
                </div>

                <div className="mt-5">
                  <label className="label-field" htmlFor="cat-filter">Catégorie</label>
                  <select
                    id="cat-filter"
                    value={category}
                    onChange={(e) => { const v = e.target.value as CategoryId | 'all'; setCategory(v); syncParams({ categorie: v }); }}
                    className="input-field !py-2.5"
                  >
                    <option value="all">Toutes les catégories</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="mt-4">
                  <label className="label-field" htmlFor="shop-filter">Boutique</label>
                  <select
                    id="shop-filter"
                    value={shop}
                    onChange={(e) => { setShop(e.target.value); syncParams({ boutique: e.target.value }); }}
                    className="input-field !py-2.5"
                  >
                    <option value="all">Toutes les boutiques</option>
                    {shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>

                <div className="mt-4">
                  <label className="label-field" htmlFor="sort-filter">Trier par</label>
                  <select
                    id="sort-filter"
                    value={sort}
                    onChange={(e) => { setSort(e.target.value); syncParams({ tri: e.target.value }); }}
                    className="input-field !py-2.5"
                  >
                    <option value="relevance">Pertinence</option>
                    <option value="price-asc">Prix croissant</option>
                    <option value="price-desc">Prix décroissant</option>
                    <option value="name">Nom (A–Z)</option>
                  </select>
                </div>

                <div className="mt-5">
                  <label className="inline-flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => { setInStockOnly(e.target.checked); syncParams({ stock: e.target.checked }); }}
                      className="h-4 w-4 rounded border-leaf/30 text-bissap focus:ring-plantain"
                    />
                    <span className="text-sm text-ink/80">Produits disponibles uniquement</span>
                  </label>
                </div>
              </div>

              <div className="rounded-2xl bg-plantain/10 border border-plantain/20 p-4">
                <p className="text-sm font-semibold text-leaf">Vous cherchez un produit précis ?</p>
                <p className="mt-1 text-xs text-ink/70">Essayez « bâton de manioc », « bobolo » ou « attiéké » : la recherche comprend les synonymes.</p>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-leaf/70">
                <span className="font-semibold text-leaf">{products.length}</span> produit{products.length > 1 ? 's' : ''} trouvé{products.length > 1 ? 's' : ''}
                {query && <span> pour « <span className="font-medium text-leaf">{query}</span> »</span>}
              </p>
              {query && (
                <button onClick={() => { setQuery(''); syncParams({ q: '' }); }} className="inline-flex items-center gap-1 text-sm text-bissap hover:underline">
                  <X className="h-3.5 w-3.5" /> Effacer la recherche
                </button>
              )}
            </div>

            {/* Active filter chips */}
            {(category !== 'all' || shop !== 'all' || inStockOnly) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {category !== 'all' && (
                  <button onClick={() => { setCategory('all'); syncParams({ categorie: 'all' }); }} className="chip bg-white border border-leaf/10 hover:border-bissap/30">
                    {categories.find((c) => c.id === category)?.name} <X className="h-3 w-3" />
                  </button>
                )}
                {shop !== 'all' && (
                  <button onClick={() => { setShop('all'); syncParams({ boutique: 'all' }); }} className="chip bg-white border border-leaf/10 hover:border-bissap/30">
                    {shops.find((s) => s.id === shop)?.name} <X className="h-3 w-3" />
                  </button>
                )}
                {inStockOnly && (
                  <button onClick={() => { setInStockOnly(false); syncParams({ stock: false }); }} className="chip bg-white border border-leaf/10 hover:border-bissap/30">
                    En stock uniquement <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}

            {products.length > 0 ? (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <div className="mt-10 rounded-3xl border border-dashed border-leaf/20 bg-white p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-plantain/15 text-leaf">
                  <SlidersHorizontal className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold text-leaf">Aucun produit trouvé</h3>
                <p className="mt-2 text-sm text-ink/70 max-w-md mx-auto">
                  Essayez un autre mot-clé, retirez un filtre ou parcourez toutes les catégories.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button onClick={reset} className="btn-primary !py-2.5 !px-5 text-sm">Réinitialiser les filtres</button>
                  <Link to="/boutiques" className="btn-outline !py-2.5 !px-5 text-sm">Voir les boutiques</Link>
                </div>
              </div>
            )}

            <p className="mt-10 text-xs text-leaf/50">
              Prix affichés à titre de démonstration. La disponibilité est indicative.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
