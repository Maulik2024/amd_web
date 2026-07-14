export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  metaKeywords?: string | null;
  _count?: { products: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string | null;
  description?: string | null;
  benefits?: string | null;
  ingredients?: string | null;
  howToUse?: string | null;
  price: string | number;
  compareAtPrice?: string | number | null;
  stock: number;
  lowStockAlert?: number;
  unit?: string | null;
  weight?: string | null;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  metaKeywords?: string | null;
  category: { id: string; name: string; slug: string };
  categoryId?: string;
  images: ProductImage[];
  createdAt?: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  image: string;
  link?: string | null;
  position: 'HOME_DESKTOP' | 'HOME_MOBILE';
  sortOrder: number;
  isActive: boolean;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  price: string | number;
  total: string | number;
}

export interface Order {
  id: string;
  orderNumber: string;
  businessName?: string | null;
  customerName: string;
  mobileNumber: string;
  gstNumber?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  grandTotal: string | number;
  status: OrderStatus;
  notes?: string | null;
  whatsappSent: boolean;
  items: OrderItem[];
  createdAt: string;
}

export interface Settings {
  id: string;
  siteName: string;
  logo?: string | null;
  favicon?: string | null;
  whatsappNumber: string;
  contactPhone?: string | null;
  contactEmail?: string | null;
  address?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  twitterUrl?: string | null;
  youtubeUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  metaKeywords?: string | null;
  freeShippingText?: string | null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  image: string | null;
  quantity: number;
  stock: number;
}

export interface DashboardStats {
  totalOrders: number;
  todayOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockCount: number;
  totalRevenue: string | number;
  recentOrders: Order[];
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
}
