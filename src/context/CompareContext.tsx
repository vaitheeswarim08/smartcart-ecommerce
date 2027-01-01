import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Product } from '../types';
import { useToast } from './ToastContext';

const STORAGE_KEY = 'smartcart_compare_ids';
const MAX_COMPARE = 4;

interface CompareItemSummary {
  id: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  categoryName: string;
}

interface CompareContextValue {
  items: CompareItemSummary[];
  ids: string[];
  isSelected: (productId: string) => boolean;
  toggleCompare: (product: Product | CompareItemSummary) => void;
  addToCompare: (product: Product | CompareItemSummary) => boolean;
  replaceCompare: (products: (Product | CompareItemSummary)[]) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  maxItems: number;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<CompareItemSummary[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const isSelected = useCallback(
    (productId: string) => items.some((i) => i.id === productId),
    [items]
  );

  const addToCompare = useCallback(
    (product: Product | CompareItemSummary) => {
      if (items.some((i) => i.id === product.id)) {
        return true;
      }
      if (items.length >= MAX_COMPARE) {
        showToast(`You can compare up to ${MAX_COMPARE} products at a time.`, 'info');
        return false;
      }
      setItems((prev) => [
        ...prev,
        {
          id: product.id,
          name: product.name,
          brand: product.brand,
          image: product.image,
          price: product.price,
          categoryName: product.categoryName,
        },
      ]);
      showToast(`Added ${product.name} to comparison.`);
      return true;
    },
    [items, showToast]
  );

  const removeFromCompare = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== productId));
  }, []);

  const toggleCompare = useCallback(
    (product: Product | CompareItemSummary) => {
      if (items.some((i) => i.id === product.id)) {
        removeFromCompare(product.id);
        showToast(`Removed ${product.name} from comparison.`, 'info');
      } else {
        addToCompare(product);
      }
    },
    [items, addToCompare, removeFromCompare, showToast]
  );

  const replaceCompare = useCallback(
    (products: (Product | CompareItemSummary)[]) => {
      const unique: CompareItemSummary[] = [];
      for (const product of products) {
        if (unique.length >= MAX_COMPARE) break;
        if (!unique.some((u) => u.id === product.id)) {
          unique.push({
            id: product.id,
            name: product.name,
            brand: product.brand,
            image: product.image,
            price: product.price,
            categoryName: product.categoryName,
          });
        }
      }
      setItems(unique);
    },
    []
  );

  const clearCompare = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <CompareContext.Provider
      value={{
        items,
        ids: items.map((i) => i.id),
        isSelected,
        toggleCompare,
        addToCompare,
        replaceCompare,
        removeFromCompare,
        clearCompare,
        maxItems: MAX_COMPARE,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}
