import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { Product } from '../types';
import { getApiErrorMessage } from '../utils/format';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface WishlistContextValue {
  products: Product[];
  productIds: string[];
  loading: boolean;
  isSaved: (productId: string) => boolean;
  toggleWishlist: (productId: string, productName?: string) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [productIds, setProductIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProducts([]);
      setProductIds([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get<{ productIds: string[]; products: Product[] }>('/wishlist');
      setProductIds(data.productIds);
      setProducts(data.products);
    } catch {
      // Quietly handle initial load failure
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshWishlist();
  }, [refreshWishlist]);

  const isSaved = useCallback(
    (productId: string) => productIds.includes(productId),
    [productIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string, productName?: string) => {
      if (!isAuthenticated) {
        showToast('Sign in to save products to your wishlist.', 'info');
        return false;
      }
      const already = productIds.includes(productId);
      try {
        if (already) {
          await api.delete(`/wishlist/${encodeURIComponent(productId)}`);
          setProductIds((prev) => prev.filter((id) => id !== productId));
          setProducts((prev) => prev.filter((p) => p.id !== productId));
          showToast(`Removed ${productName || 'item'} from wishlist.`, 'info');
        } else {
          await api.post(`/wishlist/${encodeURIComponent(productId)}`);
          await refreshWishlist();
          showToast(`Saved ${productName || 'item'} to wishlist.`);
        }
        return true;
      } catch (err) {
        showToast(getApiErrorMessage(err), 'error');
        return false;
      }
    },
    [isAuthenticated, productIds, refreshWishlist, showToast]
  );

  return (
    <WishlistContext.Provider
      value={{
        products,
        productIds,
        loading,
        isSaved,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
