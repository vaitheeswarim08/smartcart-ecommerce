import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { asCleanString, parseOptionalNumber } from '../middleware/validate.ts';
import type { AvailabilityStatus } from '../models/types.ts';
import { computeRecommendations } from '../services/recommendationService.ts';
import {
  findProductById,
  findProductsByIds,
  getUserWishlistProductIds,
  listBrands,
  listCategories,
  listReviewsByProduct,
  queryProducts,
  recordRecentlyViewed,
} from '../services/store.ts';

const VALID_AVAILABILITY = new Set(['in_stock', 'limited', 'out_of_stock']);
const VALID_SORTS = new Set(['price_asc', 'price_desc', 'rating_desc', 'newest']);

export async function getProducts(req: Request, res: Response): Promise<void> {
  const search = asCleanString(req.query.search, 120);
  const category = asCleanString(req.query.category, 80);
  const brand = asCleanString(req.query.brand, 80);
  const minPrice = parseOptionalNumber(req.query.minPrice);
  const maxPrice = parseOptionalNumber(req.query.maxPrice);
  const minRating = parseOptionalNumber(req.query.minRating);
  const rawAvail = asCleanString(req.query.availability, 30);
  const availability = VALID_AVAILABILITY.has(rawAvail) ? (rawAvail as AvailabilityStatus) : '';
  const rawSort = asCleanString(req.query.sort, 30);
  const sort = VALID_SORTS.has(rawSort)
    ? (rawSort as 'price_asc' | 'price_desc' | 'rating_desc' | 'newest')
    : 'newest';
  const limit = parseOptionalNumber(req.query.limit);

  const products = await queryProducts({
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    availability,
    sort,
    limit: limit ? Math.min(Math.floor(limit), 100) : undefined,
  });

  res.json({
    products,
    total: products.length,
  });
}

export async function getHomeData(req: AuthenticatedRequest, res: Response): Promise<void> {
  const [allProducts, categories] = await Promise.all([queryProducts({}), listCategories()]);

  const trending = allProducts.filter((p) => p.isTrending).slice(0, 6);
  const topRated = [...allProducts]
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, 6);
  const recentlyAdded = [...allProducts]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  let wishlistProducts = [] as typeof allProducts;
  if (req.user) {
    const wishlistIds = await getUserWishlistProductIds(req.user.id);
    wishlistProducts = await findProductsByIds(wishlistIds);
  }

  const recommended = computeRecommendations({
    allProducts,
    wishlistProducts,
    limit: 4,
  });

  res.json({
    categories,
    trending,
    topRated,
    recentlyAdded,
    recommended,
  });
}

export async function getProductBrands(_req: Request, res: Response): Promise<void> {
  const brands = await listBrands();
  res.json({ brands });
}

export async function getProductById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = asCleanString(req.params.id, 120);
  const product = await findProductById(id);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  if (req.user) {
    await recordRecentlyViewed(req.user.id, product.id);
  }

  const [reviews, allProducts] = await Promise.all([
    listReviewsByProduct(product.id),
    queryProducts({}),
  ]);

  let wishlistProducts = [] as typeof allProducts;
  if (req.user) {
    const ids = await getUserWishlistProductIds(req.user.id);
    wishlistProducts = await findProductsByIds(ids);
  }

  const related = computeRecommendations({
    allProducts,
    targetProduct: product,
    wishlistProducts,
    limit: 4,
  });

  res.json({
    product,
    reviews,
    related,
  });
}

export async function getRecommendations(req: AuthenticatedRequest, res: Response): Promise<void> {
  const productId = asCleanString(req.query.productId, 120);
  const limitRaw = parseOptionalNumber(req.query.limit);
  const limit = limitRaw ? Math.min(Math.max(Math.floor(limitRaw), 1), 12) : 4;

  const allProducts = await queryProducts({});
  const targetProduct = productId ? await findProductById(productId) : null;

  let wishlistProducts = [] as typeof allProducts;
  if (req.user) {
    const ids = await getUserWishlistProductIds(req.user.id);
    wishlistProducts = await findProductsByIds(ids);
  }

  const recommendations = computeRecommendations({
    allProducts,
    targetProduct,
    wishlistProducts,
    limit,
  });

  res.json({
    recommendations,
    methodology:
      'Rule-based suggestions weighted by matching category, brand affinity, similar price range, wishlist history, and reviewer ratings.',
  });
}

export async function getCategories(_req: Request, res: Response): Promise<void> {
  const categories = await listCategories();
  res.json({ categories });
}
