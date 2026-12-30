import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBasket } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function CartToast() {
  const { lastAdded } = useCart();
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    if (!lastAdded) return;
    setName(lastAdded.name);
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2200);
    return () => clearTimeout(t);
  }, [lastAdded?.at]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] animate-fade-up">
      <div className="flex items-center gap-3 rounded-2xl bg-leaf px-4 py-3 text-white shadow-lifted">
        <CheckCircle2 className="h-5 w-5 text-plantain flex-shrink-0" />
        <div className="pr-2">
          <p className="text-sm font-semibold">Ajouté au panier</p>
          <p className="text-xs text-white/75">{name}</p>
        </div>
        <Link to="/panier" className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-plantain px-3 py-1.5 text-xs font-semibold text-leaf hover:bg-plantain-300">
          <ShoppingBasket className="h-3.5 w-3.5" />
          Voir
        </Link>
      </div>
    </div>
  );
}
