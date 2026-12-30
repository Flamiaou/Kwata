export function PrivacyPage() {
  return (
    <div className="bg-sand min-h-screen">
      <div className="container-page py-12 sm:py-16 max-w-4xl">
        <p className="section-kicker">Confidentialité</p>
        <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Politique de confidentialité</h1>
        <p className="mt-4 text-ink/70">Dernière mise à jour : mars 2026.</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-ink/80">
          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Version de démonstration</h2>
            <p className="mt-3">
              Cette version du site Kwata est une <strong>démonstration</strong>. Les données que vous saisissez (compte, adresses, commandes simulées, panier) sont stockées <strong>localement dans votre navigateur</strong> (LocalStorage) et ne sont pas transmises à un serveur Kwata.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Données traitées en local</h2>
            <ul className="mt-3 list-disc pl-5 space-y-2">
              <li>Informations de profil de démonstration (prénom, nom, e-mail, téléphone).</li>
              <li>Adresses de livraison enregistrées.</li>
              <li>Contenu du panier.</li>
              <li>Historique de commandes simulées.</li>
              <li>Préférences locales de l'interface (états de démonstration).</li>
            </ul>
            <p className="mt-3">Vous pouvez supprimer ces données en vidant le stockage local de votre navigateur.</p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Cookies et traceurs</h2>
            <p className="mt-3">
              Cette version de démonstration n'utilise pas de cookies publicitaires ni d'outil de suivi tiers. Le service worker utilisé pour la PWA met uniquement en cache des ressources statiques (pages, images, styles) pour permettre un fonctionnement hors connexion basique. Aucune donnée personnelle n'est mise en cache.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Version future (lancement commercial)</h2>
            <p className="mt-3">
              Lors du lancement réel, Kwata mettra en place une politique de confidentialité complète conforme au RGPD, incluant : la base légale des traitements, les durées de conservation, les sous-traitants (hébergement, paiement, livraison, notifications), vos droits (accès, rectification, effacement, opposition, portabilité) et les modalités de contact du responsable de traitement.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl font-bold text-leaf">Contact</h2>
            <p className="mt-3">
              Pour toute question relative à la confidentialité : <a className="text-bissap underline" href="mailto:bonjour@kwata.fr">bonjour@kwata.fr</a> (coordonnée de démonstration).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
