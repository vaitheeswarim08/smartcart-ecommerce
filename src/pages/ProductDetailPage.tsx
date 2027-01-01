import { ArrowLeft, Check, Heart, Pencil, Scale, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/FeedbackStates';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { RatingStars } from '../components/RatingStars';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { api } from '../services/api';
import type { Product, Review } from '../types';
import {
  calculateSavingsPercent,
  formatDate,
  formatPrice,
  getApiErrorMessage,
  getAvailabilityClass,
  getAvailabilityLabel,
} from '../utils/format';

interface ProductDetailPayload {
  product: Product;
  reviews: Review[];
  related: Product[];
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { isSelected, toggleCompare } = useCompare();
  const { isSaved, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<ProductDetailPayload>(`/products/${encodeURIComponent(id)}`);
      setProduct(data.product);
      setReviews(data.reviews);
      setRelated(data.related);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load product details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
    setEditingReviewId(null);
    setRating(5);
    setTitle('');
    setComment('');
  }, [loadProduct]);

  const myExistingReview = user ? reviews.find((r) => r.userId === user.id) : undefined;

  const startEditing = (review: Review) => {
    setEditingReviewId(review.id);
    setRating(review.rating);
    setTitle(review.title);
    setComment(review.comment);
  };

  const cancelEditing = () => {
    setEditingReviewId(null);
    setRating(5);
    setTitle('');
    setComment('');
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (comment.trim().length < 10) {
      showToast('Please write at least 10 characters for your review.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (editingReviewId) {
        const { data } = await api.put<{
          review: Review;
          productRating: number;
          reviewCount: number;
        }>(`/reviews/${encodeURIComponent(editingReviewId)}`, {
          rating,
          title: title.trim(),
          comment: comment.trim(),
        });
        setReviews((prev) => prev.map((r) => (r.id === editingReviewId ? data.review : r)));
        setProduct((prev) =>
          prev ? { ...prev, rating: data.productRating, reviewCount: data.reviewCount } : prev
        );
        cancelEditing();
        showToast('Your review has been updated.');
      } else {
        const { data } = await api.post<{
          review: Review;
          productRating: number;
          reviewCount: number;
        }>('/reviews', {
          productId: product.id,
          rating,
          title: title.trim(),
          comment: comment.trim(),
        });
        setReviews((prev) => [data.review, ...prev]);
        setProduct((prev) =>
          prev ? { ...prev, rating: data.productRating, reviewCount: data.reviewCount } : prev
        );
        cancelEditing();
        showToast('Review submitted. Thank you for sharing feedback.');
      }
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      const { data } = await api.delete<{ productRating: number; reviewCount: number }>(
        `/reviews/${encodeURIComponent(reviewId)}`
      );
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setProduct((prev) =>
        prev ? { ...prev, rating: data.productRating, reviewCount: data.reviewCount } : prev
      );
      if (editingReviewId === reviewId) cancelEditing();
      showToast('Review deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  if (loading) return <div className="mx-auto max-w-[1200px] px-4 py-12"><LoadingState label="Loading product details..." /></div>;
  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12">
        <ErrorState message={error || 'Product not found.'} onRetry={() => void loadProduct()} />
      </div>
    );
  }

  const comparing = isSelected(product.id);
  const saved = isSaved(product.id);
  const savings = calculateSavingsPercent(product.price, product.originalPrice);
  const specEntries = Object.entries(product.specifications || {});

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-center gap-2 text-xs text-[#686e7a]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 hover:text-[#111317]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>
        <span aria-hidden="true">/</span>
        <Link to={`/catalog?category=${encodeURIComponent(product.category)}`} className="hover:text-[#111317]">
          {product.categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-[#111317]">{product.name}</span>
      </div>

      {/* Main PDP Split */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Left: Product Image */}
        <div className="overflow-hidden rounded-2xl border border-[#e2e4e8] bg-white lg:col-span-6 lg:sticky lg:top-24">
          <ProductImage
            src={product.image}
            alt={product.name}
            categoryLabel={product.categoryName}
            aspectClass="aspect-[4/3]"
          />
        </div>

        {/* Right: Contiguous Purchase/Evaluation Module */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#e2e4e8] bg-white p-6 sm:p-8">
            <p className="text-xs font-medium text-[#4a4f5a]">
              {product.brand}
              <span aria-hidden="true"> · </span>
              {product.categoryName}
              {product.isSampleData && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-[#686e7a]">Sample Listing</span>
                </>
              )}
            </p>

            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111317] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" showCount />
              <span aria-hidden="true" className="text-[#c9cdd4]">·</span>
              <span className={`text-sm font-medium ${getAvailabilityClass(product.availability)}`}>
                {getAvailabilityLabel(product.availability)}
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-3 border-t border-[#efefe9] pt-5">
              <span className="font-mono text-3xl font-medium tabular-nums text-[#111317]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="font-mono text-base tabular-nums text-[#686e7a] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {savings && (
                <span className="text-xs font-semibold text-[#047857] tabular-nums">
                  Save {savings}% vs listed reference
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4a4f5a]">
              {product.description}
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-colors ${
                  comparing
                    ? 'bg-[#1d4ed8] text-white hover:bg-[#1e40af]'
                    : 'bg-[#111317] text-white hover:bg-[#1d4ed8]'
                }`}
              >
                {comparing ? <Check className="h-4 w-4" aria-hidden="true" /> : <Scale className="h-4 w-4" aria-hidden="true" />}
                <span>{comparing ? 'Added to Comparison' : 'Add to Comparison'}</span>
              </button>

              <button
                type="button"
                onClick={() => void toggleWishlist(product.id, product.name)}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-5 text-sm font-medium transition-colors ${
                  saved
                    ? 'border-[#111317] bg-[#efefe9] text-[#111317]'
                    : 'border-[#d4d7de] bg-white text-[#111317] hover:border-[#111317]'
                }`}
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{saved ? 'Saved' : 'Save to Wishlist'}</span>
              </button>
            </div>

            <p className="mt-4 text-xs text-[#686e7a]">
              Warranty: <span className="text-[#111317]">{product.warranty}</span>
            </p>

            {product.features.length > 0 && (
              <div className="mt-6 border-t border-[#efefe9] pt-5">
                <h2 className="font-display text-sm font-semibold text-[#111317]">Key Features</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#4a4f5a]">
                  {product.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Technical Specifications */}
      {specEntries.length > 0 && (
        <section className="mt-12 border-t border-[#e2e4e8] pt-10">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#111317]">
            Technical Specifications
          </h2>
          <div className="mt-5 overflow-hidden rounded-xl border border-[#e2e4e8] bg-white">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-[#efefe9]">
                {specEntries.map(([key, value]) => (
                  <tr key={key}>
                    <th className="w-1/3 bg-[#fafaf8] px-5 py-3.5 text-xs font-medium text-[#4a4f5a]">
                      {key}
                    </th>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#111317] tabular-nums sm:text-sm">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <section id="reviews" className="mt-12 border-t border-[#e2e4e8] pt-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#111317]">
              Ratings &amp; Reviews
            </h2>
            <p className="mt-1 text-sm text-[#686e7a]">
              Average rating calculated directly from stored customer reviews ({product.reviewCount} total).
            </p>
          </div>
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" showCount />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Review Form */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#e2e4e8] bg-white p-6">
              {!isAuthenticated ? (
                <div>
                  <h3 className="font-display text-base font-semibold text-[#111317]">
                    Write a Review
                  </h3>
                  <p className="mt-1.5 text-sm text-[#686e7a]">
                    Sign in to submit a rating (1–5 stars) and share your experience with other shoppers.
                  </p>
                  <Link
                    to="/auth"
                    className="mt-4 inline-flex rounded-lg bg-[#111317] px-4 py-2 text-xs font-medium text-white hover:bg-[#1d4ed8]"
                  >
                    Sign In to Review
                  </Link>
                </div>
              ) : myExistingReview && !editingReviewId ? (
                <div>
                  <h3 className="font-display text-base font-semibold text-[#111317]">
                    You already reviewed this product
                  </h3>
                  <p className="mt-1.5 text-sm text-[#686e7a]">
                    SmartCart allows one review per user per product. You can update or delete your review below.
                  </p>
                  <button
                    type="button"
                    onClick={() => startEditing(myExistingReview)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#d4d7de] px-3.5 py-2 text-xs font-medium text-[#111317] hover:bg-[#f6f6f4]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit my review</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <h3 className="font-display text-base font-semibold text-[#111317]">
                    {editingReviewId ? 'Edit Your Review' : 'Write a Review'}
                  </h3>

                  <div>
                    <label htmlFor="review-rating" className="block text-xs font-medium text-[#4a4f5a]">
                      Rating (1 to 5)
                    </label>
                    <select
                      id="review-rating"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-3 text-sm text-[#111317]"
                    >
                      <option value={5}>5 — Excellent</option>
                      <option value={4}>4 — Good</option>
                      <option value={3}>3 — Average</option>
                      <option value={2}>2 — Fair</option>
                      <option value={1}>1 — Poor</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="review-title" className="block text-xs font-medium text-[#4a4f5a]">
                      Headline (optional)
                    </label>
                    <input
                      id="review-title"
                      type="text"
                      maxLength={120}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Summarize your takeaway"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-3 text-sm text-[#111317]"
                    />
                  </div>

                  <div>
                    <label htmlFor="review-comment" className="block text-xs font-medium text-[#4a4f5a]">
                      Review Comment
                    </label>
                    <textarea
                      id="review-comment"
                      rows={4}
                      required
                      minLength={10}
                      maxLength={1200}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="What stood out about build quality, value, or specs?"
                      className="mt-1.5 w-full rounded-lg border border-[#d4d7de] bg-white p-3 text-sm text-[#111317]"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1e40af] disabled:opacity-60"
                    >
                      {submitting
                        ? 'Saving...'
                        : editingReviewId
                          ? 'Save Changes'
                          : 'Submit Review'}
                    </button>
                    {editingReviewId && (
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="rounded-lg border border-[#d4d7de] px-4 py-2 text-xs font-medium text-[#4a4f5a] hover:text-[#111317]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Review List */}
          <div className="space-y-4 lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="rounded-xl border border-[#e2e4e8] bg-white p-8 text-center text-sm text-[#686e7a]">
                No reviews yet for this product. Be the first to share an evaluation.
              </div>
            ) : (
              reviews.map((rev) => {
                const isOwner = user?.id === rev.userId;
                const canDelete = isOwner || isAdmin;
                return (
                  <article
                    key={rev.id}
                    className="rounded-xl border border-[#e2e4e8] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <RatingStars rating={rev.rating} size="sm" />
                        {rev.title && (
                          <h4 className="mt-1.5 font-display text-sm font-semibold text-[#111317]">
                            {rev.title}
                          </h4>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => startEditing(rev)}
                            aria-label="Edit review"
                            className="p-1 text-[#686e7a] hover:text-[#111317]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteReview(rev.id)}
                            aria-label="Delete review"
                            className="p-1 text-[#686e7a] hover:text-[#b91c1c]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#4a4f5a]">{rev.comment}</p>
                    <p className="mt-3 text-xs text-[#686e7a]">
                      {rev.userName}
                      <span aria-hidden="true"> · </span>
                      {formatDate(rev.createdAt)}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Related Rule-Based Recommendations */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-[#e2e4e8] pt-10">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#111317]">
            Related Products
          </h2>
          <p className="mt-1 text-sm text-[#686e7a]">
            Suggested using category, brand, price bracket, and rating rules.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} showReasons />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
