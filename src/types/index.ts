export type CategoryId =
  | 'fruits-legumes'
  | 'manioc-tubercules'
  | 'epicerie-seche'
  | 'epices-condiments'
  | 'boissons'
  | 'produits-traditionnels';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  image: string;
  accent: string;
}

export interface Shop {
  id: string;
  name: string;
  description: string;
  quartier: string;
  address: string;
  image: string;
  tags: string[];
  openingHours: string;
  pickupNote: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  unit: string;
  image: string;
  categoryId: CategoryId;
  shopId: string;
  inStock: boolean;
  stockLabel: string;
  quantityInfo: string;
  origin?: string;
  ingredients?: string;
  allergens?: string;
  conservation?: string;
  keywords: string[];
  popular?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface DeliverySlot {
  id: string;
  label: string;
  day: string;
  time: string;
}

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'ready'
  | 'delivering'
  | 'delivered';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  shopName: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
  };
  address: {
    line1: string;
    line2?: string;
    postalCode: string;
    city: string;
  };
  slot: DeliverySlot;
  instructions?: string;
  unavailablePreference: 'replace' | 'refund';
  pickupCode: string;
  isDemo: true;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addresses: SavedAddress[];
}

export interface SavedAddress {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  postalCode: string;
  city: string;
}

export type UnavailablePreference = 'replace' | 'refund';

export interface SearchFilters {
  query: string;
  categoryId?: CategoryId | 'all';
  shopId?: string | 'all';
  inStockOnly?: boolean;
  sort?: 'relevance' | 'price-asc' | 'price-desc' | 'name';
}
