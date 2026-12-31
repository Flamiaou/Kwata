// Payload du QR de remise Kwata : un QR unique par commande.
// En production, le payload serait un jeton signé vérifié côté serveur.
export function buildDeliveryQrPayload(orderId: string, pickupCode: string): string {
  return `KWATA|DELIVERY|${orderId}|${pickupCode}`;
}

export function parseDeliveryQrPayload(
  raw: string
): { orderId: string; code: string } | null {
  const parts = raw.trim().split('|');
  if (parts.length === 4 && parts[0] === 'KWATA' && parts[1] === 'DELIVERY') {
    return { orderId: parts[2], code: parts[3] };
  }
  return null;
}

export function qrMatchesJob(raw: string, orderId: string, code: string): boolean {
  const parsed = parseDeliveryQrPayload(raw);
  if (parsed) return parsed.orderId === orderId && parsed.code === code;
  // Tolérance : un QR contenant uniquement le code à 4 chiffres
  return raw.trim() === code;
}
