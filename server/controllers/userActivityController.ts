import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { asCleanString, hasNoSqlOperator } from '../middleware/validate.ts';
import {
  addToWishlist,
  createReview,
  deleteReview,
  findProductById,
  findProductsByIds,
  findReviewById,
  findUserReviewForProduct,
  getRecentlyViewedProducts,
  getUserWishlistProductIds,
  listReviewsByProduct,
  listReviewsByUser,
  recordRecentlyViewed,
  removeFromWishlist,
  updateReview,
} from '../services/store.ts';

/* ==================== REVIEWS ==================== */

export async function getProductReviews(req: AuthenticatedRequest, res: Response): Promise<void> {
  const productId = asCleanString(req.params.productId, 120);
  const reviews = await listReviewsByProduct(productId);
  res.json({ reviews });
}

export async function getMyReviews(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const reviews = await listReviewsByUser(req.user.id);
  const enriched = await Promise.all(
    reviews.map(async (rev) => {
      const product = await findProductById(rev.productId);
      return {
        ...rev,
        productName: product?.name || 'Product unavailable',
        productBrand: product?.brand || '',
        productImage: product?.image || '',
      };
    })
  );
  res.json({ reviews: enriched });
}

export async function postReview(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }

  const productId = asCleanString(req.body?.productId, 120);
  const title = asCleanString(req.body?.title, 120);
  const comment = asCleanString(req.body?.comment, 1200);
  const rating = Number(req.body?.rating);

  const product = await findProductById(productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Rating must be a whole number between 1 and 5.' });
    return;
  }
  if (comment.length < 10) {
    res.status(400).json({ error: 'Please write at least 10 characters for your review.' });
    return;
  }

  const existing = await findUserReviewForProduct(req.user.id, product.id);
  if (existing) {
    res.status(409).json({
      error: 'You have already reviewed this product. You can edit or delete your existing review.',
    });
    return;
  }

  const review = await createReview({
    productId: product.id,
    userId: req.user.id,
    userName: req.user.name,
    rating,
    title,
    comment,
  });

  const updatedProduct = await findProductById(product.id);
  res.status(201).json({
    message: 'Review submitted.',
    review,
    productRating: updatedProduct?.rating ?? product.rating,
    reviewCount: updatedProduct?.reviewCount ?? product.reviewCount,
  });
}

export async function editReview(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }

  const id = asCleanString(req.params.id, 120);
  const existing = await findReviewById(id);
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (existing.userId !== req.user.id) {
    res.status(403).json({ error: 'You can only edit your own reviews.' });
    return;
  }

  const rating = Number(req.body?.rating);
  const title = asCleanString(req.body?.title, 120);
  const comment = asCleanString(req.body?.comment, 1200);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    return;
  }
  if (comment.length < 10) {
    res.status(400).json({ error: 'Review comment must be at least 10 characters.' });
    return;
  }

  const updated = await updateReview(id, { rating, title, comment });
  const updatedProduct = await findProductById(existing.productId);
  res.json({
    message: 'Review updated.',
    review: updated,
    productRating: updatedProduct?.rating ?? 0,
    reviewCount: updatedProduct?.reviewCount ?? 0,
  });
}

export async function removeReview(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const id = asCleanString(req.params.id, 120);
  const existing = await findReviewById(id);
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (existing.userId !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ error: 'You can only delete your own reviews.' });
    return;
  }

  await deleteReview(id);
  const updatedProduct = await findProductById(existing.productId);
  res.json({
    message: 'Review deleted.',
    productRating: updatedProduct?.rating ?? 0,
    reviewCount: updatedProduct?.reviewCount ?? 0,
  });
}

/* ==================== WISHLIST ==================== */

export async function getWishlist(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const productIds = await getUserWishlistProductIds(req.user.id);
  const products = await findProductsByIds(productIds);
  res.json({ productIds, products });
}

export async function addWishlistItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const productId = asCleanString(req.params.productId, 120);
  const product = await findProductById(productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const result = await addToWishlist(req.user.id, product.id);
  res.status(result.added ? 201 : 200).json({
    added: result.added,
    message: result.added ? 'Saved to your wishlist.' : 'Product is already in your wishlist.',
    productId: product.id,
  });
}

export async function removeWishlistItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const productId = asCleanString(req.params.productId, 120);
  await removeFromWishlist(req.user.id, productId);
  res.json({ message: 'Removed from wishlist.', productId });
}

/* ==================== RECENTLY VIEWED ==================== */

export async function getRecentlyViewed(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const products = await getRecentlyViewedProducts(req.user.id, 10);
  res.json({ products });
}

export async function trackRecentlyViewed(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const productId = asCleanString(req.params.productId, 120);
  const product = await findProductById(productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  await recordRecentlyViewed(req.user.id, product.id);
  res.status(204).send();
}
