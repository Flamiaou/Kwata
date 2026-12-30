import type { Shop } from '../types';

export const shops: Shop[] = [
  {
    id: 'saveurs-du-quartier',
    name: 'Saveurs du Quartier',
    description:
      'Une épicerie de quartier conviviale qui met à l\'honneur les produits frais et les indispensables de la cuisine africaine au quotidien.',
    quartier: 'Guillotière, Lyon 7e',
    address: '12 rue de la Demo, 69007 Lyon (adresse de démonstration)',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop',
    tags: ['Frais', 'Épicerie', 'Produits du quotidien'],
    openingHours: 'Lun–Sam : 9 h – 20 h',
    pickupNote: 'Boutique partenaire de démonstration.',
  },
  {
    id: 'maison-manioc',
    name: 'Maison Manioc',
    description:
      'Le spécialiste des dérivés du manioc : bobolo, miondo, chikwangue, farines et produits sélectionnés avec soin.',
    quartier: 'Guillotière, Lyon 3e',
    address: '28 avenue de la Demo, 69003 Lyon (adresse de démonstration)',
    image: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=1200&auto=format&fit=crop',
    tags: ['Manioc', 'Tubercules', 'Tradition'],
    openingHours: 'Lun–Sam : 10 h – 19 h 30',
    pickupNote: 'Boutique partenaire de démonstration.',
  },
  {
    id: 'chez-aissatou',
    name: 'Chez Aïssatou',
    description:
      'Une cuisine de cœur et une épicerie généreuse : condiments, feuilles, boissons maison et produits traditionnels.',
    quartier: 'Guillotière, Lyon 7e',
    address: '5 place de la Demo, 69007 Lyon (adresse de démonstration)',
    image: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?q=80&w=1200&auto=format&fit=crop',
    tags: ['Traditionnel', 'Boissons', 'Condiments'],
    openingHours: 'Mar–Sam : 10 h – 19 h',
    pickupNote: 'Boutique partenaire de démonstration.',
  },
  {
    id: 'soleil-dafrique',
    name: 'Soleil d’Afrique',
    description:
      'Fruits, légumes et épices colorées pour retrouver le goût des marchés africains, au cœur de Lyon.',
    quartier: 'Guillotière, Lyon 7e',
    address: '44 cours de la Demo, 69007 Lyon (adresse de démonstration)',
    image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1200&auto=format&fit=crop',
    tags: ['Fruits & légumes', 'Épices', 'Frais'],
    openingHours: 'Lun–Sam : 8 h 30 – 19 h 30',
    pickupNote: 'Boutique partenaire de démonstration.',
  },
  {
    id: 'le-panier-de-lyon',
    name: 'Le Panier de Lyon',
    description:
      'L\'épicerie africaine pratique pour faire toutes vos courses en un seul endroit : sec, frais et boissons.',
    quartier: 'Guillotière, Lyon 3e',
    address: '9 rue de la Demo, 69003 Lyon (adresse de démonstration)',
    image: 'https://images.unsplash.com/photo-1601600576337-c1d8a0d1373c?q=80&w=1200&auto=format&fit=crop',
    tags: ['Épicerie sèche', 'Boissons', 'Tout-en-un'],
    openingHours: 'Lun–Sam : 9 h – 20 h',
    pickupNote: 'Boutique partenaire de démonstration.',
  },
];

export const getShopById = (id: string) => shops.find((s) => s.id === id);
