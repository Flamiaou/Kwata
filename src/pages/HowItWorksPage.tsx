import { HowItWorks } from '../components/home/HowItWorks';
import { DeliverySection } from '../components/home/DeliverySection';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function HowItWorksPage() {
  return (
    <div className="bg-sand">
      <div className="bg-leaf text-white weave-pattern-dark">
        <div className="container-page py-10 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-plantain">Comment ça marche ?</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold">Simple comme un passage au marché.</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Kwata vous aide à commander vos produits africains préférés auprès des épiceries de quartier, puis à vous faire livrer.
          </p>
        </div>
      </div>

      <HowItWorks />
      <DeliverySection />

      <section className="py-14 bg-white">
        <div className="container-page text-center">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-leaf">Prêt à essayer ?</h2>
          <p className="mt-3 text-ink/70">Parcourez les produits disponibles et composez votre premier panier.</p>
          <Link to="/produits" className="btn-primary mt-6 inline-flex">
            Découvrir les produits <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
