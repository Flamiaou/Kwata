import { Hero } from '../components/home/Hero';
import { CategoriesSection } from '../components/home/CategoriesSection';
import { PopularProducts } from '../components/home/PopularProducts';
import { ShopsSection } from '../components/home/ShopsSection';
import { HowItWorks } from '../components/home/HowItWorks';
import { DeliverySection } from '../components/home/DeliverySection';
import { StorySection } from '../components/home/StorySection';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Clock, HeartHandshake } from 'lucide-react';

export function HomePage() {
  return (
    <>
      <Hero />

      {/* Trust strip */}
      <section className="border-y border-leaf/5 bg-white py-6">
        <div className="container-page grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-plantain/15 text-leaf">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-leaf">Commerces de proximité</p>
              <p className="text-xs text-ink/60">Soutenez les épiceries de votre quartier.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-plantain/15 text-leaf">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-leaf">Créneaux fiables</p>
              <p className="text-xs text-ink/60">Livraison organisée par tournée de quartier.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-plantain/15 text-leaf">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-leaf">Commande claire</p>
              <p className="text-xs text-ink/60">Prix visibles, suivi et code de remise.</p>
            </div>
          </div>
        </div>
      </section>

      <CategoriesSection />
      <PopularProducts />
      <ShopsSection />
      <HowItWorks />
      <DeliverySection />
      <StorySection />

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-leaf py-16 sm:py-20 text-white">
        <div className="absolute inset-0 weave-pattern-dark" />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-plantain/20 blur-3xl" />
        <div className="container-page relative text-center">
          <p className="section-kicker justify-center text-plantain">Prêt à goûter ?</p>
          <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Le marché du quartier vous attend.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">
            Découvrez les produits africains disponibles près de chez vous et faites-vous livrer à Lyon.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/produits" className="btn-secondary !bg-plantain !text-leaf">
              Découvrir les produits <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/boutiques" className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-6 py-3 font-semibold text-white hover:bg-white/10 transition-colors">
              Voir les boutiques
            </Link>
          </div>
          <p className="mt-6 text-sm text-white/50">Démonstration du pilote Kwata — secteur Guillotière, Lyon.</p>
        </div>
      </section>
    </>
  );
}
