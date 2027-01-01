import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';
import { ProductCard } from '../components/ProductCard';
import { api } from '../services/api';
import type { Category, Product } from '../types';
import { getApiErrorMessage } from '../utils/format';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const availability = searchParams.get('availability') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    void (async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get<{ categories: Category[] }>('/categories'),
          api.get<{ brands: string[] }>('/products/brands'),
        ]);
        setCategories(catRes.data.categories);
        setBrands(brandRes.data.brands);
      } catch {
        // Non-blocking metadata load
      }
    })();
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<{ products: Product[]; total: number }>('/products', {
        params: {
          search: search || undefined,
          category: category || undefined,
          brand: brand || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          minRating: minRating || undefined,
          availability: availability || undefined,
          sort: sort || undefined,
        },
      });
      setProducts(data.products);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to fetch products.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, brand, minPrice, maxPrice, minRating, availability, sort]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = Boolean(
    search || category || brand || minPrice || maxPrice || minRating || availability || (sort && sort !== 'newest')
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      {/* Page header & search toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#e2e4e8] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111317]">
            Product Catalog
          </h1>
          <p className="mt-1 text-sm text-[#686e7a]">
            Search, filter, and sort sample listings powered directly by the backend API.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('search', searchInput.trim());
          }}
          className="flex w-full gap-2 md:max-w-md"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686e7a]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name or brand..."
              aria-label="Search catalog"
              className="h-10 w-full rounded-lg border border-[#d4d7de] bg-white pl-9 pr-3 text-sm text-[#111317] placeholder:text-[#686e7a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-lg bg-[#111317] px-4 text-xs font-medium text-white hover:bg-[#1d4ed8] whitespace-nowrap shrink-0"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#d4d7de] bg-white px-3 text-xs font-medium text-[#111317] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
          </button>
        </form>
      </div>

      {/* Category quick bar */}
      <div className="flex flex-wrap items-center gap-1.5 py-4 border-b border-[#e2e4e8]">
        <button
          type="button"
          onClick={() => updateParam('category', '')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
            !category ? 'bg-[#111317] text-white' : 'bg-[#ecece7] text-[#4a4f5a] hover:text-[#111317]'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => updateParam('category', cat.slug)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              category === cat.slug
                ? 'bg-[#111317] text-white'
                : 'bg-[#ecece7] text-[#4a4f5a] hover:text-[#111317]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          aria-label="Product filters"
          className={`${filtersOpen ? 'block' : 'hidden'} lg:col-span-3 lg:block`}
        >
          <div className="rounded-xl border border-[#e2e4e8] bg-white p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#111317]">Filters</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1d4ed8] hover:text-[#1e40af]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div>
              <label htmlFor="filter-brand" className="block text-xs font-medium text-[#4a4f5a]">
                Brand
              </label>
              <select
                id="filter-brand"
                value={brand}
                onChange={(e) => updateParam('brand', e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#d4d7de] bg-white px-2.5 text-sm text-[#111317]"
              >
                <option value="">All brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#4a4f5a]">Price Range (USD)</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => updateParam('minPrice', e.target.value)}
                  placeholder="Min"
                  aria-label="Minimum price"
                  className="h-9 w-full rounded-lg border border-[#d4d7de] bg-white px-2.5 font-mono text-sm tabular-nums text-[#111317]"
                />
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => updateParam('maxPrice', e.target.value)}
                  placeholder="Max"
                  aria-label="Maximum price"
                  className="h-9 w-full rounded-lg border border-[#d4d7de] bg-white px-2.5 font-mono text-sm tabular-nums text-[#111317]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="filter-rating" className="block text-xs font-medium text-[#4a4f5a]">
                Minimum Rating
              </label>
              <select
                id="filter-rating"
                value={minRating}
                onChange={(e) => updateParam('minRating', e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#d4d7de] bg-white px-2.5 text-sm text-[#111317]"
              >
                <option value="">Any rating</option>
                <option value="4.5">4.5 stars &amp; up</option>
                <option value="4">4.0 stars &amp; up</option>
                <option value="3">3.0 stars &amp; up</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-availability" className="block text-xs font-medium text-[#4a4f5a]">
                Availability
              </label>
              <select
                id="filter-availability"
                value={availability}
                onChange={(e) => updateParam('availability', e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#d4d7de] bg-white px-2.5 text-sm text-[#111317]"
              >
                <option value="">All statuses</option>
                <option value="in_stock">In Stock</option>
                <option value="limited">Limited Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Results area */}
        <div className="lg:col-span-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#4a4f5a] tabular-nums">
              {loading ? 'Updating results…' : `Showing ${products.length} ${products.length === 1 ? 'product' : 'products'}`}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-medium text-[#686e7a]">
                Sort by
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="h-9 rounded-lg border border-[#d4d7de] bg-white px-3 text-xs font-medium text-[#111317]"
              >
                <option value="newest">Newest Products</option>
                <option value="price_asc">Lowest Price</option>
                <option value="price_desc">Highest Price</option>
                <option value="rating_desc">Highest Rating</option>
              </select>
            </div>
          </div>

          {loading && <LoadingState label="Filtering catalog..." />}
          {!loading && error && <ErrorState message={error} onRetry={() => void fetchProducts()} />}
          {!loading && !error && products.length === 0 && (
            <EmptyState
              title="No matching products found"
              description="Try widening your price range, clearing the search term, or selecting a different category."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg bg-[#111317] px-4 py-2 text-xs font-medium text-white hover:bg-[#1d4ed8]"
                >
                  Clear all filters
                </button>
              }
            />
          )}

          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
