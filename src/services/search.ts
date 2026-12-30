import { products } from '../data/products';
import { shops } from '../data/shops';
import { categories } from '../data/categories';
import { normalizeText } from './format';
import type { Product, SearchFilters } from '../types';

export interface SearchSuggestion {
  type: 'product' | 'category' | 'shop' | 'query';
  label: string;
  sublabel?: string;
  to: string;
}

// Extra synonym groups to expand queries (bidirectional)
const SYNONYM_GROUPS: string[][] = [
  ['bobolo', 'baton de manioc', 'bâton de manioc', 'chikwangue', 'miondo', 'kwanga', 'manioc fermente'],
  ['plantain', 'banane plantain', 'alloco'],
  ['attieke', 'attiéké', 'semoule de manioc'],
  ['gombo', 'okro', 'okra'],
  ['bissap', 'hibiscus', 'fleur d hibiscus'],
  ['piment', 'chili'],
  ['arachide', 'peanut', 'pistache'],
  ['ndole', 'ndolé', 'vernonia'],
  ['gari', 'garri'],
  ['feuilles', 'legumes feuilles', 'légumes feuilles'],
];

function expandQueryTerms(query: string): string[] {
  const n = normalizeText(query);
  if (!n) return [];
  const terms = new Set<string>([n]);
  // add individual words
  n.split(/\s+/).filter(Boolean).forEach((w) => terms.add(w));
  // expand via synonym groups
  for (const group of SYNONYM_GROUPS) {
    const normalizedGroup = group.map(normalizeText);
    const matches = normalizedGroup.some((g) => n.includes(g) || g.includes(n));
    if (matches) {
      normalizedGroup.forEach((g) => terms.add(g));
    }
  }
  return Array.from(terms).filter((t) => t.length >= 2);
}

export function productMatchesQuery(product: Product, query: string): boolean {
  const terms = expandQueryTerms(query);
  if (terms.length === 0) return true;
  const shop = shops.find((s) => s.id === product.shopId);
  const category = categories.find((c) => c.id === product.categoryId);
  const haystack = normalizeText(
    [
      product.name,
      product.description,
      ...(product.keywords || []),
      shop?.name || '',
      shop?.quartier || '',
      category?.name || '',
    ].join(' ')
  );
  // Match if any meaningful term is found (OR for synonyms, but prefer relevance by scoring)
  return terms.some((t) => haystack.includes(t));
}

export function scoreProduct(product: Product, query: string): number {
  const n = normalizeText(query);
  if (!n) return 0;
  let score = 0;
  const name = normalizeText(product.name);
  const keywords = (product.keywords || []).map(normalizeText);
  const desc = normalizeText(product.description);
  if (name === n) score += 100;
  if (name.includes(n)) score += 40;
  if (keywords.some((k) => k === n)) score += 35;
  if (keywords.some((k) => k.includes(n) || n.includes(k))) score += 20;
  if (desc.includes(n)) score += 8;
  // synonym expansion bonus
  const terms = expandQueryTerms(query);
  for (const t of terms) {
    if (name.includes(t)) score += 10;
    if (keywords.some((k) => k.includes(t))) score += 8;
  }
  if (product.popular) score += 2;
  if (product.inStock) score += 1;
  return score;
}

export function searchProducts(filters: SearchFilters): Product[] {
  let list = [...products];
  if (filters.categoryId && filters.categoryId !== 'all') {
    list = list.filter((p) => p.categoryId === filters.categoryId);
  }
  if (filters.shopId && filters.shopId !== 'all') {
    list = list.filter((p) => p.shopId === filters.shopId);
  }
  if (filters.inStockOnly) {
    list = list.filter((p) => p.inStock);
  }
  const q = (filters.query || '').trim();
  if (q) {
    list = list.filter((p) => productMatchesQuery(p, q));
  }

  switch (filters.sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      list.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
      break;
    case 'relevance':
    default:
      if (q) {
        list.sort((a, b) => scoreProduct(b, q) - scoreProduct(a, q) || a.name.localeCompare(b.name, 'fr'));
      } else {
        list.sort((a, b) => Number(b.popular) - Number(a.popular) || a.name.localeCompare(b.name, 'fr'));
      }
      break;
  }
  return list;
}

export function getSuggestions(query: string, limit = 6): SearchSuggestion[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const n = normalizeText(q);
  const suggestions: SearchSuggestion[] = [];

  // Product name matches
  const matchedProducts = products
    .filter((p) => productMatchesQuery(p, q))
    .slice(0, 4);
  for (const p of matchedProducts) {
    suggestions.push({
      type: 'product',
      label: p.name,
      sublabel: 'Produit',
      to: `/produits/${p.slug}`,
    });
  }

  // Category matches
  for (const c of categories) {
    const cn = normalizeText(c.name);
    if (cn.includes(n) || n.includes(cn)) {
      suggestions.push({ type: 'category', label: c.name, sublabel: 'Catégorie', to: `/produits?categorie=${c.id}` });
    }
  }

  // Shop matches
  for (const s of shops) {
    const sn = normalizeText(s.name);
    if (sn.includes(n) || n.includes(sn)) {
      suggestions.push({ type: 'shop', label: s.name, sublabel: 'Boutique', to: `/boutiques/${s.id}` });
    }
  }

  // Generic query suggestion
  if (!suggestions.some((s) => normalizeText(s.label) === n)) {
    suggestions.unshift({ type: 'query', label: q, sublabel: 'Rechercher', to: `/produits?q=${encodeURIComponent(q)}` });
  }

  // Deduplicate by label+to
  const seen = new Set<string>();
  return suggestions.filter((s) => {
    const k = s.label + '|' + s.to;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, limit);
}
