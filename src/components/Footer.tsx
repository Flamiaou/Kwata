import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone, Clock } from 'lucide-react';
import { Logo } from './Logo';
import { CONTACT } from '../data/constants';

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.04.88.1V9.01a6.33 6.33 0 0 0-.88-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.16 8.16 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.02-.06z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="bg-leaf text-white">
      {/* top accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-plantain via-bissap to-plantain" />

      <div className="container-page py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo variant="light" />
            <p className="mt-5 font-heading text-xl text-plantain">
              Le marché du quartier, jusqu'à votre porte.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              Kwata rassemble les épiceries africaines de Lyon sur une seule plateforme pour vous faire gagner du temps, sans renoncer au goût.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-plantain hover:text-leaf"
                aria-label="Instagram Kwata"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href={CONTACT.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-plantain hover:text-leaf"
                aria-label="TikTok Kwata"
              >
                <TikTokIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-base font-semibold text-white">Navigation</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                { to: '/', label: 'Accueil' },
                { to: '/boutiques', label: 'Nos boutiques' },
                { to: '/produits', label: 'Nos produits' },
                { to: '/comment-ca-marche', label: 'Comment ça marche ?' },
                { to: '/panier', label: 'Mon panier' },
                { to: '/compte', label: 'Mon compte' },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-white/75 transition-colors hover:text-plantain">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Espaces */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-base font-semibold text-white">Espaces</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/commercant" className="text-white/75 hover:text-plantain transition-colors">Espace commerçant</Link></li>
              <li><Link to="/livreur" className="text-white/75 hover:text-plantain transition-colors">Espace livreur</Link></li>
              <li><Link to="/admin" className="text-white/75 hover:text-plantain transition-colors">Panel admin (démo)</Link></li>
              <li><Link to="/contact" className="text-white/75 hover:text-plantain transition-colors">Contact</Link></li>
              <li><Link to="/mentions-legales" className="text-white/75 hover:text-plantain transition-colors">Mentions légales</Link></li>
              <li><Link to="/confidentialite" className="text-white/75 hover:text-plantain transition-colors">Politique de confidentialité</Link></li>
              <li><Link to="/cgv" className="text-white/75 hover:text-plantain transition-colors">Conditions générales</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h3 className="font-heading text-base font-semibold text-white">Contact</h3>
            <ul className="mt-4 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-plantain" />
                <span className="text-white/75">{CONTACT.address}<br /><span className="text-white/50">Secteur pilote : Guillotière</span></span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-plantain" />
                <a href={`mailto:${CONTACT.email}`} className="text-white/75 hover:text-plantain transition-colors">{CONTACT.email}</a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-plantain" />
                <div>
                  <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="text-white/75 hover:text-plantain transition-colors">{CONTACT.phone}</a>
                  <p className="text-xs text-white/45 mt-0.5">Coordonnées de démonstration.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-plantain" />
                <span className="text-white/75">Lun–ven : 18 h – 21 h<br />Samedi : 10 h – 13 h</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Kwata. Tous droits réservés.</p>
          <p className="max-w-xl">
            Site de démonstration — prix, produits, boutiques et commandes affichés à titre illustratif. Aucun paiement réel n'est encaissé.
          </p>
        </div>
      </div>
    </footer>
  );
}
