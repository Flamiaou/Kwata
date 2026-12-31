import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bike,
  MapPin,
  Package,
  CheckCircle2,
  X,
  Phone,
  KeyRound,
  Store,
  Clock,
  Navigation,
  LogOut,
  ScanLine,
  Camera,
} from 'lucide-react';
import jsQR from 'jsqr';
import { useAuth } from '../context/AuthContext';
import { shops } from '../data/shops';
import { formatPrice } from '../services/format';
import { loadFromStorage, saveToStorage } from '../services/storage';
import { DeliveryMap } from '../components/DeliveryMap';
import { Logo } from '../components/Logo';
import {
  checkCourierLogin,
  clearCourierSession,
  getCourierSession,
  registerCourier,
  setCourierSession as saveCourierSession,
  type CourierSession,
} from '../services/accountAuth';
import { buildDeliveryQrPayload, qrMatchesJob } from '../services/deliveryQr';
import type { Order } from '../types';

type CourierStage = 'offer' | 'accepted' | 'picked_up' | 'delivered';

interface CourierJob {
  id: string;
  clientOrderId?: string;
  pickup: string;
  pickupAddress: string;
  customer: string;
  customerAddress: string;
  slot: string;
  itemsCount: number;
  itemsSummary: string;
  payout: number;
  orderTotal?: number;
  code: string;
  stage: CourierStage;
  instructions?: string;
  phone: string;
  courierName?: string;
}

const SEED_JOBS: CourierJob[] = [
  {
    id: 'KW-2026-101',
    pickup: 'Saveurs du Quartier',
    pickupAddress: '12 rue de la Demo, 69007 Lyon',
    customer: 'A. Diallo',
    customerAddress: '12 rue de la Madeleine, 69007 Lyon',
    slot: '18 h – 21 h',
    itemsCount: 3,
    itemsSummary: 'Bobolo, feuilles de ndolé, jus de bissap…',
    payout: 5.44,
    orderTotal: 24.4,
    code: '4281',
    stage: 'offer',
    instructions: 'Laisser au gardien si absent.',
    phone: '06 00 00 00 01',
  },
  {
    id: 'KW-2026-102',
    pickup: 'Soleil d’Afrique',
    pickupAddress: '44 cours de la Demo, 69007 Lyon',
    customer: 'M. Traoré',
    customerAddress: '8 avenue Jean Jaurès, 69007 Lyon',
    slot: '18 h – 21 h',
    itemsCount: 2,
    itemsSummary: 'Plantain mûr, mélange d’épices africaines…',
    payout: 4.68,
    orderTotal: 16.78,
    code: '7350',
    stage: 'offer',
    phone: '06 00 00 00 02',
  },
  {
    id: 'KW-2026-103',
    pickup: 'Maison Manioc',
    pickupAddress: '28 avenue de la Demo, 69003 Lyon',
    customer: 'S. Kouamé',
    customerAddress: '3 rue Garibaldi, 69003 Lyon',
    slot: '18 h – 21 h',
    itemsCount: 4,
    itemsSummary: 'Miondo, jus de gingembre…',
    payout: 6.12,
    orderTotal: 31.2,
    code: '1904',
    stage: 'offer',
    phone: '06 00 00 00 03',
  },
];

// Gain livreur selon la commande : 3,00 € de base + 10 % du montant total (démo)
function payoutForOrder(orderTotal: number): number {
  return Math.round((3 + orderTotal * 0.1) * 100) / 100;
}

// Commande démo d'Aminata toujours disponible en validation dans l'app livreur (test QR/code)
const DEMO_AMINATA_JOB: CourierJob = {
  id: 'KW-2026-001',
  clientOrderId: 'KW-2026-001',
  pickup: 'Maison Manioc',
  pickupAddress: '28 avenue de la Demo, 69003 Lyon',
  customer: 'Aminata Diallo',
  customerAddress: '12 rue de la Madeleine, 69007 Lyon',
  slot: '18 h – 21 h',
  itemsCount: 5,
  itemsSummary: 'Bobolo, plantain mûr, jus de bissap…',
  payout: 5.19,
  orderTotal: 21.89,
  code: '4281',
  stage: 'picked_up',
  instructions: 'Laisser au gardien si absent.',
  phone: '06 00 00 00 00',
};

function orderToJob(order: Order): CourierJob {
  const shop = shops.find((s) => s.name === order.items[0]?.shopName);
  const itemsCount = order.items.reduce((s, i) => s + i.quantity, 0);
  return {
    id: order.id,
    clientOrderId: order.id,
    pickup: order.items[0]?.shopName || 'Boutique partenaire',
    pickupAddress: shop ? `${shop.quartier} — Lyon (démo)` : 'Guillotière, Lyon (démo)',
    customer: `${order.customer.firstName} ${order.customer.lastName}`.trim() || 'Client',
    customerAddress: `${order.address.line1}, ${order.address.postalCode} ${order.address.city}`,
    slot: order.slot.time,
    itemsCount,
    itemsSummary: order.items.slice(0, 2).map((i) => i.name).join(', ') + (order.items.length > 2 ? '…' : ''),
    payout: payoutForOrder(order.total),
    orderTotal: order.total,
    code: order.pickupCode,
    stage: order.status === 'delivering' ? 'picked_up' : order.status === 'delivered' ? 'delivered' : 'offer',
    instructions: order.instructions,
    phone: order.customer.phone || '06 00 00 00 00',
  };
}

function distanceFor(job: CourierJob): string {
  let sum = 0;
  for (const ch of job.id) sum += ch.charCodeAt(0);
  const km = 0.8 + (sum % 260) / 100;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

function postalFromAddress(address: string): string {
  const m = address.match(/\b69\d{3}\b/);
  return m ? m[0] : '69007';
}

export function CourierPage() {
  const { orders: authOrders, updateOrderStatus } = useAuth();
  const [online, setOnline] = useState(true);
  const [jobs, setJobs] = useState<CourierJob[]>(() => {
    const saved = loadFromStorage<CourierJob[]>('courier_app_jobs', []);
    if (saved.length > 0) {
      // Dédoublonner par id et réconcilier les anciens jobs sauvegardés avec la commande réelle :
      // si la commande est repassée en livraison, le job ne peut pas rester « terminé ».
      const deduped = saved.filter((j, i) => saved.findIndex((x) => x.id === j.id) === i);
      const reconciled = deduped.map((j) => {
        const linkedId = j.clientOrderId || j.id;
        const o = authOrders.find((x) => x.id === linkedId);
        if (!o) return j;
        let stage = j.stage;
        if (o.status === 'delivering' && j.stage === 'delivered') stage = 'picked_up';
        else if (o.status === 'delivered') stage = 'delivered';
        return { ...j, clientOrderId: o.id, stage, payout: payoutForOrder(o.total), orderTotal: o.total };
      });
      const missingAuth = authOrders.filter((o) => !reconciled.some((j) => (j.clientOrderId || j.id) === o.id));
      const withAuth = [...missingAuth.map(orderToJob), ...reconciled];
      // La commande démo d'Aminata doit toujours réapparaître en validation pour tester le QR/code
      return withAuth.some((j) => j.id === 'KW-2026-001') ? withAuth : [DEMO_AMINATA_JOB, ...withAuth];
    }
    const base = [...authOrders.map(orderToJob), ...SEED_JOBS];
    return base.some((j) => j.id === 'KW-2026-001') ? base : [DEMO_AMINATA_JOB, ...base];
  });
  const [message, setMessage] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [lastValidated, setLastValidated] = useState<{
    id: string;
    payout: number;
    orderTotal?: number;
    via: 'code' | 'qr';
  } | null>(null);
  const [courierSession, setCourierSession] = useState<CourierSession | null>(() => getCourierSession());
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regName, setRegName] = useState('');
  const [regPseudo, setRegPseudo] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regVehicle, setRegVehicle] = useState('Vélo');
  const [regZone, setRegZone] = useState('Guillotière — Lyon 7e');
  const [regPass, setRegPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanRafRef = useRef<number>(0);
  const [otherCouriers, setOtherCouriers] = useState<Array<{ name: string; busyWith: string | null }>>([
    { name: 'Sara M.', busyWith: null },
    { name: 'Yassine K.', busyWith: null },
  ]);

  // Persistance locale (démo)
  useEffect(() => {
    saveToStorage('courier_app_jobs', jobs);
  }, [jobs]);

  // Arrêter la caméra du scanner si on quitte la page
  useEffect(() => {
    return () => {
      cancelAnimationFrame(scanRafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Synchroniser avec les commandes clients de cet appareil (même onglet ou autre onglet) :
  // - nouvelle commande cliente -> elle apparaît dans « Commandes à récupérer »
  // - commande remise en cours -> elle réapparaît en validation, comme si elle n'avait jamais été terminée
  // - commande validée ailleurs -> elle passe livrée ici aussi
  useEffect(() => {
    let changed = false;
    let reactivated = false;
    let next = jobs.map((j) => {
      const linkedId = j.clientOrderId || j.id;
      const o = authOrders.find((x) => x.id === linkedId);
      if (!o) return j;
      if (o.status === 'delivering' && j.stage === 'delivered') {
        changed = true;
        reactivated = true;
        return { ...j, clientOrderId: o.id, stage: 'picked_up' as CourierStage, payout: payoutForOrder(o.total), orderTotal: o.total };
      }
      if (o.status === 'delivered' && j.stage !== 'delivered') {
        changed = true;
        return { ...j, clientOrderId: o.id, stage: 'delivered' as CourierStage, payout: payoutForOrder(o.total), orderTotal: o.total };
      }
      // Ancien job sauvegardé sans lien explicite : on le rattache à sa commande et on recalcule le gain
      if (!j.clientOrderId || j.payout !== payoutForOrder(o.total)) {
        changed = true;
        return { ...j, clientOrderId: o.id, payout: payoutForOrder(o.total), orderTotal: o.total };
      }
      return j;
    });
    const missing = authOrders.filter((o) => !next.some((j) => (j.clientOrderId || j.id) === o.id));
    if (missing.length > 0) {
      changed = true;
      next = [...missing.map(orderToJob), ...next];
    }
    if (!next.some((j) => j.id === 'KW-2026-001')) {
      changed = true;
      next = [DEMO_AMINATA_JOB, ...next];
    }
    if (!changed) return;
    if (reactivated) {
      setLastValidated(null);
      setEnteredCode('');
      setCodeError(false);
      setMessage('Commande remise en cours — la validation du QR/code est réapparue ci-dessous.');
      window.setTimeout(() => setMessage(''), 3200);
    }
    setJobs(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authOrders, jobs]);

  const isMine = (j: CourierJob) =>
    !j.courierName || !courierSession || j.courierName === courierSession.name;
  const activeJob = jobs.find(
    (j) => (j.stage === 'accepted' || j.stage === 'picked_up') && isMine(j)
  );
  const availableJobs = jobs.filter((j) => j.stage === 'offer');
  const deliveredJobs = jobs.filter((j) => j.stage === 'delivered' && isMine(j));
  const earnings = deliveredJobs.reduce((s, j) => s + j.payout, 0);

  const flash = (msg: string) => {
    setMessage(msg);
    window.setTimeout(() => setMessage(''), 3200);
  };

  const updateJob = (id: string, patch: Partial<CourierJob>) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  };

  const acceptJob = (job: CourierJob) => {
    if (!online || activeJob) return;
    updateJob(job.id, { stage: 'accepted', courierName: courierSession?.name });
    setEnteredCode('');
    setCodeError(false);
    flash(`Commande ${job.id} récupérée par vous — elle n'apparaît plus chez les autres livreurs. Rendez-vous à la boutique.`);
  };

  const simulateOtherPickup = (otherName: string) => {
    const job = availableJobs[0];
    if (!job) return;
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, stage: 'accepted' as CourierStage, courierName: otherName } : j))
    );
    setOtherCouriers((prev) => prev.map((c) => (c.name === otherName ? { ...c, busyWith: job.id } : c)));
    flash(`${otherName} a récupéré la commande ${job.id} — elle a disparu de vos offres.`);
  };

  const simulateOtherDelivered = (otherName: string, orderId: string) => {
    const job = jobs.find((j) => j.id === orderId);
    setJobs((prev) => prev.map((j) => (j.id === orderId ? { ...j, stage: 'delivered' as CourierStage } : j)));
    if (job?.clientOrderId) updateOrderStatus(job.clientOrderId, 'delivered');
    setOtherCouriers((prev) => prev.map((c) => (c.name === otherName ? { ...c, busyWith: null } : c)));
    flash(`${otherName} a terminé la livraison ${orderId} (simulation).`);
  };

  const refuseJob = (job: CourierJob) => {
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
    flash(`Course ${job.id} refusée — elle sera reproposée aux autres livreurs.`);
  };

  const confirmPickup = (job: CourierJob) => {
    updateJob(job.id, { stage: 'picked_up' });
    if (job.clientOrderId) updateOrderStatus(job.clientOrderId, 'delivering');
    setEnteredCode('');
    setCodeError(false);
    flash('Commande récupérée. Le suivi client est passé en « En livraison ».');
  };

  const completeDelivery = (job: CourierJob, via: 'code' | 'qr') => {
    updateJob(job.id, { stage: 'delivered' });
    if (job.clientOrderId) updateOrderStatus(job.clientOrderId, 'delivered');
    setEnteredCode('');
    setCodeError(false);
    setLastValidated({ id: job.id, payout: job.payout, orderTotal: job.orderTotal, via });
    flash(
      via === 'qr'
        ? `QR validé ✅ Livraison ${job.id} terminée — gain ${formatPrice(job.payout)} (démo).`
        : `Code validé ✅ Livraison ${job.id} terminée — gain ${formatPrice(job.payout)} (démo).`
    );
  };

  const validateCode = (job: CourierJob, candidate: string) => {
    if (candidate === job.code) {
      completeDelivery(job, 'code');
    } else {
      setCodeError(true);
      window.setTimeout(() => {
        setEnteredCode('');
        setCodeError(false);
      }, 650);
    }
  };

  const stopScanner = () => {
    cancelAnimationFrame(scanRafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setScannerOpen(false);
  };

  const handleScanPayload = (job: CourierJob, raw: string) => {
    const expectedId = job.clientOrderId || job.id;
    if (qrMatchesJob(raw, expectedId, job.code) || qrMatchesJob(raw, job.id, job.code)) {
      stopScanner();
      completeDelivery(job, 'qr');
    } else {
      setScannerError('Ce QR ne correspond pas à cette commande. Présentez le QR Kwata de ce client.');
    }
  };

  const startScanner = async (job: CourierJob) => {
    setScannerError('');
    setScannerOpen(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('no-camera');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      await new Promise((r) => setTimeout(r, 120));
      const video = videoRef.current;
      if (!video) throw new Error('no-video');
      video.srcObject = stream;
      await video.play().catch(() => undefined);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('no-canvas');
      const tick = () => {
        if (video.readyState >= 2 && video.videoWidth > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const decoded = jsQR(imageData.data, imageData.width, imageData.height);
          if (decoded?.data) {
            handleScanPayload(job, decoded.data);
            return;
          }
        }
        scanRafRef.current = requestAnimationFrame(tick);
      };
      scanRafRef.current = requestAnimationFrame(tick);
    } catch {
      setScannerError('Caméra indisponible sur cet appareil. Utilisez la saisie du code ou la simulation du scan ci-dessous.');
    }
  };

  const simulateScan = (job: CourierJob) => {
    handleScanPayload(job, buildDeliveryQrPayload(job.clientOrderId || job.id, job.code));
  };

  const pressDigit = (job: CourierJob, digit: string) => {
    if (enteredCode.length >= 4) return;
    const next = enteredCode + digit;
    setEnteredCode(next);
    setCodeError(false);
    if (next.length === 4) validateCode(job, next);
  };

  const handleCourierLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await checkCourierLogin(loginId, loginPass);
    setAuthLoading(false);
    if (!res.ok || !res.session) {
      setAuthError(res.message || 'Connexion impossible.');
      return;
    }
    saveCourierSession(res.session);
    setCourierSession(res.session);
    setLoginPass('');
  };

  const handleCourierRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await registerCourier({
      name: regName,
      pseudo: regPseudo,
      phone: regPhone,
      vehicle: regVehicle,
      zone: regZone,
      password: regPass,
    });
    setAuthLoading(false);
    if (!res.ok || !res.session) {
      setAuthError(res.message || 'Inscription impossible.');
      return;
    }
    saveCourierSession(res.session);
    setCourierSession(res.session);
    setRegPass('');
  };

  const handleCourierLogout = () => {
    clearCourierSession();
    setCourierSession(null);
    setLoginPass('');
    setRegPass('');
    setOnline(true);
  };

  const stepIndex = activeJob ? (activeJob.stage === 'picked_up' ? 1 : 0) : -1;

  if (!courierSession) {
    return (
      <div className="bg-sand min-h-screen">
        <div className="mx-auto max-w-md px-4 py-10 sm:py-14">
          <div className="card p-6 sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf text-plantain">
              <Bike className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-center font-heading text-2xl font-extrabold text-leaf">Kwata Livreur</h1>
            <p className="mt-2 text-center text-sm text-ink/65">
              Connectez-vous avec votre compte livreur pour accepter des courses.
            </p>

            <div className="mt-6 flex gap-2 rounded-full bg-sand p-1">
              <button type="button" onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${authMode === 'login' ? 'bg-white text-leaf shadow-sm' : 'text-leaf/60'}`}>Se connecter</button>
              <button type="button" onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${authMode === 'register' ? 'bg-white text-leaf shadow-sm' : 'text-leaf/60'}`}>Créer un compte</button>
            </div>

            {authError && <div className="mt-4 rounded-2xl bg-bissap/5 border border-bissap/15 p-3 text-sm text-bissap">{authError}</div>}

            {authMode === 'login' ? (
              <form onSubmit={handleCourierLogin} className="mt-5 space-y-4">
                <div>
                  <label className="label-field" htmlFor="courier-login-id">Pseudo livreur</label>
                  <input id="courier-login-id" className="input-field" value={loginId} onChange={(e) => setLoginId(e.target.value)} autoComplete="username" placeholder="Ex. livreur" required />
                </div>
                <div>
                  <label className="label-field" htmlFor="courier-login-pass">Mot de passe</label>
                  <input id="courier-login-pass" type="password" className="input-field" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} autoComplete="current-password" required />
                </div>
                <button type="submit" disabled={authLoading} className="btn-primary w-full">
                  <Bike className="h-4 w-4" /> {authLoading ? 'Vérification…' : 'Se connecter (démo)'}
                </button>
                <div className="rounded-2xl border border-plantain/30 bg-plantain/10 p-4 text-sm text-leaf">
                  <p className="font-semibold">Compte livreur démo déjà créé :</p>
                  <p className="mt-1">Pseudo : <span className="font-semibold">livreur</span></p>
                  <p>Mot de passe démo : <span className="font-semibold">livreur123</span></p>
                  <p className="mt-1 text-xs text-leaf/60">Démo uniquement — ne réutilisez pas ce mot de passe ailleurs.</p>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCourierRegister} className="mt-5 space-y-4">
                <div>
                  <label className="label-field" htmlFor="courier-reg-name">Nom complet</label>
                  <input id="courier-reg-name" className="input-field" value={regName} onChange={(e) => setRegName(e.target.value)} required />
                </div>
                <div>
                  <label className="label-field" htmlFor="courier-reg-pseudo">Pseudo livreur</label>
                  <input id="courier-reg-pseudo" className="input-field" value={regPseudo} onChange={(e) => setRegPseudo(e.target.value)} placeholder="Ex. karim69" required />
                </div>
                <div>
                  <label className="label-field" htmlFor="courier-reg-phone">Téléphone</label>
                  <input id="courier-reg-phone" type="tel" className="input-field" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="06 00 00 00 00" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-field" htmlFor="courier-reg-vehicle">Véhicule</label>
                    <select id="courier-reg-vehicle" className="input-field" value={regVehicle} onChange={(e) => setRegVehicle(e.target.value)}>
                      <option>Vélo</option>
                      <option>Scooter</option>
                      <option>Voiture</option>
                      <option>À pied</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-field" htmlFor="courier-reg-zone">Zone</label>
                    <select id="courier-reg-zone" className="input-field" value={regZone} onChange={(e) => setRegZone(e.target.value)}>
                      <option>Guillotière — Lyon 7e</option>
                      <option>Lyon 3e — Part-Dieu</option>
                      <option>Lyon 2e — Centre</option>
                      <option>Autre secteur pilote</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label-field" htmlFor="courier-reg-pass">Mot de passe</label>
                  <input id="courier-reg-pass" type="password" className="input-field" value={regPass} onChange={(e) => setRegPass(e.target.value)} autoComplete="new-password" placeholder="4 caractères minimum (démo)" required />
                </div>
                <button type="submit" disabled={authLoading} className="btn-primary w-full">
                  <CheckCircle2 className="h-4 w-4" /> {authLoading ? 'Création…' : 'Créer mon compte livreur (démo)'}
                </button>
                <p className="text-center text-xs text-leaf/50">Compte stocké dans ce navigateur pour la démo — la vraie inscription sera sécurisée avec le backend.</p>
              </form>
            )}

            <Link to="/" className="mt-6 block text-center text-sm font-medium text-leaf/60 hover:text-leaf">← Retour au site Kwata</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      {/* App header */}
      <div className="bg-leaf text-white weave-pattern-dark sticky top-0 z-40">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-3" aria-label="Kwata - Accueil">
              <Logo variant="light" />
              <span className="hidden sm:inline-flex rounded-full bg-plantain px-3 py-1 text-xs font-bold text-leaf">Application livreur</span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden lg:inline text-sm text-white/80">
                {courierSession.name} <span className="text-white/50">({courierSession.pseudo})</span>
              </span>
              <button
                type="button"
                onClick={handleCourierLogout}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                aria-label="Se déconnecter du compte livreur"
                title="Se déconnecter"
              >
                <LogOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={online}
                onClick={() => setOnline((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${online ? 'bg-emerald-500 text-white' : 'bg-white/15 text-white/80'}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${online ? 'bg-white' : 'bg-white/40'}`} />
                {online ? 'En ligne' : 'Hors ligne'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {message && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-sm font-medium text-emerald-800">{message}</div>
        )}

        {lastValidated && (
          <div className="rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-5 flex items-start justify-between gap-4 animate-fade-up">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <p className="font-heading text-lg font-bold text-emerald-900">Commande validée ✅</p>
                <p className="mt-1 text-sm text-emerald-800">
                  Livraison {lastValidated.id} validée par {lastValidated.via === 'qr' ? 'scan QR' : 'code'} —{' '}
                  <span className="font-bold">Gain livreur : {formatPrice(lastValidated.payout)}</span>
                  {lastValidated.orderTotal !== undefined && (
                    <span className="text-emerald-700"> (calculé sur la commande de {formatPrice(lastValidated.orderTotal)} : 3,00 € + 10 %)</span>
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLastValidated(null)}
              className="flex-shrink-0 rounded-full p-1.5 text-emerald-700 transition-colors hover:bg-emerald-100"
              aria-label="Fermer le message de validation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Stats du jour */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card p-4 text-center">
            <p className="font-heading text-2xl font-extrabold text-leaf">{deliveredJobs.length}</p>
            <p className="mt-1 text-xs text-leaf/60">Livrées aujourd’hui</p>
          </div>
          <div className="card p-4 text-center">
            <p className="font-heading text-2xl font-extrabold text-leaf">{formatPrice(earnings)}</p>
            <p className="mt-1 text-xs text-leaf/60">Gains démo</p>
          </div>
          <div className="card p-4 text-center">
            <p className="font-heading text-2xl font-extrabold text-leaf">{availableJobs.length}</p>
            <p className="mt-1 text-xs text-leaf/60">À récupérer</p>
          </div>
        </div>

        {!online && (
          <div className="rounded-2xl border border-leaf/10 bg-white p-5 text-center">
            <Bike className="mx-auto h-8 w-8 text-leaf/30" />
            <p className="mt-2 font-semibold text-leaf">Vous êtes hors ligne</p>
            <p className="mt-1 text-sm text-ink/65">Aucune nouvelle course ne vous sera proposée. Repassez en ligne pour accepter une livraison.</p>
          </div>
        )}

        {/* Course en cours */}
        {activeJob && (
          <section className="card overflow-hidden border-2 !border-plantain/60">
            <div className="bg-plantain/15 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold text-leaf flex items-center gap-2">
                <Bike className="h-5 w-5 text-bissap" /> Course en cours — {activeJob.id}
              </h2>
              <span className="rounded-full bg-leaf px-3 py-1 text-xs font-bold text-plantain">{formatPrice(activeJob.payout)} · démo</span>
            </div>

            {/* Étapes */}
            <div className="px-5 pt-5">
              <div className="flex items-center gap-2">
                {['Acceptée', 'Récupérée', 'Code & livrée'].map((label, i) => (
                  <div key={label} className="flex flex-1 items-center gap-2 last:flex-none">
                    <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${i <= stepIndex ? 'bg-leaf text-plantain' : 'bg-leaf/10 text-leaf/40'}`}>
                      {i < stepIndex ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className={`text-xs font-semibold sm:text-sm ${i <= stepIndex ? 'text-leaf' : 'text-leaf/45'}`}>{label}</span>
                    {i < 2 && <span className={`h-0.5 flex-1 ${i < stepIndex ? 'bg-leaf' : 'bg-leaf/15'}`} />}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 space-y-5">
              <DeliveryMap
                status={activeJob.stage === 'picked_up' ? 'delivering' : 'ready'}
                pickupCode={activeJob.code}
                postalCode={postalFromAddress(activeJob.customerAddress)}
                pickupLabel={`${activeJob.pickup} — récupération (démo)`}
                destinationLabel={activeJob.customerAddress}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-sand p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-leaf/55"><Store className="h-4 w-4 text-bissap" /> Récupération</p>
                  <p className="mt-2 font-semibold text-leaf">{activeJob.pickup}</p>
                  <p className="text-sm text-ink/70">{activeJob.pickupAddress}</p>
                </div>
                <div className="rounded-2xl bg-sand p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-leaf/55"><MapPin className="h-4 w-4 text-bissap" /> Livraison</p>
                  <p className="mt-2 font-semibold text-leaf">{activeJob.customer}</p>
                  <p className="text-sm text-ink/70">{activeJob.customerAddress}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink/75">
                <span className="inline-flex items-center gap-1.5"><Package className="h-4 w-4 text-bissap" /> {activeJob.itemsCount} article(s) : {activeJob.itemsSummary}</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-bissap" /> {activeJob.slot}</span>
                {activeJob.instructions && <span>« {activeJob.instructions} »</span>}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a href={`tel:${activeJob.phone.replace(/\s/g, '')}`} className="btn-outline flex-1 !py-3">
                  <Phone className="h-4 w-4" /> Appeler le client (démo)
                </a>
                <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-leaf/5 px-4 py-3 text-sm font-medium text-leaf">
                  <Navigation className="h-4 w-4 text-bissap" /> {distanceFor(activeJob)} · Guillotière
                </span>
              </div>

              {activeJob.stage === 'accepted' && (
                <button type="button" onClick={() => confirmPickup(activeJob)} className="btn-primary w-full !py-4 text-base">
                  <Package className="h-5 w-5" /> Commande récupérée à la boutique
                </button>
              )}

              {activeJob.stage === 'picked_up' && (
                <div className="rounded-3xl border border-leaf/10 bg-sand p-5">
                  <h3 className="font-heading text-lg font-bold text-leaf flex items-center gap-2">
                    <ScanLine className="h-5 w-5 text-bissap" /> Valider la remise au client
                  </h3>
                  <p className="mt-1 text-sm text-ink/65">
                    Scannez le **QR Kwata de la commande du client** (avec le logo au centre), ou saisissez son code à 4 chiffres ci-dessous.
                  </p>

                  <div className="mt-4 rounded-2xl border border-leaf/10 bg-white p-4">
                    <p className="flex items-center gap-2 font-semibold text-leaf text-sm">
                      <Camera className="h-4 w-4 text-bissap" /> Scanner le QR du client
                    </p>
                    {!scannerOpen ? (
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <button type="button" onClick={() => startScanner(activeJob)} className="btn-primary flex-1 !py-3 text-sm">
                          Ouvrir le scanner
                        </button>
                        <button type="button" onClick={() => simulateScan(activeJob)} className="btn-outline flex-1 !py-3 text-sm">
                          Simuler le scan (test démo)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleScanPayload(activeJob, buildDeliveryQrPayload(activeJob.clientOrderId || activeJob.id, '0000'))}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-bissap/25 px-4 py-3 text-sm font-semibold text-bissap transition-colors hover:bg-bissap/5"
                        >
                          Tester un faux QR (démo)
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black">
                          <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
                          <span className="pointer-events-none absolute left-4 top-4 h-10 w-10 border-l-4 border-t-4 border-plantain rounded-tl-xl" />
                          <span className="pointer-events-none absolute right-4 top-4 h-10 w-10 border-r-4 border-t-4 border-plantain rounded-tr-xl" />
                          <span className="pointer-events-none absolute bottom-4 left-4 h-10 w-10 border-b-4 border-l-4 border-plantain rounded-bl-xl" />
                          <span className="pointer-events-none absolute bottom-4 right-4 h-10 w-10 border-b-4 border-r-4 border-plantain rounded-br-xl" />
                        </div>
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                          <button type="button" onClick={stopScanner} className="btn-outline flex-1 !py-2.5 text-sm">Arrêter le scanner</button>
                          <button type="button" onClick={() => simulateScan(activeJob)} className="btn-secondary flex-1 !py-2.5 text-sm !bg-plantain">Simuler un scan réussi (démo)</button>
                          <button
                            type="button"
                            onClick={() => handleScanPayload(activeJob, buildDeliveryQrPayload(activeJob.clientOrderId || activeJob.id, '0000'))}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-bissap/25 px-4 py-2.5 text-sm font-semibold text-bissap transition-colors hover:bg-bissap/5"
                          >
                            Tester un faux QR
                          </button>
                        </div>
                      </div>
                    )}
                    {scannerError && <p className="mt-3 text-sm font-medium text-bissap">{scannerError}</p>}
                  </div>

                  <div className="my-5 flex items-center gap-3">
                    <span className="h-px flex-1 bg-leaf/10" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-leaf/45">Ou saisir le code</span>
                    <span className="h-px flex-1 bg-leaf/10" />
                  </div>

                  <h4 className="font-heading text-base font-bold text-leaf flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-bissap" /> Code de remise du client
                  </h4>
                  <p className="mt-1 text-sm text-ink/65">
                    Demandez au client les **4 chiffres** affichés sur sa confirmation, puis saisissez-les ici.
                  </p>

                  <div className={`mt-5 flex justify-center gap-3 ${codeError ? 'animate-shake' : ''}`} aria-live="polite">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 font-heading text-2xl font-extrabold transition-colors ${
                          codeError
                            ? 'border-bissap bg-bissap/10 text-bissap'
                            : i < enteredCode.length
                              ? 'border-leaf bg-leaf text-plantain'
                              : 'border-leaf/20 bg-white text-leaf/30'
                        }`}
                      >
                        {enteredCode[i] || '•'}
                      </span>
                    ))}
                  </div>
                  {codeError && (
                    <p className="mt-3 text-center text-sm font-medium text-bissap">Code incorrect — vérifiez les chiffres avec le client.</p>
                  )}

                  <div className="mx-auto mt-5 grid max-w-xs grid-cols-3 gap-2">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => pressDigit(activeJob, d)}
                        className="h-14 rounded-2xl border border-leaf/10 bg-white font-heading text-xl font-bold text-leaf shadow-sm transition-all hover:border-plantain hover:bg-plantain/10 active:scale-95"
                      >
                        {d}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => { setEnteredCode(''); setCodeError(false); }}
                      className="h-14 rounded-2xl text-sm font-semibold text-leaf/50 transition-colors hover:text-leaf"
                    >
                      Effacer
                    </button>
                    <button
                      type="button"
                      onClick={() => pressDigit(activeJob, '0')}
                      className="h-14 rounded-2xl border border-leaf/10 bg-white font-heading text-xl font-bold text-leaf shadow-sm transition-all hover:border-plantain hover:bg-plantain/10 active:scale-95"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      aria-label="Supprimer un chiffre"
                      onClick={() => { setEnteredCode((c) => c.slice(0, -1)); setCodeError(false); }}
                      className="h-14 rounded-2xl border border-leaf/10 bg-white text-xl font-bold text-leaf shadow-sm transition-all hover:border-plantain hover:bg-plantain/10 active:scale-95"
                    >
                      ⌫
                    </button>
                  </div>

                  <p className="mt-4 text-center text-xs text-leaf/45">
                    Astuce démo : ce client vous donnera le code <span className="font-bold text-leaf/70">{activeJob.code}</span>.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Courses disponibles */}
        <section>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-bold text-leaf">Commandes à récupérer</h2>
              <p className="mt-1 text-sm text-ink/65">Dès qu’un livreur récupère une commande, elle disparaît de la liste des autres livreurs.</p>
            </div>
            <span className="rounded-full bg-plantain/20 px-3 py-1 text-xs font-semibold text-leaf whitespace-nowrap">{availableJobs.length} à récupérer</span>
          </div>

          <div className="card mt-4 p-4">
            <p className="text-sm font-semibold text-leaf">Livreurs en ligne (démo)</p>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-leaf/5 px-3 py-2 text-sm">
                <span className="font-medium text-leaf">Vous — {courierSession.name}</span>
                <span className="text-xs text-leaf/60">{activeJob ? `En course ${activeJob.id}` : online ? 'En ligne, libre' : 'Hors ligne'}</span>
              </div>
              {otherCouriers.map((other) => (
                <div key={other.name} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sand px-3 py-2 text-sm">
                  <span className="font-medium text-leaf">{other.name}</span>
                  {other.busyWith ? (
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-leaf/60">En course {other.busyWith}</span>
                      <button
                        type="button"
                        onClick={() => simulateOtherDelivered(other.name, other.busyWith as string)}
                        className="rounded-full bg-white border border-leaf/15 px-3 py-1.5 text-[11px] font-semibold text-leaf hover:border-plantain"
                      >
                        Simuler : il termine sa livraison
                      </button>
                    </span>
                  ) : availableJobs.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => simulateOtherPickup(other.name)}
                      className="rounded-full bg-white border border-leaf/15 px-3 py-1.5 text-[11px] font-semibold text-leaf hover:border-plantain"
                    >
                      Simuler : il récupère la 1ʳᵉ commande
                    </button>
                  ) : (
                    <span className="text-xs text-leaf/60">En ligne, libre</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {availableJobs.length === 0 && (
              <div className="card p-8 text-center">
                <Bike className="mx-auto h-9 w-9 text-leaf/25" />
                <p className="mt-3 font-semibold text-leaf">Aucune course disponible pour le moment</p>
                <p className="mt-1 text-sm text-ink/60">Restez en ligne : une nouvelle commande apparaîtra ici dès qu’une boutique la proposera.</p>
              </div>
            )}

            {availableJobs.map((job) => (
              <article key={job.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-heading text-lg font-bold text-leaf">{job.id}</p>
                    <p className="text-xs text-leaf/55 flex items-center gap-1.5 mt-0.5">
                      <Clock className="h-3.5 w-3.5" /> Créneau {job.slot} · {distanceFor(job)} · {job.itemsCount} article(s)
                    </p>
                  </div>
                  <span className="rounded-full bg-plantain px-3 py-1.5 text-sm font-bold text-leaf whitespace-nowrap">{formatPrice(job.payout)}</span>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <p className="flex items-start gap-2">
                    <Store className="mt-0.5 h-4 w-4 flex-shrink-0 text-leaf" />
                    <span><span className="font-medium text-leaf">Récupération :</span> {job.pickup} — {job.pickupAddress}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-bissap" />
                    <span><span className="font-medium text-leaf">Livraison :</span> {job.customerAddress}</span>
                  </p>
                  <p className="flex items-start gap-2 text-ink/65">
                    <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-leaf/50" />
                    <span>{job.itemsSummary}</span>
                  </p>
                </div>

                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => refuseJob(job)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-leaf/15 px-4 py-3 font-semibold text-leaf/60 transition-colors hover:border-bissap/40 hover:text-bissap"
                  >
                    <X className="h-4 w-4" /> Refuser
                  </button>
                  <button
                    type="button"
                    disabled={!online || !!activeJob}
                    onClick={() => acceptJob(job)}
                    className="btn-primary flex-[2] !py-3 disabled:!bg-leaf/15 disabled:!text-leaf/40"
                  >
                    <CheckCircle2 className="h-5 w-5" /> Récupérer cette commande
                  </button>
                </div>
                {activeJob && (
                  <p className="mt-2 text-xs text-leaf/50">Terminez la course en cours avant d’en accepter une nouvelle.</p>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Terminées */}
        {deliveredJobs.length > 0 && (
          <section>
            <h2 className="font-heading text-xl font-bold text-leaf">Terminées aujourd’hui</h2>
            <div className="mt-3 space-y-2">
              {deliveredJobs.map((j) => (
                <div key={j.id} className="card flex items-center justify-between gap-3 p-4">
                  <p className="flex items-center gap-2 text-sm font-medium text-leaf min-w-0">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{j.id} · {j.pickup} → {j.customer}</span>
                  </p>
                  <span className="font-heading font-bold text-leaf whitespace-nowrap">{formatPrice(j.payout)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="pb-4 text-center text-xs text-leaf/45">
          Application livreur Kwata — démonstration. Adresses, codes et gains fictifs ; position simulée, aucun paiement réel.
        </p>
      </div>
    </div>
  );
}
