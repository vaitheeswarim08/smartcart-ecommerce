import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { items: compareItems } = useCompare();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
      isActive ? 'text-[#111317] underline underline-offset-8 decoration-[#1d4ed8] decoration-2' : 'text-[#4a4f5a] hover:text-[#111317]'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2e4e8] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand mark */}
        <Link to="/" onClick={() => setMobileOpen(false)} className="whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] rounded">
          <BrandLogo />
        </Link>

        {/* Zone 2: 4-5 clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/catalog" className={linkClass}>
            Catalog
          </NavLink>
          <NavLink to="/compare" className={linkClass}>
            Compare{compareItems.length > 0 ? ` (${compareItems.length})` : ''}
          </NavLink>
          <NavLink to="/wishlist" className={linkClass}>
            Wishlist
          </NavLink>
          {isAuthenticated && (
            <NavLink to={isAdmin ? '/admin' : '/dashboard'} className={linkClass}>
              {isAdmin ? 'Admin' : 'Dashboard'}
            </NavLink>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-[#e2e4e8] bg-white px-4 py-2 text-xs font-medium text-[#111317] hover:bg-[#f6f6f4] whitespace-nowrap shrink-0"
            >
              Sign Out ({user?.name.split(' ')[0]})
            </button>
          ) : (
            <Link
              to="/auth"
              className="rounded-lg bg-[#111317] px-4 py-2 text-xs font-medium text-white hover:bg-[#1d4ed8] whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e2e4e8] text-[#111317] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e2e4e8] bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#111317] hover:bg-[#f6f6f4]"
            >
              Home
            </Link>
            <Link
              to="/catalog"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#111317] hover:bg-[#f6f6f4]"
            >
              Catalog
            </Link>
            <Link
              to="/compare"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#111317] hover:bg-[#f6f6f4]"
            >
              Compare{compareItems.length > 0 ? ` (${compareItems.length})` : ''}
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#111317] hover:bg-[#f6f6f4]"
            >
              Wishlist
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#111317] hover:bg-[#f6f6f4]"
                >
                  Dashboard
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#111317] hover:bg-[#f6f6f4]"
                  >
                    Admin Panel
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="mt-3 border-t border-[#efefe9] pt-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-lg border border-[#e2e4e8] px-4 py-2.5 text-sm font-medium text-[#111317]"
              >
                Sign Out ({user?.name})
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="block w-full rounded-lg bg-[#111317] px-4 py-2.5 text-center text-sm font-medium text-white"
              >
                Sign In or Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
