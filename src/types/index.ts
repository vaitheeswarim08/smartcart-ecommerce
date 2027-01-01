export type UserRole = 'user' | 'admin';
export type AvailabilityStatus = 'in_stock' | 'limited' | 'out_of_stock';
export type StorageMode = 'mongodb' | 'demo';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount?: number;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  categoryName: string;
  image: string;
  price: number;
  originalPrice: number | null;
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  specifications: Record<string, string>;
  warranty: string;
  availability: AvailabilityStatus;
  isTrending: boolean;
  isSampleData: boolean;
  createdAt: string;
  updatedAt: string;
  matchReasons?: string[];
  viewedAt?: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  productName?: string;
  productBrand?: string;
  productImage?: string;
}

export interface AppMeta {
  mode: StorageMode;
  detail: string;
  adminClaimed: boolean;
  sampleNotice: string;
}

export interface ComparisonResponse {
  products: Product[];
  specificationRows: {
    label: string;
    values: string[];
    hasDifference: boolean;
  }[];
  summary: {
    lowestPrice: number;
    lowestPriceProductIds: string[];
    highestRating: number;
    highestRatedProductIds: string[];
    categoriesCompared: string[];
    incompleteSpecsCount: number;
    explanation: string;
  };
}
