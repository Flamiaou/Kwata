import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface KwataQrCodeProps {
  value: string;
  size?: number;
  className?: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function KwataQrCode({ value, size = 220, className = '' }: KwataQrCodeProps) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qrDataUrl = await QRCode.toDataURL(value, {
          width: 640,
          margin: 2,
          errorCorrectionLevel: 'H',
          color: { dark: '#0E3B2C', light: '#FFFFFF' },
        });
        const qrImg = await loadImage(qrDataUrl);
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 640;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          if (!cancelled) setSrc(qrDataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 640, 640);
        ctx.drawImage(qrImg, 0, 0, 640, 640);

        // Logo Kwata au centre (zone protégée par la correction d'erreurs niveau H)
        try {
          const logo = await loadImage(`${import.meta.env.BASE_URL}favicon.svg`);
          const logoSize = 148;
          const x = (640 - logoSize) / 2;
          const y = (640 - logoSize) / 2;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.roundRect(x - 10, y - 10, logoSize + 20, logoSize + 20, 28);
          ctx.fill();
          ctx.drawImage(logo, x, y, logoSize, logoSize);
        } catch {
          // Sans logo : on garde le QR seul
        }
        if (!cancelled) setSrc(canvas.toDataURL('image/png'));
      } catch {
        if (!cancelled) setSrc(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [value]);

  if (!src) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl bg-sand text-sm text-leaf/50 ${className}`}
        style={{ width: size, height: size }}
      >
        Génération du QR…
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="QR code Kwata de remise — à présenter au livreur pour valider la livraison"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size }}
    />
  );
}
