export type Lang = "bn" | "en";
export type LText = { bn: string; en: string };
export type Zone = "dhaka" | "outside";

export interface Variant {
  id: string;
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: LText;
  description: LText;
  categoryId: string;
  images: string[];
  /** Selling price in BDT */
  price: number;
  /** Regular (strikethrough) price in BDT; 0 or <= price means no discount */
  comparePrice: number;
  rating: number;
  reviews: number;
  variants: Variant[];
  sizes: string[];
  featured: boolean;
  inStock: boolean;
}

export interface Category {
  id: string;
  name: LText;
  image: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: LText;
  headline: LText;
  sub: LText;
  cta: LText;
  cta2: LText;
  image: string;
}

export interface PromoBanner {
  id: string;
  headline: LText;
  sub: LText;
  cta: LText;
  image: string;
  categoryId: string;
}

export interface Settings {
  brandName: LText;
  tagline: LText;
  logoUrl: string;
  announcement: LText;
  primaryColor: string;
  accentColor: string;
  defaultLang: Lang;
  deliveryDhaka: number;
  deliveryOutside: number;
  whatsapp: string;
  facebook: string;
  instagram: string;
  youtube: string;
  heroVideoEnabled: boolean;
  heroVideoUrl: string;
}

export interface OrderLine {
  productId: string;
  name: string;
  variant: string;
  size: string;
  qty: number;
  unitPrice: number;
}

export interface Customer {
  name: string;
  phone: string;
  address: string;
  note: string;
}

export interface Order {
  id: string;
  createdAt: string;
  lang: Lang;
  lines: OrderLine[];
  zone: Zone;
  deliveryFee: number;
  subtotal: number;
  total: number;
  customer: Customer;
  message: string;
  whatsappUrl: string;
}

export interface StoreData {
  settings: Settings;
  products: Product[];
  categories: Category[];
  heroSlides: HeroSlide[];
  promos: PromoBanner[];
  orders: Order[];
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  size: string;
  qty: number;
}
