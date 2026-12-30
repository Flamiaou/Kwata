import { useState } from 'react';
import { Mail, Phone, MapPin, Instagram, Send, CheckCircle2 } from 'lucide-react';
import { CONTACT } from '../data/constants';

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.04.88.1V9.01a6.33 6.33 0 0 0-.88-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.16 8.16 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.02-.06z" />
    </svg>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('question');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    // Demo: no backend. We simply show a confirmation.
    setSent(true);
  };

  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-leaf text-white weave-pattern-dark">
        <div className="container-page py-10 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-plantain">Contact</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold">Parlons de votre quartier.</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Une question, une suggestion ou l'envie de devenir boutique partenaire ? Écrivez-nous.
          </p>
        </div>
      </div>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="card p-6 sm:p-8">
            <h2 className="font-heading text-2xl font-bold text-leaf">Envoyer un message</h2>
            <p className="mt-2 text-sm text-ink/65">Ce formulaire est une démonstration : aucun message n'est réellement envoyé sans backend.</p>

            {sent ? (
              <div className="mt-8 rounded-3xl bg-emerald-50 border border-emerald-100 p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold text-leaf">Message prêt à être envoyé</h3>
                <p className="mt-2 text-sm text-ink/70 max-w-md mx-auto">
                  Merci {name.split(' ')[0]} ! Dans la version réelle, votre message serait transmis à l'équipe Kwata. Pour l'instant, vous pouvez nous écrire directement à <a href={`mailto:${CONTACT.email}`} className="text-bissap underline">{CONTACT.email}</a>.
                </p>
                <button onClick={() => { setSent(false); setName(''); setEmail(''); setMessage(''); }} className="btn-outline mt-6 !py-2.5">Envoyer un autre message</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-field" htmlFor="c-name">Votre nom *</label>
                    <input id="c-name" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label-field" htmlFor="c-email">Votre e-mail *</label>
                    <input id="c-email" type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <label className="label-field" htmlFor="c-subject">Sujet</label>
                  <select id="c-subject" className="input-field" value={subject} onChange={(e) => setSubject(e.target.value)}>
                    <option value="question">Question générale</option>
                    <option value="partenaire">Devenir boutique partenaire</option>
                    <option value="livraison">Question sur la livraison</option>
                    <option value="commande">Question sur une commande</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
                <div>
                  <label className="label-field" htmlFor="c-message">Votre message *</label>
                  <textarea id="c-message" className="input-field min-h-[160px]" value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="Dites-nous comment nous pouvons vous aider..." />
                </div>
                <button type="submit" className="btn-primary">
                  <Send className="h-4 w-4" /> Envoyer le message
                </button>
              </form>
            )}
          </div>

          <div className="space-y-5">
            <div className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf">Coordonnées</h2>
              <p className="mt-2 text-sm text-ink/65">Coordonnées de démonstration à configurer avant le lancement.</p>
              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-bissap flex-shrink-0 mt-0.5" />
                  <span className="text-ink/75">{CONTACT.address}<br /><span className="text-leaf/55">Secteur pilote : Guillotière</span></span>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-bissap flex-shrink-0 mt-0.5" />
                  <a href={`mailto:${CONTACT.email}`} className="text-ink/75 hover:text-bissap">{CONTACT.email}</a>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-bissap flex-shrink-0 mt-0.5" />
                  <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="text-ink/75 hover:text-bissap">{CONTACT.phone}</a>
                </li>
              </ul>
            </div>

            <div className="card p-6">
              <h2 className="font-heading text-xl font-bold text-leaf">Suivez-nous</h2>
              <div className="mt-4 flex gap-3">
                <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-leaf/10 px-4 py-2.5 text-sm font-medium text-leaf hover:border-plantain hover:bg-plantain/10">
                  <Instagram className="h-4 w-4 text-bissap" /> Instagram
                </a>
                <a href={CONTACT.tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-leaf/10 px-4 py-2.5 text-sm font-medium text-leaf hover:border-plantain hover:bg-plantain/10">
                  <TikTokIcon className="h-4 w-4 text-bissap" /> TikTok
                </a>
              </div>
            </div>

            <div className="rounded-3xl bg-plantain/10 border border-plantain/20 p-6">
              <h3 className="font-heading text-lg font-bold text-leaf">Vous êtes commerçant ?</h3>
              <p className="mt-2 text-sm text-ink/70">Rejoignez le pilote Kwata et proposez vos produits aux clients du quartier.</p>
              <p className="mt-3 text-sm text-leaf font-medium">Écrivez-nous en choisissant « Devenir boutique partenaire ».</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
