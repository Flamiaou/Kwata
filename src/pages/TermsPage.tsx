import { Link } from 'react-router-dom';

export function TermsPage() {
  return (
    <div className="bg-sand min-h-screen">
      <div className="container-page py-12 sm:py-16 max-w-4xl">
        <p className="section-kicker">Conditions</p>
        <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Conditions générales d'utilisation et de vente</h1>
        <p className="mt-4 text-ink/70">Dernière mise à jour : mars 2026 — Version de démonstration.</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-ink/80">
          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">1. Objet</h2>
            <p className="mt-3">
              Les présentes conditions encadrent l'utilisation du site Kwata, une plateforme de mise en relation entre clients et épiceries africaines partenaires pour la commande et la livraison de produits alimentaires. La présente version est une <strong>démonstration</strong> : aucune vente réelle n'est conclue.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">2. Fonctionnement du service (pilote prévu)</h2>
            <ul className="mt-3 list-disc pl-5 space-y-2">
              <li>Le client sélectionne des produits auprès des boutiques disponibles.</li>
              <li>La commande est confirmée pour un créneau de livraison.</li>
              <li>La boutique prépare le panier.</li>
              <li>Le livreur récupère et livre la commande au créneau choisi.</li>
              <li>Un code de remise à 4 chiffres permet de sécuriser la remise.</li>
            </ul>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">3. Prix et paiement</h2>
            <p className="mt-3">
              Les prix affichés sur cette démonstration sont <strong>indicatifs</strong>. Les frais de livraison de démonstration sont de 5,90 € et le minimum de commande est de 30 €. Aucun paiement réel n'est encaissé sur cette version. Dans la version commerciale, le paiement sera traité par un prestataire certifié (ex. Stripe Connect ou Mangopay).
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">4. Disponibilité des produits</h2>
            <p className="mt-3">
              La disponibilité des produits est indicative. En cas d'indisponibilité, le client pourra choisir entre un remplacement soumis à validation ou le remboursement de l'article manquant (selon les conditions de la version commerciale).
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">5. Livraison</h2>
            <p className="mt-3">
              Les livraisons sont proposées sur des créneaux définis (lundi au vendredi : 18 h – 21 h ; samedi : 10 h – 13 h) sur le secteur pilote de la Guillotière à Lyon. Les commandes sont regroupées par quartier. Aucune livraison instantanée n'est garantie.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">6. Responsabilité et informations alimentaires</h2>
            <p className="mt-3">
              Les informations produits (ingrédients, allergènes, conservation) doivent être fournies par les boutiques partenaires. Kwata ne publie pas d'informations alimentaires non renseignées. En cas d'allergie, le client doit vérifier les informations auprès de la boutique lors de la livraison.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">7. Données personnelles</h2>
            <p className="mt-3">
              Le traitement des données personnelles est décrit dans la <Link to="/confidentialite" className="text-bissap underline">Politique de confidentialité</Link>.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">8. Contact</h2>
            <p className="mt-3">
              Pour toute question : <a href="mailto:bonjour@kwata.fr" className="text-bissap underline">bonjour@kwata.fr</a> (coordonnée de démonstration).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
