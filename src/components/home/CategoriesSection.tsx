import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { categories } from '../../data/categories';

export function CategoriesSection() {
  return (
    <section className="py-16 sm:py-20 bg-white" id="categories">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="section-kicker">Nos rayons</p>
            <h2 className="mt-3 section-title">Des produits qui ont du goût.</h2>
            <p className="mt-4 max-w-2xl text-lg text-ink/70">
              Parcourez les rayons de vos épiceries africaines préférées et retrouvez les essentiels de la cuisine d'ici et d'ailleurs.
            </p>
          </div>
          <Link to="/produits" className="inline-flex items-center gap-2 font-semibold text-bissap hover:text-bissap-600 transition-colors">
            Voir tous les produits <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              to={`/produits?categorie=${cat.id}`}
              className={`group relative overflow-hidden rounded-3xl bg-leaf shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lifted ${idx === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
            >
              <div className="absolute inset-0">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-leaf/90 via-leaf/35 to-leaf/10" />
              </div>
              <div className="relative flex min-h-[240px] flex-col justify-end p-6">
                <span className="inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-plantain backdrop-blur-sm">
                  Rayon
                </span>
                <h3 className="mt-3 font-heading text-2xl font-bold text-white">{cat.name}</h3>
                <p className="mt-2 text-sm text-white/80 max-w-xs">{cat.description}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-plantain">
                  Découvrir <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
