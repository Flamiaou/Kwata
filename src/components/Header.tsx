import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBasket, User, X, Phone } from 'lucide-react';
import { Logo } from './Logo';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Accueil' },
  { to: '/boutiques', label: 'Nos boutiques' },
  { to: '/produits', label: 'Nos produits' },
  { to: '/comment-ca-marche', label: 'Comment ça marche ?' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pop, setPop] = useState(false);
  const { itemCount, lastAdded } = useCart();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname, location.hash]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!lastAdded) return;
    setPop(true);
    const t = setTimeout(() => setPop(false), 350);
    return () => clearTimeout(t);
  }, [lastAdded?.at]);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 shadow-soft backdrop-blur-md' : 'bg-sand/90 backdrop-blur-sm'}`}>
      {/* Top ribbon */}
      <div className="bg-leaf text-white">
        <div className="container-page flex h-9 items-center justify-between text-xs sm:text-sm">
          <p className="flex items-center gap-2 truncate">
            <span className="inline-block h-2 w-2 rounded-full bg-plantain" />
            <span className="truncate">Livraison à Lyon (Guillotière) — <span className="text-plantain font-medium">pilote en cours</span></span>
          </p>
          <a href="tel:+33400000000" className="hidden sm:inline-flex items-center gap-1.5 text-white/80 hover:text-plantain transition-colors">
            <Phone className="h-3.5 w-3.5" />
            <span>04 00 00 00 00</span>
          </a>
        </div>
      </div>

      <div className="container-page">
        <div className="flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex-shrink-0" aria-label="Kwata - Accueil">
            <Logo />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation principale">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    isActive ? 'bg-leaf/5 text-leaf' : 'text-leaf/75 hover:text-leaf hover:bg-leaf/5'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/compte"
              className="hidden md:inline-flex items-center gap-2 rounded-full border border-leaf/15 px-4 py-2.5 text-sm font-semibold text-leaf transition-all hover:border-leaf/30 hover:bg-leaf/5"
            >
              <User className="h-4 w-4" />
              <span>{isAuthenticated ? (user?.firstName || 'Mon compte') : 'Se connecter'}</span>
            </Link>

            <Link
              to="/panier"
              className="relative inline-flex items-center gap-2 rounded-full bg-leaf px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-leaf-400"
              aria-label={`Panier, ${itemCount} article${itemCount > 1 ? 's' : ''}`}
            >
              <span className={pop ? 'animate-cart-pop inline-flex' : 'inline-flex'}>
                <ShoppingBasket className="h-5 w-5" />
              </span>
              <span className="hidden sm:inline">Panier</span>
              {itemCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-plantain px-1 text-[11px] font-bold text-leaf shadow">
                  {itemCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-leaf/15 text-leaf lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {open && (
        <div id="mobile-nav" className="border-t border-leaf/10 bg-white lg:hidden animate-fade-in">
          <nav className="container-page flex flex-col py-4" aria-label="Navigation mobile">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                    isActive ? 'bg-leaf/5 text-leaf' : 'text-leaf/80 hover:bg-leaf/5'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 border-t border-leaf/10 pt-3">
              <Link
                to="/compte"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold text-leaf hover:bg-leaf/5"
              >
                <User className="h-5 w-5 text-bissap" />
                {isAuthenticated ? `Mon compte (${user?.firstName || 'client'})` : 'Se connecter'}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
