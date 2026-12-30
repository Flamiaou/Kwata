export function LegalPage() {
  return (
    <div className="bg-sand min-h-screen">
      <div className="container-page py-12 sm:py-16 max-w-4xl">
        <p className="section-kicker">Informations légales</p>
        <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Mentions légales</h1>
        <p className="mt-4 text-ink/70">Dernière mise à jour : mars 2026.</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-ink/80">
          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Éditeur du site</h2>
            <p className="mt-3">
              <strong>Kwata</strong> — projet de marketplace locale dédié aux produits africains.<br />
              Statut : projet en phase de pilote / démonstration.<br />
              Siège : Lyon, France (adresse complète à compléter avant lancement).<br />
              E-mail : bonjour@kwata.fr (coordonnée de démonstration).<br />
              Téléphone : +33 4 00 00 00 00 (coordonnée de démonstration).
            </p>
            <p className="mt-3 text-ink/65">
              Les informations d'identification légale (forme juridique, capital, SIREN/SIRET, directeur de la publication) seront complétées lors de l'immatriculation officielle.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Hébergement</h2>
            <p className="mt-3">
              Ce site de démonstration est hébergé via <strong>GitHub Pages</strong> (GitHub, Inc.).<br />
              La version de production pourra être hébergée sur une infrastructure adaptée (à définir).
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Nature du site</h2>
            <p className="mt-3">
              Le présent site est une <strong>démonstration fonctionnelle</strong> du projet Kwata. Les produits, boutiques, prix, commandes et paiements affichés sont fictifs et fournis à titre illustratif. Aucune transaction réelle n'est réalisée sur cette version.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Propriété intellectuelle</h2>
            <p className="mt-3">
              La marque Kwata, le logo, les textes, la charte graphique et les éléments de design du site sont protégés. Toute reproduction non autorisée est interdite. Les photographies utilisées proviennent de banques d'images (Unsplash) dans le cadre de cette démonstration.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Responsabilité</h2>
            <p className="mt-3">
              Kwata s'efforce de présenter des informations claires. Toutefois, dans cette version de démonstration, les informations produits (prix, disponibilité, allergènes, composition) sont indicatives et ne sauraient engager la responsabilité de l'éditeur. Les informations alimentaires réelles devront être fournies et vérifiées par les boutiques partenaires avant tout lancement commercial.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
