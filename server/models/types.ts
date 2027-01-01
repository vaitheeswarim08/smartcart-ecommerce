export type UserRole = 'user' | 'admin';

export type AvailabilityStatus = 'in_stock' | 'limited' | 'out_of_stock';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount?: number;
  createdAt: string;
}

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string; // category slug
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
}

export interface ReviewRecord {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistRecord {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
}

export interface RecentlyViewedRecord {
  id: string;
  userId: string;
  productId: string;
  viewedAt: string;
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  availability?: AvailabilityStatus | '';
  sort?: 'price_asc' | 'price_desc' | 'rating_desc' | 'newest' | '';
  limit?: number;
}
