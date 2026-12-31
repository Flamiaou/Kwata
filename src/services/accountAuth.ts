import { sha256Hex } from './hash';
import { loadFromStorage, saveToStorage } from './storage';
import {
  DEMO_COURIER_EMAIL,
  DEMO_COURIER_NAME,
  DEMO_COURIER_PASSWORD_SHA256,
  DEMO_COURIER_PSEUDO,
} from '../data/demoAccounts';

export interface RegisteredCourier {
  name: string;
  pseudo: string;
  phone: string;
  vehicle: string;
  zone: string;
  passwordHash: string;
}

const REGISTERED_KEY = 'demo_couriers';
const COURIER_SESSION_KEY = 'kwata_courier_demo_session';

export function loadRegisteredCouriers(): RegisteredCourier[] {
  return loadFromStorage<RegisteredCourier[]>(REGISTERED_KEY, []);
}

export interface CourierSession {
  name: string;
  pseudo: string;
}

export function getCourierSession(): CourierSession | null {
  try {
    const raw = window.sessionStorage.getItem(COURIER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CourierSession;
    return parsed && parsed.pseudo ? parsed : null;
  } catch {
    return null;
  }
}

export function setCourierSession(session: CourierSession): void {
  try {
    window.sessionStorage.setItem(COURIER_SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function clearCourierSession(): void {
  try {
    window.sessionStorage.removeItem(COURIER_SESSION_KEY);
  } catch {
    // ignore
  }
}

export async function checkCourierLogin(
  identifier: string,
  password: string
): Promise<{ ok: boolean; message?: string; session?: CourierSession }> {
  const id = identifier.trim().toLowerCase();
  if (!id || !password) return { ok: false, message: 'Veuillez saisir votre pseudo et votre mot de passe.' };
  const hash = await sha256Hex(password).catch(() => '');

  if (id === DEMO_COURIER_PSEUDO.toLowerCase() || id === DEMO_COURIER_EMAIL.toLowerCase()) {
    if (hash === DEMO_COURIER_PASSWORD_SHA256) {
      return { ok: true, session: { name: DEMO_COURIER_NAME, pseudo: DEMO_COURIER_PSEUDO } };
    }
    return { ok: false, message: 'Mot de passe incorrect pour le compte livreur démo.' };
  }

  const found = loadRegisteredCouriers().find((c) => c.pseudo.toLowerCase() === id);
  if (!found) {
    return { ok: false, message: 'Aucun compte livreur trouvé avec ce pseudo (démo). Créez un compte ci-dessus.' };
  }
  if (hash !== found.passwordHash) {
    return { ok: false, message: 'Mot de passe incorrect.' };
  }
  return { ok: true, session: { name: found.name, pseudo: found.pseudo } };
}

export async function registerCourier(data: {
  name: string;
  pseudo: string;
  phone: string;
  vehicle: string;
  zone: string;
  password: string;
}): Promise<{ ok: boolean; message?: string; session?: CourierSession }> {
  const pseudo = data.pseudo.trim();
  if (!data.name.trim() || !pseudo) return { ok: false, message: 'Veuillez renseigner votre nom et un pseudo.' };
  if (data.password.length < 4) return { ok: false, message: 'Mot de passe trop court (4 caractères minimum, démo).' };
  if (
    pseudo.toLowerCase() === DEMO_COURIER_PSEUDO.toLowerCase() ||
    pseudo.toLowerCase() === DEMO_COURIER_EMAIL.toLowerCase()
  ) {
    return { ok: false, message: 'Ce pseudo est réservé au compte livreur démo.' };
  }
  const existing = loadRegisteredCouriers();
  if (existing.some((c) => c.pseudo.toLowerCase() === pseudo.toLowerCase())) {
    return { ok: false, message: 'Ce pseudo existe déjà (démo). Connectez-vous.' };
  }
  const record: RegisteredCourier = {
    name: data.name.trim(),
    pseudo,
    phone: data.phone.trim(),
    vehicle: data.vehicle,
    zone: data.zone,
    passwordHash: await sha256Hex(data.password),
  };
  saveToStorage(REGISTERED_KEY, [...existing, record]);
  return { ok: true, session: { name: record.name, pseudo: record.pseudo } };
}
