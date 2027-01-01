import { Scale, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, LoadingState } from '../components/FeedbackStates';
import { ProductCard } from '../components/ProductCard';
import { RatingStars } from '../components/RatingStars';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { api } from '../services/api';
import type { Product, Review } from '../types';
import { formatDate, getApiErrorMessage } from '../utils/format';

export function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const { products: wishlistProducts } = useWishlist();
  const { items: compareItems } = useCompare();
  const { showToast } = useToast();

  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [rvRes, revRes] = await Promise.all([
        api.get<{ products: Product[] }>('/recently-viewed'),
        api.get<{ reviews: Review[] }>('/reviews/me'),
      ]);
      setRecentlyViewed(rvRes.data.products);
      setMyReviews(revRes.data.reviews);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load dashboard activity.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await api.delete(`/reviews/${encodeURIComponent(reviewId)}`);
      setMyReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast('Review deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 space-y-12">
      {/* Profile header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e2e4e8] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-medium text-[#686e7a]">
            Personal Dashboard
            <span aria-hidden="true"> · </span>
            {user?.role === 'admin' ? 'Administrator' : 'Member'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111317] sm:text-3xl">
            {user?.name}
          </h1>
          <p className="mt-1 text-sm text-[#4a4f5a]">
            {user?.email}
            {user?.createdAt && (
              <>
                <span aria-hidden="true"> · </span>
                <span>Joined {formatDate(user.createdAt)}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1e40af]"
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Compare ({compareItems.length}/4)</span>
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="rounded-lg border border-[#111317] bg-white px-4 py-2 text-xs font-medium text-[#111317] hover:bg-[#f6f6f4]"
            >
              Open Admin Panel
            </Link>
          )}
        </div>
      </section>

      {/* Summary numbers */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e2e4e8] bg-white p-5">
          <p className="text-xs font-medium text-[#686e7a]">Saved Wishlist Items</p>
          <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#111317]">
            {wishlistProducts.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#e2e4e8] bg-white p-5">
          <p className="text-xs font-medium text-[#686e7a]">Recently Viewed</p>
          <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#111317]">
            {recentlyViewed.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#e2e4e8] bg-white p-5">
          <p className="text-xs font-medium text-[#686e7a]">Reviews Submitted</p>
          <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#111317]">
            {myReviews.length}
          </p>
        </div>
      </section>

      {loading ? (
        <LoadingState label="Loading your activity..." />
      ) : (
        <>
          {/* Recently Viewed */}
          <section>
            <div className="flex items-end justify-between gap-2 border-b border-[#e2e4e8] pb-3">
              <h2 className="font-display text-xl font-bold text-[#111317]">Recently Viewed</h2>
              <Link to="/catalog" className="text-xs font-medium text-[#1d4ed8] hover:text-[#1e40af]">
                Browse catalog →
              </Link>
            </div>
            <div className="mt-5">
              {recentlyViewed.length === 0 ? (
                <EmptyState
                  title="No recently viewed products yet"
                  description="Open any product details page to automatically track it in your personal history."
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {recentlyViewed.slice(0, 4).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Saved Wishlist Preview */}
          <section>
            <div className="flex items-end justify-between gap-2 border-b border-[#e2e4e8] pb-3">
              <h2 className="font-display text-xl font-bold text-[#111317]">Wishlist</h2>
              <Link to="/wishlist" className="text-xs font-medium text-[#1d4ed8] hover:text-[#1e40af]">
                View all →
              </Link>
            </div>
            <div className="mt-5">
              {wishlistProducts.length === 0 ? (
                <EmptyState
                  title="Nothing saved yet"
                  description="Save products while browsing to revisit or compare them later."
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlistProducts.slice(0, 3).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Review History */}
          <section>
            <h2 className="border-b border-[#e2e4e8] pb-3 font-display text-xl font-bold text-[#111317]">
              Review History
            </h2>
            <div className="mt-5 space-y-3">
              {myReviews.length === 0 ? (
                <EmptyState
                  title="You haven’t written any reviews yet"
                  description="Share ratings and feedback on products you’ve used to help others compare accurately."
                />
              ) : (
                myReviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#e2e4e8] bg-white p-5 sm:flex-row sm:items-start"
                  >
                    <div>
                      <Link
                        to={`/products/${rev.productId}`}
                        className="font-display text-sm font-semibold text-[#111317] hover:text-[#1d4ed8]"
                      >
                        {rev.productName || 'View Product'}
                      </Link>
                      <div className="mt-1 flex items-center gap-2">
                        <RatingStars rating={rev.rating} size="sm" />
                        <span className="text-xs text-[#686e7a]">{formatDate(rev.createdAt)}</span>
                      </div>
                      {rev.title && (
                        <p className="mt-2 text-sm font-medium text-[#111317]">{rev.title}</p>
                      )}
                      <p className="mt-1 text-sm text-[#4a4f5a]">{rev.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteReview(rev.id)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#e2e4e8] px-3 py-1.5 text-xs font-medium text-[#b91c1c] hover:bg-[#fef2f2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
