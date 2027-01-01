import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { AppMeta } from '../types';

interface AppMetaContextValue {
  meta: AppMeta | null;
  refreshMeta: () => Promise<void>;
}

const AppMetaContext = createContext<AppMetaContextValue | null>(null);

export function AppMetaProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<AppMeta | null>(null);

  const refreshMeta = useCallback(async () => {
    try {
      const { data } = await api.get<AppMeta>('/meta');
      setMeta(data);
    } catch {
      setMeta({
        mode: 'demo',
        detail: 'Unable to reach server storage metadata; showing Demo Mode.',
        adminClaimed: false,
        sampleNotice: 'Starter product data is sample data for discovery and comparison.',
      });
    }
  }, []);

  useEffect(() => {
    void refreshMeta();
  }, [refreshMeta]);

  return (
    <AppMetaContext.Provider value={{ meta, refreshMeta }}>
      {children}
    </AppMetaContext.Provider>
  );
}

export function useAppMeta() {
  const ctx = useContext(AppMetaContext);
  if (!ctx) throw new Error('useAppMeta must be used within AppMetaProvider');
  return ctx;
}
