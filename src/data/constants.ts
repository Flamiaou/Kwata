export const DELIVERY_FEE = 5.9;
export const MIN_ORDER = 30;
export const DELIVERY_SLOTS = [
  { id: 'lun-ven-18-21', label: 'Lundi au vendredi — 18 h à 21 h', day: 'Lundi au vendredi', time: '18 h – 21 h' },
  { id: 'sam-10-13', label: 'Samedi — 10 h à 13 h', day: 'Samedi', time: '10 h – 13 h' },
] as const;

export const DELIVERY_CUTOFF_NOTE =
  'Pour une livraison le soir même, la commande doit être passée avant 15 h.';

export const PILOT_ZONE = 'Lyon — secteur Guillotière (pilote)';

export const DEMO_NOTE = 'Prix et commandes de démonstration.';

// Postal codes we "serve" in demo (Lyon area) - simple demo validation
export const SERVED_POSTAL_PREFIXES = ['69001', '69002', '69003', '69004', '69005', '69006', '69007', '69008', '69009'];

export const CONTACT = {
  email: 'bonjour@kwata.fr',
  phone: '+33 4 00 00 00 00',
  phoneNote: 'Coordonnées de démonstration — à configurer avant le lancement.',
  address: 'Lyon, France',
  instagram: 'https://www.instagram.com/kwata',
  tiktok: 'https://www.tiktok.com/@kwata',
};
