import type { Category } from '../types';

export const categories: Category[] = [
  {
    id: 'fruits-legumes',
    name: 'Fruits & légumes',
    description: 'Plantains, gombos, feuilles fraîches et produits du quotidien.',
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?q=80&w=1200&auto=format&fit=crop',
    accent: '#4F8A3A',
  },
  {
    id: 'manioc-tubercules',
    name: 'Manioc & tubercules',
    description: 'Bobolo, miondo, chikwangue, ignames et bâtons de manioc.',
    image: 'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?q=80&w=1200&auto=format&fit=crop',
    accent: '#C68A2C',
  },
  {
    id: 'epicerie-seche',
    name: 'Épicerie sèche',
    description: 'Riz, farines, gari, conserves et essentiels du placard.',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1200&auto=format&fit=crop',
    accent: '#B86A3A',
  },
  {
    id: 'epices-condiments',
    name: 'Épices & condiments',
    description: 'Piments, sauces, épices et mélanges qui réveillent les plats.',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=1200&auto=format&fit=crop',
    accent: '#A3154A',
  },
  {
    id: 'boissons',
    name: 'Boissons africaines',
    description: 'Bissap, gingembre, jus de fruits et boissons traditionnelles.',
    image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?q=80&w=1200&auto=format&fit=crop',
    accent: '#8B2E4A',
  },
  {
    id: 'produits-traditionnels',
    name: 'Produits traditionnels',
    description: 'Feuilles, poudres, beurres et ingrédients de recettes d\'ici et d\'ailleurs.',
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?q=80&w=1200&auto=format&fit=crop',
    accent: '#0E3B2C',
  },
];

export const getCategoryById = (id: string) => categories.find((c) => c.id === id);
