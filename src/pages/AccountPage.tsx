import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Package, MapPin, LogOut, Plus, Trash2, ShoppingBag, ArrowRight, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, formatDate } from '../services/format';

const statusLabels: Record<string, { label: string; className: string }> = {
  received: { label: 'Commande reçue', className: 'bg-plantain/20 text-leaf' },
  preparing: { label: 'En préparation', className: 'bg-amber-100 text-amber-800' },
  ready: { label: 'Panier prêt', className: 'bg-blue-100 text-blue-800' },
  delivering: { label: 'En livraison', className: 'bg-purple-100 text-purple-800' },
  delivered: { label: 'Livrée', className: 'bg-emerald-100 text-emerald-800' },
};

export function AccountPage() {
  const { user, isAuthenticated, login, register, loginDemo, logout, updateProfile, addAddress, removeAddress, orders, reorderItems } = useAuth();
  const { addItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  // register form
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // address form
  const [addrLabel, setAddrLabel] = useState('Domicile');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrCity, setAddrCity] = useState('Lyon');
  const [showAddrForm, setShowAddrForm] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await login(loginEmail, loginPassword);
    if (!res.ok) setError(res.message || 'Connexion impossible.');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await register({ firstName, lastName, email: regEmail, phone: regPhone, password: regPassword });
    if (!res.ok) setError(res.message || 'Inscription impossible.');
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine1.trim() || !/^\d{5}$/.test(addrPostal)) return;
    addAddress({ label: addrLabel.trim() || 'Adresse', line1: addrLine1.trim(), line2: addrLine2.trim() || undefined, postalCode: addrPostal.trim(), city: addrCity.trim() || 'Lyon' });
    setAddrLine1(''); setAddrLine2(''); setAddrPostal(''); setAddrCity('Lyon'); setShowAddrForm(false);
  };

  const handleReorder = (orderId: string) => {
    const items = reorderItems(orderId);
    if (items.length === 0) { setMessage('Aucun article disponible à recommander pour cette commande.'); return; }
    clearCart();
    items.forEach((i) => addItem(i.productId, i.quantity));
    setMessage('Votre dernier panier a été ajouté au panier.');
    setTimeout(() => navigate('/panier'), 600);
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="bg-sand min-h-screen">
        <div className="container-page py-12 sm:py-16">
          <div className="mx-auto max-w-5xl grid gap-8 lg:grid-cols-2 lg:items-start">
            <div>
              <p className="section-kicker">Espace client</p>
              <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Connectez-vous à Kwata</h1>
              <p className="mt-4 text-ink/70 leading-relaxed">
                Retrouvez vos commandes, vos adresses et recommandez votre dernier panier en un clic.
              </p>
              <div className="mt-6 rounded-3xl bg-leaf text-white p-6 weave-pattern-dark">
                <p className="font-heading text-xl font-bold">Mode démonstration</p>
                <p className="mt-2 text-sm text-white/75">Cet espace client est une démo. Aucune vraie authentification n'est effectuée.</p>
                <button type="button" onClick={loginDemo} className="btn-secondary mt-5 !bg-plantain !text-leaf">
                  Utiliser le compte de démonstration
                </button>
                <div className="mt-5 rounded-2xl bg-white/10 p-4 text-sm text-white/85">
                  <p className="font-semibold text-white">Compte utilisateur démo déjà créé :</p>
                  <p className="mt-1">E-mail : <span className="font-semibold text-plantain">aminata.demo@kwata.fr</span></p>
                  <p>Mot de passe démo : <span className="font-semibold text-plantain">client123</span></p>
                  <p className="mt-2 text-xs text-white/60">Le compte livreur se connecte séparément dans l’application livreur.</p>
                </div>
              </div>
              <p className="mt-6 text-sm text-ink/60 flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                Dans la version réelle, la connexion sera sécurisée via Supabase.
              </p>
            </div>

            <div className="card p-6 sm:p-8">
              <div className="flex gap-2 rounded-full bg-sand p-1 mb-6">
                <button onClick={() => setMode('login')} className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${mode === 'login' ? 'bg-white text-leaf shadow-sm' : 'text-leaf/60'}`}>Se connecter</button>
                <button onClick={() => setMode('register')} className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${mode === 'register' ? 'bg-white text-leaf shadow-sm' : 'text-leaf/60'}`}>Créer un compte</button>
              </div>

              {error && <div className="mb-4 rounded-2xl bg-bissap/5 border border-bissap/15 p-3 text-sm text-bissap">{error}</div>}

              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="label-field" htmlFor="loginEmail">Adresse e-mail</label>
                    <input id="loginEmail" type="email" className="input-field" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label-field" htmlFor="loginPassword">Mot de passe</label>
                    <input id="loginPassword" type="password" className="input-field" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Mot de passe de votre compte démo" required />
                  </div>
                  <button type="submit" className="btn-primary w-full">Se connecter (démo)</button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-field" htmlFor="regFirst">Prénom</label>
                      <input id="regFirst" className="input-field" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                    </div>
                    <div>
                      <label className="label-field" htmlFor="regLast">Nom</label>
                      <input id="regLast" className="input-field" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="label-field" htmlFor="regEmail">Adresse e-mail</label>
                    <input id="regEmail" type="email" className="input-field" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label-field" htmlFor="regPhone">Téléphone</label>
                    <input id="regPhone" type="tel" className="input-field" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="06 00 00 00 00" />
                  </div>
                  <div>
                    <label className="label-field" htmlFor="regPassword">Mot de passe</label>
                    <input id="regPassword" type="password" className="input-field" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Démo — non sécurisé" required />
                  </div>
                  <button type="submit" className="btn-primary w-full">Créer mon compte (démo)</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated view
  const lastOrder = orders[0];
  return (
    <div className="bg-sand min-h-screen">
      <div className="bg-white border-b border-leaf/5">
        <div className="container-page py-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="section-kicker">Espace client</p>
            <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold text-leaf">Bonjour, {user.firstName || 'cher client'} 👋</h1>
            <p className="mt-2 text-ink/65">Gérez vos informations, vos adresses et vos commandes.</p>
          </div>
          <button onClick={logout} className="inline-flex items-center gap-2 text-sm font-semibold text-leaf/70 hover:text-bissap">
            <LogOut className="h-4 w-4" /> Se déconnecter
          </button>
        </div>
      </div>

      <div className="container-page py-10 space-y-8">
        {message && <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-800">{message}</div>}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile */}
          <section className="card p-6">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-plantain/20 flex items-center justify-center text-leaf"><User className="h-5 w-5" /></div>
              <h2 className="font-heading text-xl font-bold text-leaf">Mes informations</h2>
            </div>
            <div className="mt-5 space-y-4">
              <div>
                <label className="label-field">Prénom</label>
                <input className="input-field" value={user.firstName} onChange={(e) => updateProfile({ firstName: e.target.value })} />
              </div>
              <div>
                <label className="label-field">Nom</label>
                <input className="input-field" value={user.lastName} onChange={(e) => updateProfile({ lastName: e.target.value })} />
              </div>
              <div>
                <label className="label-field">E-mail</label>
                <input className="input-field" value={user.email} onChange={(e) => updateProfile({ email: e.target.value })} />
              </div>
              <div>
                <label className="label-field">Téléphone</label>
                <input className="input-field" value={user.phone} onChange={(e) => updateProfile({ phone: e.target.value })} />
              </div>
              <p className="text-xs text-leaf/50">Modifications enregistrées automatiquement (démo locale).</p>
            </div>
          </section>

          {/* Addresses */}
          <section className="card p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-plantain/20 flex items-center justify-center text-leaf"><MapPin className="h-5 w-5" /></div>
                <h2 className="font-heading text-xl font-bold text-leaf">Mes adresses</h2>
              </div>
              <button onClick={() => setShowAddrForm((v) => !v)} className="inline-flex items-center gap-1 text-sm font-semibold text-bissap hover:underline">
                <Plus className="h-4 w-4" /> Ajouter
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {user.addresses.length === 0 && <p className="text-sm text-ink/60">Aucune adresse enregistrée.</p>}
              {user.addresses.map((a) => (
                <div key={a.id} className="rounded-2xl border border-leaf/10 p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-leaf text-sm">{a.label}</p>
                    <p className="text-sm text-ink/70">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</p>
                    <p className="text-sm text-ink/70">{a.postalCode} {a.city}</p>
                  </div>
                  <button onClick={() => removeAddress(a.id)} className="text-leaf/40 hover:text-bissap" aria-label="Supprimer l'adresse"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>

            {showAddrForm && (
              <form onSubmit={handleAddAddress} className="mt-5 space-y-3 border-t border-leaf/10 pt-4">
                <input className="input-field" placeholder="Nom de l'adresse (ex. Domicile)" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} />
                <input className="input-field" placeholder="Adresse *" value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} required />
                <input className="input-field" placeholder="Complément (optionnel)" value={addrLine2} onChange={(e) => setAddrLine2(e.target.value)} />
                <div className="grid grid-cols-2 gap-3">
                  <input className="input-field" placeholder="Code postal *" value={addrPostal} onChange={(e) => setAddrPostal(e.target.value.replace(/\D/g, '').slice(0, 5))} required />
                  <input className="input-field" placeholder="Ville" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} />
                </div>
                <button type="submit" className="btn-secondary w-full !py-2.5">Enregistrer l'adresse</button>
              </form>
            )}
          </section>

          {/* Quick actions */}
          <section className="card p-6">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-plantain/20 flex items-center justify-center text-leaf"><ShoppingBag className="h-5 w-5" /></div>
              <h2 className="font-heading text-xl font-bold text-leaf">Actions rapides</h2>
            </div>
            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => lastOrder && handleReorder(lastOrder.id)}
                disabled={!lastOrder}
                className="btn-primary w-full !py-3 disabled:!bg-leaf/15 disabled:!text-leaf/40"
              >
                Recommander mon dernier panier
              </button>
              <Link to="/produits" className="btn-outline w-full !py-3">Découvrir les produits</Link>
              <Link to="/commercant" className="btn-ghost w-full justify-center text-sm">Voir l'espace commerçant (démo)</Link>
              <Link to="/livreur" className="btn-ghost w-full justify-center text-sm">Voir l'espace livreur (démo)</Link>
              <Link to="/admin" className="btn-ghost w-full justify-center text-sm">Panel admin (démo)</Link>
            </div>
            {!lastOrder && <p className="mt-4 text-xs text-leaf/55">Vous n'avez pas encore de commande à recommander.</p>}
          </section>
        </div>

        {/* Orders */}
        <section className="card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-plantain/20 flex items-center justify-center text-leaf"><Package className="h-5 w-5" /></div>
            <h2 className="font-heading text-xl font-bold text-leaf">Historique des commandes</h2>
          </div>

          {orders.length === 0 ? (
            <div className="mt-8 text-center py-8 border border-dashed border-leaf/15 rounded-2xl">
              <p className="font-medium text-leaf">Aucune commande pour le moment.</p>
              <p className="mt-1 text-sm text-ink/60">Vos commandes de démonstration apparaîtront ici.</p>
              <Link to="/produits" className="btn-secondary mt-5 inline-flex">Commencer mes courses</Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {orders.map((order) => {
                const st = statusLabels[order.status] || statusLabels.received;
                return (
                  <div key={order.id} className="rounded-2xl border border-leaf/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-leaf">{order.id}</p>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${st.className}`}>{st.label}</span>
                        <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-medium text-leaf/60">Démo</span>
                      </div>
                      <p className="mt-1 text-sm text-ink/65">{formatDate(order.createdAt)} • {order.items.length} article{order.items.length > 1 ? 's' : ''} • {formatPrice(order.total)}</p>
                      <p className="mt-1 text-xs text-leaf/55">{order.slot.label}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => handleReorder(order.id)} className="text-sm font-semibold text-bissap hover:underline">Recommander</button>
                      <Link to={`/compte/commandes/${order.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-leaf hover:text-bissap">
                        Suivre <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
