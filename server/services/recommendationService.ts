import type { ProductRecord } from '../models/types.ts';

export interface RecommendedProduct extends ProductRecord {
  matchReasons: string[];
  score: number;
}

/**
 * Transparent rule-based recommendation engine.
 * Scores candidate products using category overlap, brand affinity,
 * price proximity, wishlist preferences, and customer ratings.
 * Does not claim AI or machine learning.
 */
export function computeRecommendations(options: {
  allProducts: ProductRecord[];
  targetProduct?: ProductRecord | null;
  wishlistProducts?: ProductRecord[];
  limit?: number;
}): RecommendedProduct[] {
  const { allProducts, targetProduct, wishlistProducts = [], limit = 4 } = options;

  const wishlistIds = new Set(wishlistProducts.map((p) => p.id));
  const wishlistCategories = new Set(wishlistProducts.map((p) => p.category));
  const wishlistBrands = new Set(wishlistProducts.map((p) => p.brand.toLowerCase()));

  const candidates = allProducts.filter((p) => {
    if (targetProduct && p.id === targetProduct.id) return false;
    if (!targetProduct && wishlistIds.has(p.id)) return false;
    return true;
  });

  const scored: RecommendedProduct[] = candidates.map((product) => {
    let score = 0;
    const matchReasons: string[] = [];

    if (targetProduct) {
      if (product.category === targetProduct.category) {
        score += 4.5;
        matchReasons.push(`Same category (${product.categoryName})`);
      }
      if (product.brand.toLowerCase() === targetProduct.brand.toLowerCase()) {
        score += 2.5;
        matchReasons.push(`Same brand (${product.brand})`);
      }
      const priceDiffRatio = Math.abs(product.price - targetProduct.price) / Math.max(targetProduct.price, 1);
      if (priceDiffRatio <= 0.35) {
        score += 2;
        matchReasons.push('Similar price bracket');
      }
    }

    if (wishlistCategories.has(product.category)) {
      score += targetProduct ? 1.5 : 3.5;
      if (!matchReasons.some((r) => r.startsWith('Same category'))) {
        matchReasons.push(`Matches saved category (${product.categoryName})`);
      }
    }

    if (wishlistBrands.has(product.brand.toLowerCase())) {
      score += targetProduct ? 1 : 2.5;
      if (!matchReasons.some((r) => r.startsWith('Same brand'))) {
        matchReasons.push(`Matches saved brand (${product.brand})`);
      }
    }

    if (product.rating >= 4.7) {
      score += 1.6;
      matchReasons.push('Top-rated by reviewers');
    } else {
      score += product.rating * 0.25;
    }

    if (product.availability === 'in_stock') {
      score += 0.5;
    }

    if (matchReasons.length === 0) {
      matchReasons.push('Popular pick in catalog');
    }

    return {
      ...product,
      matchReasons: matchReasons.slice(0, 2),
      score: Number(score.toFixed(2)),
    };
  });

  scored.sort((a, b) => b.score - a.score || b.rating - a.rating);
  return scored.slice(0, limit);
}
