import { Link } from 'react-router-dom';
import { EmptyState, LoadingState } from '../components/FeedbackStates';
import { ProductCard } from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

export function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const { products, loading } = useWishlist();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <EmptyState
          title="Sign in to view your wishlist"
          description="Each account has its own private wishlist saved separately on the server."
          action={
            <Link
              to="/auth"
              className="rounded-lg bg-[#111317] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#1d4ed8]"
            >
              Sign In or Register
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-2 border-b border-[#e2e4e8] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111317]">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-[#686e7a] tabular-nums">
            {products.length} {products.length === 1 ? 'product' : 'products'} saved to your account.
          </p>
        </div>
        <Link
          to="/catalog"
          className="text-sm font-medium text-[#1d4ed8] hover:text-[#1e40af] whitespace-nowrap"
        >
          Discover more products →
        </Link>
      </div>

      <div className="mt-8">
        {loading && <LoadingState label="Loading saved items..." />}
        {!loading && products.length === 0 && (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any product card or detail page to keep track of favorites here."
            action={
              <Link
                to="/catalog"
                className="rounded-lg bg-[#111317] px-4 py-2 text-xs font-medium text-white hover:bg-[#1d4ed8]"
              >
                Explore Catalog
              </Link>
            }
          />
        )}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
