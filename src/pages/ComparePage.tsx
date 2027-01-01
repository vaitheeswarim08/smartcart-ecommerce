import { Plus, RotateCcw, Scale, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';
import { ProductImage } from '../components/ProductImage';
import { RatingStars } from '../components/RatingStars';
import { useCompare } from '../context/CompareContext';
import { api } from '../services/api';
import type { ComparisonResponse, Product } from '../types';
import {
  formatPrice,
  getApiErrorMessage,
  getAvailabilityClass,
  getAvailabilityLabel,
} from '../utils/format';

export function ComparePage() {
  const { ids, addToCompare, replaceCompare, removeFromCompare, clearCompare, maxItems } = useCompare();
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [comparison, setComparison] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        const { data } = await api.get<{ products: Product[] }>('/products', {
          params: { sort: 'rating_desc', limit: 60 },
        });
        setCatalog(data.products);
      } catch {
        // Ignore dropdown load error
      }
    })();
  }, []);

  const runCompare = useCallback(async () => {
    if (ids.length < 2) {
      setComparison(null);
      setError('');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<ComparisonResponse>('/compare', {
        params: { ids: ids.join(',') },
      });
      setComparison(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load product comparison.'));
    } finally {
      setLoading(false);
    }
  }, [ids]);

  useEffect(() => {
    void runCompare();
  }, [runCompare]);

  const availableToAdd = catalog.filter((p) => !ids.includes(p.id));

  const handleAddSelect = () => {
    const product = catalog.find((p) => p.id === selectedToAdd);
    if (!product) return;
    addToCompare(product);
    setSelectedToAdd('');
  };

  const quickStartPair = (categorySlug: string) => {
    const matches = catalog.filter((p) => p.category === categorySlug).slice(0, 2);
    if (matches.length >= 2) {
      replaceCompare(matches);
    }
  };

  const visibleSpecRows = comparison
    ? differencesOnly
      ? comparison.specificationRows.filter((row) => row.hasDifference)
      : comparison.specificationRows
    : [];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      {/* Header & Dynamic Add Controls */}
      <div className="flex flex-col gap-5 border-b border-[#e2e4e8] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111317]">
            Product Comparison
          </h1>
          <p className="mt-1 text-sm text-[#686e7a]">
            Select 2 to {maxItems} products to inspect specifications side by side and highlight differences.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ids.length < maxItems && (
            <div className="flex items-center gap-2">
              <select
                value={selectedToAdd}
                onChange={(e) => setSelectedToAdd(e.target.value)}
                aria-label="Choose a product to add to comparison"
                className="h-10 max-w-[260px] rounded-lg border border-[#d4d7de] bg-white px-3 text-xs font-medium text-[#111317]"
              >
                <option value="">Add another product ({ids.length}/{maxItems})...</option>
                {availableToAdd.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatPrice(p.price)})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedToAdd}
                onClick={handleAddSelect}
                className="inline-flex h-10 items-center gap-1 rounded-lg bg-[#1d4ed8] px-3.5 text-xs font-medium text-white hover:bg-[#1e40af] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          )}

          {ids.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#d4d7de] bg-white px-3.5 text-xs font-medium text-[#4a4f5a] hover:text-[#111317]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Fewer than 2 selected state */}
      {ids.length < 2 && (
        <div className="mt-8 space-y-6">
          <EmptyState
            title={
              ids.length === 1
                ? 'Add one more product to compare'
                : 'Select at least two products to compare'
            }
            description="Use the selector above, click Compare on any product card in the catalog, or load a quick comparison below."
            action={
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => quickStartPair('smartphones')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-4 py-2 text-xs font-medium text-white hover:bg-[#1d4ed8]"
                >
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Compare Smartphones</span>
                </button>
                <button
                  type="button"
                  onClick={() => quickStartPair('laptops')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d7de] bg-white px-4 py-2 text-xs font-medium text-[#111317] hover:bg-[#f6f6f4]"
                >
                  <span>Compare Laptops</span>
                </button>
                <Link
                  to="/catalog"
                  className="rounded-lg border border-[#d4d7de] bg-white px-4 py-2 text-xs font-medium text-[#111317] hover:bg-[#f6f6f4]"
                >
                  Browse Catalog
                </Link>
              </div>
            }
          />
        </div>
      )}

      {loading && <LoadingState label="Preparing comparison matrix..." />}
      {!loading && error && <ErrorState message={error} onRetry={() => void runCompare()} />}

      {!loading && !error && comparison && (
        <div className="mt-8 space-y-8">
          {/* Transparent Comparison Result Summary */}
          <section className="rounded-2xl border border-[#e2e4e8] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#111317]">
              Comparison Result Summary
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#e2e4e8] bg-[#fafaf8] p-4">
                <p className="text-xs font-medium text-[#686e7a]">Lowest Listed Price</p>
                <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#047857]">
                  {formatPrice(comparison.summary.lowestPrice)}
                </p>
                <p className="mt-1 text-xs text-[#4a4f5a]">
                  {comparison.products
                    .filter((p) => comparison.summary.lowestPriceProductIds.includes(p.id))
                    .map((p) => p.name)
                    .join(', ')}
                </p>
              </div>

              <div className="rounded-xl border border-[#e2e4e8] bg-[#fafaf8] p-4">
                <p className="text-xs font-medium text-[#686e7a]">Highest Rated</p>
                <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#1d4ed8]">
                  {comparison.summary.highestRating > 0
                    ? `${comparison.summary.highestRating.toFixed(1)} / 5`
                    : 'Not rated yet'}
                </p>
                <p className="mt-1 text-xs text-[#4a4f5a]">
                  {comparison.summary.highestRatedProductIds.length > 0
                    ? comparison.products
                        .filter((p) => comparison.summary.highestRatedProductIds.includes(p.id))
                        .map((p) => p.name)
                        .join(', ')
                    : 'Awaiting customer reviews'}
                </p>
              </div>

              <div className="rounded-xl border border-[#e2e4e8] bg-[#fafaf8] p-4">
                <p className="text-xs font-medium text-[#686e7a]">Specs Compared</p>
                <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#111317]">
                  {comparison.specificationRows.length} rows
                </p>
                <p className="mt-1 text-xs text-[#4a4f5a]">
                  {comparison.summary.incompleteSpecsCount > 0
                    ? `${comparison.summary.incompleteSpecsCount} rows have partial data`
                    : 'All compared attributes present'}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#686e7a]">
              <strong className="font-medium text-[#4a4f5a]">Criteria note:</strong>{' '}
              {comparison.summary.explanation}
            </p>
          </section>

          {/* Toggle Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#111317]">
              <input
                type="checkbox"
                checked={differencesOnly}
                onChange={(e) => setDifferencesOnly(e.target.checked)}
                className="h-4 w-4 rounded border-[#d4d7de] accent-[#1d4ed8]"
              />
              <span>Show only rows with differences</span>
            </label>
            <p className="text-xs text-[#686e7a]">
              Rows tinted in soft blue indicate differing values across selected products.
            </p>
          </div>

          {/* Side-by-Side Comparison Matrix */}
          <div className="overflow-x-auto rounded-2xl border border-[#e2e4e8] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e2e4e8]">
                  <th className="w-48 bg-[#fafaf8] p-4 align-bottom text-xs font-semibold text-[#4a4f5a]">
                    Attribute
                  </th>
                  {comparison.products.map((product) => {
                    const isLowest = comparison.summary.lowestPriceProductIds.includes(product.id);
                    const isTopRated = comparison.summary.highestRatedProductIds.includes(product.id);
                    return (
                      <th key={product.id} className="w-60 border-l border-[#efefe9] p-4 align-top">
                        <div className="flex items-start justify-between gap-2">
                          <Link to={`/products/${product.id}`} className="block flex-1">
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              aspectClass="aspect-[4/3]"
                              className="rounded-lg"
                            />
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCompare(product.id)}
                            aria-label={`Remove ${product.name} from comparison`}
                            className="shrink-0 rounded-lg border border-[#e2e4e8] p-1 text-[#686e7a] hover:bg-[#f6f6f4] hover:text-[#111317]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="mt-3 text-xs font-normal text-[#686e7a]">{product.brand}</p>
                        <Link
                          to={`/products/${product.id}`}
                          className="mt-0.5 block font-display text-sm font-semibold leading-snug text-[#111317] hover:text-[#1d4ed8]"
                        >
                          {product.name}
                        </Link>
                        {(isLowest || isTopRated) && (
                          <p className="mt-1.5 text-xs font-medium text-[#047857]">
                            {[isLowest ? 'Lowest Price' : null, isTopRated ? 'Highest Rated' : null]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#efefe9]">
                <tr>
                  <th className="bg-[#fafaf8] px-4 py-3 text-xs font-medium text-[#4a4f5a]">
                    Listed Price
                  </th>
                  {comparison.products.map((product) => {
                    const isLowest = comparison.summary.lowestPriceProductIds.includes(product.id);
                    return (
                      <td
                        key={product.id}
                        className={`border-l border-[#efefe9] px-4 py-3 font-mono text-sm tabular-nums ${
                          isLowest ? 'bg-[#ecfdf5]/60 font-semibold text-[#047857]' : 'text-[#111317]'
                        }`}
                      >
                        {formatPrice(product.price)}
                        {isLowest && <span className="ml-2 font-sans text-xs">(Lowest)</span>}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <th className="bg-[#fafaf8] px-4 py-3 text-xs font-medium text-[#4a4f5a]">
                    Customer Rating
                  </th>
                  {comparison.products.map((product) => {
                    const isTop = comparison.summary.highestRatedProductIds.includes(product.id);
                    return (
                      <td
                        key={product.id}
                        className={`border-l border-[#efefe9] px-4 py-3 ${
                          isTop ? 'bg-[#eff6ff]/70' : ''
                        }`}
                      >
                        <RatingStars
                          rating={product.rating}
                          reviewCount={product.reviewCount}
                          size="sm"
                          showCount
                        />
                        {isTop && (
                          <span className="mt-0.5 block text-xs font-medium text-[#1d4ed8]">
                            Highest rated in selection
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <th className="bg-[#fafaf8] px-4 py-3 text-xs font-medium text-[#4a4f5a]">
                    Category
                  </th>
                  {comparison.products.map((product) => (
                    <td key={product.id} className="border-l border-[#efefe9] px-4 py-3 text-xs text-[#4a4f5a]">
                      {product.categoryName}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="bg-[#fafaf8] px-4 py-3 text-xs font-medium text-[#4a4f5a]">
                    Availability
                  </th>
                  {comparison.products.map((product) => (
                    <td
                      key={product.id}
                      className={`border-l border-[#efefe9] px-4 py-3 text-xs font-medium ${getAvailabilityClass(
                        product.availability
                      )}`}
                    >
                      {getAvailabilityLabel(product.availability)}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="bg-[#fafaf8] px-4 py-3 text-xs font-medium text-[#4a4f5a]">
                    Warranty
                  </th>
                  {comparison.products.map((product) => (
                    <td key={product.id} className="border-l border-[#efefe9] px-4 py-3 text-xs text-[#4a4f5a]">
                      {product.warranty}
                    </td>
                  ))}
                </tr>

                {visibleSpecRows.map((row) => (
                  <tr
                    key={row.label}
                    className={row.hasDifference ? 'bg-[#eff6ff]/35' : ''}
                  >
                    <th className="bg-[#fafaf8] px-4 py-3 text-xs font-medium text-[#4a4f5a]">
                      {row.label}
                      {row.hasDifference && (
                        <span className="ml-1.5 text-[11px] font-medium text-[#1d4ed8]">
                          · Differs
                        </span>
                      )}
                    </th>
                    {row.values.map((val, idx) => (
                      <td
                        key={`${row.label}-${comparison.products[idx].id}`}
                        className="border-l border-[#efefe9] px-4 py-3 font-mono text-xs tabular-nums text-[#111317]"
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}

                <tr>
                  <th className="bg-[#fafaf8] px-4 py-3 text-xs font-medium text-[#4a4f5a] align-top">
                    Key Features
                  </th>
                  {comparison.products.map((product) => (
                    <td
                      key={product.id}
                      className="border-l border-[#efefe9] px-4 py-3 align-top text-xs text-[#4a4f5a]"
                    >
                      <ul className="space-y-1.5 list-disc pl-4">
                        {product.features.slice(0, 5).map((feat) => (
                          <li key={feat}>{feat}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
