# Kwata

**Le marché du quartier, jusqu'à votre porte.**

Kwata est une plateforme web de démonstration qui rassemble les épiceries africaines d'un quartier (pilote : Guillotière, Lyon) pour permettre aux clients de découvrir des produits, comparer les boutiques, composer un panier et planifier une livraison à domicile.

> ⚠️ **Projet de démonstration** : les produits, boutiques, prix, commandes et paiements affichés sont fictifs. Aucun paiement réel n'est effectué.

## ✨ Fonctionnalités

- **Accueil immersif** : proposition de valeur claire, recherche, suggestions, sélection de code postal, catégories, produits populaires, boutiques, histoire de Kwata.
- **Catalogue produits** : recherche dynamique avec synonymes (ex. « bâton de manioc » ↔ bobolo/chikwangue/miondo), filtres par catégorie/boutique/disponibilité, tri.
- **Fiches produits** : photo, prix, boutique, disponibilité, quantité, ingrédients, allergènes, conservation (les infos non renseignées ne sont pas inventées).
- **Boutiques** : pages boutiques avec catalogue dédié.
- **Panier** : ajout/suppression/modification de quantité, calcul sous-total/frais/total, persistance LocalStorage.
- **Commande (démo)** : coordonnées, adresse, créneau de livraison, instructions, préférence en cas d'indisponibilité (remplacement soumis à validation ou remboursement), confirmation avec code de remise à 4 chiffres.
- **Espace client (démo)** : connexion/inscription simulée, profil, adresses, historique, « recommander mon dernier panier », suivi de commande.
- **Espace commerçant (démo)** : commandes à préparer, accepter/signaler produit manquant/marquer prêt, gestion de disponibilité.
- **Espace livreur (démo)** : tournées, récupération, livraison, code de remise.
- **PWA** : manifest, icônes, service worker, page hors connexion (sans mise en cache de données personnelles).
- **UI/UX** : identité Kwata (vert #0E3B2C, jaune #FFC933, rouge #A3154A), typographies Bricolage Grotesque/Figtree, motif « ficelle manioc », responsive mobile/tablette/desktop.

## 🧱 Stack

- React + TypeScript + Vite
- Tailwind CSS
- React Router (BrowserRouter, URLs propres — fallback `404.html` généré au build pour GitHub Pages, ex. `/Kwata/admin`)
- Lucide React (icônes)
- LocalStorage (panier, compte démo, commandes démo)

## 📁 Arborescence

```text
.
├── .github/workflows/deploy.yml   # Déploiement GitHub Pages
├── public/
│   ├── favicon.svg
│   ├── og-image.svg
│   ├── manifest.webmanifest
│   ├── sw.js                      # Service worker (cache statique uniquement)
│   ├── offline.html
│   └── icons/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── home/                  # Sections de la page d'accueil
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Logo.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ShopCard.tsx
│   │   ├── SearchBar.tsx
│   │   ├── CartToast.tsx
│   │   └── ScrollToTop.tsx
│   ├── context/                   # CartContext, AuthContext
│   ├── data/                      # Produits, boutiques, catégories, constantes
│   ├── hooks/
│   ├── layouts/                   # Layout principal
│   ├── pages/                     # Pages (accueil, catalogue, panier, commande, comptes...)
│   ├── services/                  # recherche, formatage, storage
│   ├── styles/                    # Tailwind + styles globaux
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 🚀 Lancer le projet en local

### Prérequis
- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Développement

```bash
npm run dev
```

Puis ouvrir l'URL affichée (généralement `http://localhost:5173`).

### Vérification TypeScript

```bash
npm run lint
```

### Build de production

```bash
npm run build
```

### Prévisualiser le build

```bash
npm run preview
```

## 🌐 Déploiement sur GitHub Pages

Le projet est configuré pour un déploiement automatique via GitHub Actions (`.github/workflows/deploy.yml`).

### 1. Créer le repository GitHub

```bash
git init
git add .
git commit -m "Initial commit - Kwata"
git branch -M main
git remote add origin https://github.com/<votre-utilisateur>/<votre-repo>.git
git push -u origin main
```

### 2. Activer GitHub Pages

1. Ouvrir le repository sur GitHub.
2. Aller dans **Settings** → **Pages**.
3. Dans **Build and deployment**, choisir **Source : GitHub Actions**.
4. Pousser sur `main` (ou relancer le workflow dans l'onglet **Actions**).

Le workflow :
- installe les dépendances,
- build le projet,
- publie le dossier `dist` sur GitHub Pages.

### 3. Base URL (important)

Le workflow définit automatiquement :

```bash
BASE_PATH=/<nom-du-repo>/
```

Cela permet au site de fonctionner sur :

```text
https://<utilisateur>.github.io/<nom-du-repo>/
```

#### Cas d'un domaine personnalisé / site utilisateur
Si vous utilisez un domaine personnalisé ou un repo `username.github.io`, modifiez la variable `BASE_PATH` dans `.github/workflows/deploy.yml` :

```yaml
env:
  BASE_PATH: /
```

Vous pouvez aussi définir `BASE_PATH` manuellement en local avant le build :

```bash
# Windows PowerShell
$env:BASE_PATH="/Kwata/"; npm run build

# macOS/Linux
BASE_PATH="/Kwata/" npm run build
```

## 🔧 Configuration

Les coordonnées et paramètres de démonstration sont centralisés dans :

- `src/data/constants.ts` (contact, frais de livraison, minimum, créneaux, zone pilote)
- `src/data/products.ts` (catalogue démo)
- `src/data/shops.ts` (boutiques démo)
- `src/data/categories.ts` (catégories)

## 🔌 Préparation backend (version réelle)

L'architecture est pensée pour brancher ensuite :

- **Supabase** : authentification, base de données, stockage images.
- **Stripe Connect / Mangopay** : paiements marketplace.
- **Notifications** : e-mail / SMS (confirmation, suivi).
- **Géolocalisation** : adresses, zones de livraison, tournées.
- **Stocks & commandes** : gestion temps réel côté boutiques.
- **Admin** : tableau de bord d'administration.

> GitHub Pages héberge uniquement du statique : la connexion backend/paiement réelle doit être ajoutée via des services externes sécurisés.

## ⚠️ Limites connues (démo statique)

- Authentification simulée (pas de vrais comptes).
- Paiement simulé (aucun encaissement).
- Commandes/stock/statuts stockés localement dans le navigateur.
- Formulaire de contact sans envoi réel (pas de backend).
- Données de catalogue fictives à remplacer par des données réelles validées.

## 📄 Licence

Projet de démonstration Kwata. Tous droits réservés.
