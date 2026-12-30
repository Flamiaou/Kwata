import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="bg-sand min-h-[70vh] flex items-center">
      <div className="container-page py-16 text-center">
        <p className="font-heading text-8xl font-extrabold text-plantain">404</p>
        <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-bold text-leaf">Cette page n'existe pas</h1>
        <p className="mt-4 text-ink/70 max-w-md mx-auto">
          Le chemin que vous cherchez n'est pas disponible. Mais les bons produits du quartier, eux, vous attendent.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/" className="btn-primary"><Home className="h-4 w-4" /> Retour à l'accueil</Link>
          <Link to="/produits" className="btn-outline"><Search className="h-4 w-4" /> Voir les produits</Link>
        </div>
      </div>
    </div>
  );
}
