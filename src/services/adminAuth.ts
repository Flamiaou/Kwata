import {
  ADMIN_DEMO_PASSWORD_SHA256,
  ADMIN_DEMO_USERNAME,
  ADMIN_SESSION_KEY,
} from '../data/adminConfig';
import { sha256Hex } from './hash';

export { sha256Hex };

export async function checkAdminCredentials(username: string, password: string): Promise<boolean> {
  if (username.trim().toLowerCase() !== ADMIN_DEMO_USERNAME.toLowerCase()) return false;
  if (!password) return false;
  try {
    const hash = await sha256Hex(password);
    return hash === ADMIN_DEMO_PASSWORD_SHA256;
  } catch {
    return false;
  }
}

export function isAdminAuthenticated(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(): void {
  try {
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
  } catch {
    // ignore
  }
}

export function clearAdminAuthenticated(): void {
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
}
