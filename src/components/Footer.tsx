import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

const CATEGORY_LINKS = [
  { label: 'Smartphones', slug: 'smartphones' },
  { label: 'Laptops', slug: 'laptops' },
  { label: 'Electronics', slug: 'electronics' },
  { label: 'Accessories', slug: 'accessories' },
  { label: 'Home Appliances', slug: 'home-appliances' },
  { label: 'Fashion', slug: 'fashion' },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e2e4e8] bg-white">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link to="/">
              <BrandLogo />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#686e7a]">
              Discover. Compare. Choose Smart. Structured specifications, side-by-side evaluation, and transparent product discovery.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#111317]">Categories</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#686e7a]">
              {CATEGORY_LINKS.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/catalog?category=${cat.slug}`}
                    className="hover:text-[#111317]"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#111317]">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#686e7a]">
              <li><Link to="/catalog" className="hover:text-[#111317]">Browse Catalog</Link></li>
              <li><Link to="/compare" className="hover:text-[#111317]">Compare Products</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#111317]">Saved Wishlist</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#111317]">User Dashboard</Link></li>
              <li><Link to="/auth" className="hover:text-[#111317]">Sign In / Register</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#111317]">Transparency & Contact</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#686e7a]">
              Starter listings use realistic sample pricing and specifications rather than live retailer feeds.
            </p>
            <p className="mt-3 text-sm text-[#4a4f5a]">
              hello@smartcart-discovery.example
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#efefe9] pt-6 text-xs text-[#686e7a] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SmartCart. Built for structured product comparison.</p>
          <p>Sample data clearly labeled · Rule-based recommendations</p>
        </div>
      </div>
    </footer>
  );
}
