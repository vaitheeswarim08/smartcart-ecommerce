import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6">
        <div className="mx-auto max-w-md rounded-2xl border border-[#e2e4e8] bg-white p-8">
          <h1 className="font-display text-xl font-bold text-[#111317]">Admin Access Required</h1>
          <p className="mt-2 text-sm text-[#686e7a]">
            Your current account has standard user permissions. Sign in with an administrator account to manage the catalog.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
