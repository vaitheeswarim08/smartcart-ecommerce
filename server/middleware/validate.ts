const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function hasNoSqlOperator(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasNoSqlOperator);
  if (isPlainObject(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('$') || k.includes('.')) return true;
      if (hasNoSqlOperator(v)) return true;
    }
  }
  return false;
}

export function asCleanString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return email.length <= 160 && EMAIL_REGEX.test(email);
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/src/assets/') || url.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseOptionalNumber(raw: unknown): number | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return num;
}

export function sanitizeSpecs(raw: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (!isPlainObject(raw)) return result;
  for (const [key, val] of Object.entries(raw)) {
    const cleanKey = key.trim().replace(/[$.]/g, '').slice(0, 60);
    const cleanVal = String(val ?? '').trim().slice(0, 200);
    if (cleanKey && cleanVal) {
      result[cleanKey] = cleanVal;
    }
  }
  return result;
}
