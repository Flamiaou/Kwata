import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { OrderStatus } from '../types';

interface DeliveryMapProps {
  status: OrderStatus;
  pickupCode: string;
  postalCode: string;
  pickupLabel: string;
  destinationLabel: string;
}

const PICKUP: L.LatLngExpression = [45.7395, 4.8375]; // Guillotière, Lyon (point de démo)

function destinationFor(postalCode: string, pickupCode: string): [number, number] {
  const bases: Record<string, [number, number]> = {
    '69001': [45.764, 4.835],
    '69002': [45.757, 4.832],
    '69003': [45.747, 4.85],
    '69004': [45.773, 4.83],
    '69005': [45.75, 4.82],
    '69006': [45.743, 4.835],
    '69007': [45.7335, 4.833],
    '69008': [45.738, 4.86],
    '69009': [45.781, 4.82],
  };
  const base = bases[postalCode] || [45.741, 4.845];
  const n = Number.parseInt(pickupCode || '0', 10) || 0;
  const dLat = ((n % 7) - 3) * 0.0012;
  const dLng = ((n % 5) - 2) * 0.0012;
  return [base[0] + dLat, base[1] + dLng];
}

function lerpLatLng(a: L.LatLng, b: L.LatLng, t: number): L.LatLng {
  return L.latLng(a.lat + (b.lat - a.lat) * t, a.lng + (b.lng - a.lng) * t);
}

function routePoints(pickup: L.LatLngExpression, destination: L.LatLngExpression): L.LatLng[] {
  const a = L.latLng(pickup);
  const b = L.latLng(destination);
  const mid1 = lerpLatLng(a, b, 0.35);
  mid1.lat += 0.003;
  const mid2 = lerpLatLng(a, b, 0.68);
  mid2.lat -= 0.002;
  return [a, mid1, mid2, b];
}

function pointAlong(points: L.LatLng[], fraction: number): L.LatLng {
  if (fraction <= 0) return points[0];
  if (fraction >= 1) return points[points.length - 1];
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const d = points[i - 1].distanceTo(points[i]);
    lengths.push(d);
    total += d;
  }
  let remaining = total * fraction;
  for (let i = 1; i < points.length; i++) {
    const d = lengths[i - 1];
    if (remaining <= d) return lerpLatLng(points[i - 1], points[i], d === 0 ? 0 : remaining / d);
    remaining -= d;
  }
  return points[points.length - 1];
}

function courierFraction(status: OrderStatus): number {
  switch (status) {
    case 'received':
    case 'preparing':
      return 0;
    case 'ready':
      return 0.05;
    case 'delivering':
      return 0.55;
    case 'delivered':
      return 1;
  }
}

export function DeliveryMap({ status, pickupCode, postalCode, pickupLabel, destinationLabel }: DeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const courierRef = useRef<L.Marker | null>(null);
  const routeRef = useRef<L.LatLng[]>([]);

  const destination = destinationFor(postalCode, pickupCode);
  const destKey = `${destination[0]},${destination[1]}`;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const dest = (destKey.split(',').map(Number) as [number, number]);
    const route = routePoints(PICKUP, dest);
    routeRef.current = route;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      attributionControl: true,
    });
    mapRef.current = map;

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    L.polyline(route, { color: '#FFC933', weight: 9, opacity: 0.45 }).addTo(map);
    L.polyline(route, { color: '#A3154A', weight: 4, opacity: 0.95 }).addTo(map);

    L.circleMarker(PICKUP, { radius: 9, color: '#FFFFFF', weight: 3, fillColor: '#0E3B2C', fillOpacity: 1 })
      .bindPopup(pickupLabel)
      .addTo(map);
    L.circleMarker(dest, { radius: 9, color: '#FFFFFF', weight: 3, fillColor: '#A3154A', fillOpacity: 1 })
      .bindPopup(destinationLabel)
      .addTo(map);

    const icon = L.divIcon({
      className: 'kwata-courier-marker',
      html: '<div class="kwata-courier-dot">K</div>',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });
    const courier = L.marker(pointAlong(route, courierFraction(status)), { icon })
      .bindPopup('Livreur Kwata — position simulée (démo)')
      .addTo(map);
    courierRef.current = courier;

    map.fitBounds(L.latLngBounds([L.latLng(PICKUP), L.latLng(dest)]).pad(0.28));

    return () => {
      map.remove();
      mapRef.current = null;
      courierRef.current = null;
    };
    // Initialisation une seule fois par destination
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destKey]);

  useEffect(() => {
    const courier = courierRef.current;
    const route = routeRef.current;
    if (!courier || route.length === 0) return;

    if (status !== 'delivering') {
      const pos = pointAlong(route, courierFraction(status));
      courier.setLatLng(pos);
      mapRef.current?.panTo(pos, { animate: true, duration: 0.6 });
      return;
    }

    // Faux suivi animé (démo) : le livreur avance le long du trajet en continu.
    let raf = 0;
    const duration = 36000; // 36 secondes par traversée complète
    const from = 0.08;
    const to = 0.94;
    const start = performance.now();
    const tick = (now: number) => {
      const t = ((now - start) % duration) / duration;
      const fraction = from + (to - from) * t;
      courier.setLatLng(pointAlong(route, fraction));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  return (
    <div className="relative z-0 overflow-hidden rounded-2xl border border-leaf/10">
      <div ref={containerRef} className="h-[320px] w-full bg-[#f3eee8]" aria-label="Carte de suivi du livreur (démo)" />
    </div>
  );
}
