import { ArrowRight, Scale, Search } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroShowcase from '../assets/images/hero_smartcart_showcase_1798780598983.jpg';
import { ErrorState, LoadingState } from '../components/FeedbackStates';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { useCompare } from '../context/CompareContext';
import { api } from '../services/api';
import type { Category, Product } from '../types';
import { getApiErrorMessage } from '../utils/format';

type ShowcaseTab = 'trending' | 'topRated' | 'recentlyAdded';

interface HomePayload {
  categories: Category[];
  trending: Product[];
  topRated: Product[];
  recentlyAdded: Product[];
  recommended: Product[];
}

export function HomePage() {
  const navigate = useNavigate();
  const { replaceCompare } = useCompare();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('trending');
  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHome = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<HomePayload>('/products/home');
      setData(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load catalog data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHome();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/catalog?search=${encodeURIComponent(trimmed)}` : '/catalog');
  };

  const handleSampleCompare = () => {
    if (!data?.trending || data.trending.length < 2) {
      navigate('/compare');
      return;
    }
    replaceCompare([data.trending[0], data.trending[1]]);
    navigate('/compare');
  };

  const visibleProducts = data ? data[activeTab] : [];

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 py-10 lg:grid-cols-12 lg:py-14">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium tracking-wide text-[#4a4f5a]">
            Smart Product Discovery &amp; Comparison
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#111317]">
            Discover. Compare. Choose Smart.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4a4f5a]">
            Search across smartphones, laptops, electronics, accessories, home appliances, and fashion. Compare up to four items side by side with clear specification differences and verified reviewer ratings.
          </p>

          <form onSubmit={handleSearch} className="mt-7 flex w-full max-w-lg flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686e7a]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name or brand..."
                aria-label="Search products"
                className="h-11 w-full rounded-lg border border-[#d4d7de] bg-white pl-10 pr-4 text-sm text-[#111317] placeholder:text-[#686e7a] focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-lg bg-[#1d4ed8] px-6 text-sm font-medium text-white hover:bg-[#1e40af] whitespace-nowrap shrink-0"
            >
              Search Catalog
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#4a4f5a]">
            <Link to="/catalog" className="inline-flex items-center gap-1.5 font-medium text-[#111317] hover:text-[#1d4ed8]">
              <span>Explore all products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSampleCompare}
              className="inline-flex items-center gap-1.5 font-medium text-[#4a4f5a] hover:text-[#1d4ed8]"
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>Try side-by-side comparison</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#e2e4e8] bg-[#e9e9e5] lg:col-span-6">
          <img
            src={heroShowcase}
            alt="Curated collection of laptop, titanium smartphone, and wireless headphones on travertine stone"
            className="h-full min-h-[280px] w-full object-cover lg:min-h-[420px]"
          />
        </div>
      </section>

      {loading && <LoadingState label="Loading SmartCart catalog..." />}
      {!loading && error && <ErrorState message={error} onRetry={() => void loadHome()} />}

      {!loading && !error && data && (
        <>
          {/* Featured Categories */}
          <section className="border-t border-[#e2e4e8] py-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#111317]">
                  Browse by Category
                </h2>
                <p className="mt-1 text-sm text-[#686e7a]">
                  Six curated product departments structured for clean specification comparison.
                </p>
              </div>
              <Link
                to="/catalog"
                className="text-sm font-medium text-[#1d4ed8] hover:text-[#1e40af] whitespace-nowrap"
              >
                View full catalog →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {data.categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#e2e4e8] bg-white transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-md"
                >
                  <ProductImage
                    src={cat.image}
                    alt={cat.name}
                    categoryLabel={cat.name}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-3">
                    <h3 className="font-display text-sm font-semibold text-[#111317] group-hover:text-[#1d4ed8] truncate">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#686e7a] tabular-nums">
                      {cat.productCount ?? 0} {cat.productCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Interactive Tabbed Catalog Showcase (Trending / Top Rated / Recently Added) */}
          <section className="border-t border-[#e2e4e8] py-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#111317]">
                  Curated Catalog
                </h2>
                <p className="mt-1 text-sm text-[#686e7a]">
                  Sample listings clearly prepared for discovery and evaluation.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Product showcase views"
                className="inline-flex items-center gap-1 self-start rounded-lg bg-[#ecece7] p-1"
              >
                {(
                  [
                    { key: 'trending', label: 'Trending' },
                    { key: 'topRated', label: 'Top Rated' },
                    { key: 'recentlyAdded', label: 'Recently Added' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeTab === tab.key
                        ? 'bg-white text-[#111317] shadow-sm'
                        : 'text-[#4a4f5a] hover:text-[#111317]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          {/* Rule-Based Smart Recommendations */}
          <section className="border-t border-[#e2e4e8] py-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#111317]">
                  Recommended Picks
                </h2>
                <p className="mt-1 text-sm text-[#686e7a]">
                  Rule-based suggestions selected using category, brand affinity, price range, saved wishlist, and ratings.
                </p>
              </div>
              <Link
                to="/catalog?sort=rating_desc"
                className="text-sm font-medium text-[#1d4ed8] hover:text-[#1e40af] whitespace-nowrap"
              >
                Browse top rated →
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.recommended.map((product) => (
                <ProductCard key={product.id} product={product} showReasons />
              ))}
            </div>
          </section>

          {/* Side-by-Side Comparison Promotion */}
          <section className="mt-4 overflow-hidden rounded-2xl border border-[#e2e4e8] bg-white p-8 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-[#1d4ed8]">Core Platform Feature</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111317] sm:text-3xl">
                  Compare specs side by side before you decide
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4a4f5a]">
                  Select two to four products across any category to align technical specifications, highlight meaningful differences, spot the lowest listed price, and review average ratings—all without refreshing the page.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/compare"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#111317] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1d4ed8] whitespace-nowrap"
                  >
                    <Scale className="h-4 w-4" aria-hidden="true" />
                    <span>Open Comparison Workspace</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSampleCompare}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e4e8] bg-white px-5 py-2.5 text-sm font-medium text-[#111317] hover:bg-[#f6f6f4] whitespace-nowrap"
                  >
                    <span>Compare top 2 trending items</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-xl border border-[#e2e4e8]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#f6f6f4] text-[#4a4f5a]">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Criterion</th>
                        <th className="px-4 py-2.5 font-medium">Product A</th>
                        <th className="px-4 py-2.5 font-medium">Product B</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#efefe9] bg-white font-mono tabular-nums text-[#111317]">
                      <tr>
                        <td className="px-4 py-2.5 font-sans text-[#686e7a]">Listed Price</td>
                        <td className="px-4 py-2.5 font-medium text-[#047857]">$999</td>
                        <td className="px-4 py-2.5">$1,299</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-sans text-[#686e7a]">Avg. Rating</td>
                        <td className="px-4 py-2.5">4.8 / 5</td>
                        <td className="px-4 py-2.5 font-medium text-[#1d4ed8]">4.9 / 5</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-sans text-[#686e7a]">Differences</td>
                        <td className="px-4 py-2.5 font-sans" colSpan={2}>
                          Highlighted row-by-row automatically
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
