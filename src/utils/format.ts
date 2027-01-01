import type { AvailabilityStatus } from '../types';

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getAvailabilityLabel(status: AvailabilityStatus): string {
  if (status === 'in_stock') return 'In Stock';
  if (status === 'limited') return 'Limited Stock';
  return 'Out of Stock';
}

export function getAvailabilityClass(status: AvailabilityStatus): string {
  if (status === 'in_stock') return 'text-[#047857]';
  if (status === 'limited') return 'text-[#b45309]';
  return 'text-[#b91c1c]';
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function calculateSavingsPercent(price: number, originalPrice: number | null): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const resp = (err as { response?: { data?: { error?: string } } }).response;
    if (resp?.data?.error && typeof resp.data.error === 'string') {
      return resp.data.error;
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('/src/assets/') || url.startsWith('/assets/')) {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
    return `${base}${url}`;
  }
  return url;
}

