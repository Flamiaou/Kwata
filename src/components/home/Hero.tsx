import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, CheckCircle2, Truck } from 'lucide-react';
import { SearchBar } from '../SearchBar';
import { SERVED_POSTAL_PREFIXES } from '../../data/constants';

const suggestions = ['Bobolo', 'Plantain', 'Attiéké', 'Ndolé', 'Miondo', 'Chikwangue', 'Épices africaines'];

export function Hero() {
  const [postalCode, setPostalCode] = useState('');
  const [postalStatus, setPostalStatus] = useState<'idle' | 'ok' | 'no'>('idle');
  const navigate = useNavigate();

  const checkPostal = () => {
    const pc = postalCode.trim();
    if (!/^\d{5}$/.test(pc)) {
      setPostalStatus('no');
      return;
    }
    if (SERVED_POSTAL_PREFIXES.includes(pc)) setPostalStatus('ok');
    else setPostalStatus('no');
  };

  return (
    <section className="relative overflow-hidden bg-sand">
      {/* background motif */}
      <div className="absolute inset-0 weave-pattern pointer-events-none" />
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-plantain/20 blur-3xl" />
      <div className="absolute bottom-0 -left-16 h-64 w-64 rounded-full bg-bissap/10 blur-3xl" />

      <div className="container-page relative py-10 sm:py-14 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="max-w-2xl">
            <p className="section-kicker animate-fade-up">
              <span className="inline-block h-2 w-2 rounded-full bg-plantain" />
              La marketplace des épiceries africaines à Lyon
            </p>
            <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight text-leaf sm:text-5xl lg:text-6xl animate-fade-up stagger-1">
              Vos produits africains préférés,{' '}
              <span className="relative inline-block text-bissap">
                sans quitter
                <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 300 12" fill="none" aria-hidden="true">
                  <path d="M2 9C50 3 100 2 150 5C200 8 250 6 298 3" stroke="#FFC933" strokeWidth="5" strokeLinecap="round"/>
                </svg>
              </span>{' '}
              votre quartier.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75 animate-fade-up stagger-2">
              Retrouvez les épiceries africaines de Lyon sur une seule plateforme. Commandez vos produits préférés et recevez-les directement chez vous.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 animate-fade-up stagger-3">
              <Link to="/produits" className="btn-primary">
                Découvrir les produits
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/boutiques" className="btn-outline">
                Voir les boutiques
              </Link>
            </div>

            {/* Search */}
            <div className="mt-8 animate-fade-up stagger-4">
              <p className="mb-2 text-sm font-semibold text-leaf">Que recherchez-vous aujourd'hui ?</p>
              <SearchBar size="large" />
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => navigate(`/produits?q=${encodeURIComponent(s)}`)}
                    className="rounded-full border border-leaf/10 bg-white px-3 py-1.5 text-xs font-medium text-leaf/75 transition-colors hover:border-plantain hover:bg-plantain/10 hover:text-leaf"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Postal code */}
            <div className="mt-6 rounded-2xl border border-leaf/10 bg-white/80 p-4 backdrop-blur-sm animate-fade-up stagger-5">
              <label htmlFor="postal-hero" className="flex items-center gap-2 text-sm font-semibold text-leaf">
                <MapPin className="h-4 w-4 text-bissap" />
                Vérifier votre zone de livraison
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  id="postal-hero"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={postalCode}
                  onChange={(e) => { setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 5)); setPostalStatus('idle'); }}
                  placeholder="Votre code postal (ex. 69007)"
                  className="input-field sm:max-w-xs"
                />
                <button type="button" onClick={checkPostal} className="btn-secondary !py-3 whitespace-nowrap">
                  Vérifier
                </button>
              </div>
              {postalStatus === 'ok' && (
                <p className="mt-2 flex items-center gap-2 text-sm text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Bonne nouvelle ! Votre zone est couverte par le pilote Kwata.
                </p>
              )}
              {postalStatus === 'no' && (
                <p className="mt-2 text-sm text-bissap">
                  {postalCode.trim().length === 5
                    ? "Cette zone n'est pas encore couverte. Le pilote démarre sur le secteur Guillotière (Lyon)."
                    : 'Veuillez saisir un code postal valide à 5 chiffres.'}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-leaf/70">
              <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-plantain" />5 boutiques pilotes</span>
              <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-plantain" />Paiement simulé (démo)</span>
              <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-plantain" />Lyon — Guillotière</span>
            </div>
          </div>

          {/* Visual */}
          <div className="relative animate-fade-up stagger-2">
            <div className="relative mx-auto max-w-[620px]">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-plantain/20 rotate-2" />
              <div className="absolute -inset-4 rounded-[2.5rem] border-2 border-leaf/10 -rotate-1" />
              <div className="relative overflow-hidden rounded-[2rem] shadow-lifted">
                <img
                  src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1400&auto=format&fit=crop"
                  alt="Étal coloré de fruits, légumes et produits frais sur un marché"
                  className="h-[420px] w-full object-cover sm:h-[520px]"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-leaf/40 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                  <div className="rounded-2xl bg-white/95 px-4 py-3 shadow-soft backdrop-blur-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-bissap">Le panier du quartier</p>
                    <p className="mt-1 font-heading text-lg font-bold text-leaf">Frais. Proche. Fiable.</p>
                  </div>
                  <div className="rounded-2xl bg-leaf px-4 py-3 text-white shadow-soft">
                    <p className="flex items-center gap-2 text-sm font-semibold"><Truck className="h-4 w-4 text-plantain" /> Livraison dès 18 h</p>
                  </div>
                </div>
              </div>

              {/* floating card */}
              <div className="absolute -left-4 top-10 hidden rounded-2xl bg-white p-4 shadow-lifted sm:block animate-fade-up stagger-4">
                <p className="text-xs font-semibold text-leaf/60">Votre commande</p>
                <div className="mt-2 flex items-center gap-3">
                  <img src="https://images.unsplash.com/photo-1528825871115-3581a5387919?q=80&w=200&auto=format&fit=crop" alt="Plantain" className="h-12 w-12 rounded-xl object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-leaf">Plantain mûr</p>
                    <p className="text-xs text-bissap font-medium">Prêt à être livré</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* bottom wave */}
      <div className="h-6 bg-gradient-to-r from-leaf via-leaf-400 to-leaf" />
    </section>
  );
}
