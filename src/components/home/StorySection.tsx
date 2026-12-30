import { Heart } from 'lucide-react';

export function StorySection() {
  return (
    <section className="py-16 sm:py-20 bg-sand weave-pattern" id="notre-histoire">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] bg-bissap/10 -rotate-1" />
            <div className="relative overflow-hidden rounded-[2rem] shadow-lifted">
              <img
                src="https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=1400&auto=format&fit=crop"
                alt="Préparation de produits alimentaires traditionnels dans une cuisine chaleureuse"
                className="h-[420px] w-full object-cover sm:h-[520px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-leaf/30 to-transparent" />
            </div>
            <div className="absolute -bottom-5 -right-2 sm:right-6 rounded-2xl bg-white p-5 shadow-lifted max-w-[280px]">
              <p className="font-heading text-2xl font-bold text-leaf">Né à Lyon.</p>
              <p className="mt-1 text-sm text-ink/70">Pensé pour les quartiers, les familles et les commerces de proximité.</p>
            </div>
          </div>

          <div>
            <p className="section-kicker">
              <Heart className="h-4 w-4" />
              Notre histoire
            </p>
            <h2 className="mt-3 section-title">Une idée simple, née d'un besoin réel.</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/75">
              <p>
                Kwata est né d'un constat simple : trouver certains produits africains à Lyon demande parfois du temps et beaucoup de déplacements.
              </p>
              <p>
                Tout est parti d'une recherche de bâton de manioc (bobolo) pour le réveillon. Trouver un vendeur, vérifier la disponibilité et organiser la livraison a rapidement montré qu'il manquait une solution simple.
              </p>
              <p>
                Kwata veut rapprocher les épiceries africaines de leurs clients en réunissant leurs produits sur une seule plateforme.
              </p>
              <p className="font-semibold text-leaf">
                Notre ambition : faire vivre les commerces de proximité et rendre les produits africains accessibles à tous.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="chip bg-white border border-leaf/10">🧡 Proximité</span>
              <span className="chip bg-white border border-leaf/10">🛍️ Commerces locaux</span>
              <span className="chip bg-white border border-leaf/10">🌿 Fierté culturelle</span>
              <span className="chip bg-white border border-leaf/10">📦 Simplicité</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
