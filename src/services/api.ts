import axios, { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { handleStaticDemoGet, isStaticHostingEnvironment } from './demoData';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

function makeResponse(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown
): AxiosResponse {
  return {
    data,
    status,
    statusText: status >= 400 ? 'Error' : 'OK',
    headers: {},
    config,
  };
}

function makeBackendUnavailableError(config: InternalAxiosRequestConfig): AxiosError {
  const message =
    'This feature requires the live SmartCart Express & MongoDB backend, which is not deployed on GitHub Pages. Browse, search, filter, and comparison remain available in Static Demo Mode.';
  return new AxiosError(
    message,
    'ERR_BACKEND_UNAVAILABLE',
    config,
    undefined,
    makeResponse(config, 503, { error: message })
  );
}

const defaultAdapter = axios.getAdapter(axios.defaults.adapter);

const smartCartAdapter: AxiosAdapter = async (config) => {
  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';

  // On GitHub Pages static hosting, serve read-only browse/compare directly from bundled demo data
  if (isStaticHostingEnvironment()) {
    if (method === 'get') {
      const staticRes = handleStaticDemoGet(url, config.params as Record<string, unknown> | undefined);
      if (staticRes) {
        if (staticRes.status >= 400) {
          throw new AxiosError(
            'Demo request error',
            'ERR_BAD_REQUEST',
            config,
            undefined,
            makeResponse(config, staticRes.status, staticRes.data)
          );
        }
        return makeResponse(config, staticRes.status, staticRes.data);
      }
    }
    throw makeBackendUnavailableError(config);
  }

  try {
    const response = await defaultAdapter(config);
    // If a static host returns HTML (e.g., SPA index.html/404.html) instead of JSON for a GET API call
    const contentType = String(response.headers?.['content-type'] || '');
    if (
      method === 'get' &&
      contentType.includes('text/html') &&
      typeof response.data === 'string'
    ) {
      const staticRes = handleStaticDemoGet(url, config.params as Record<string, unknown> | undefined);
      if (staticRes) {
        return makeResponse(config, staticRes.status, staticRes.data);
      }
    }
    return response;
  } catch (err) {
    // Graceful fallback only when no live backend responds (network error or 404 on static preview)
    if (method === 'get' && axios.isAxiosError(err)) {
      const status = err.response?.status;
      if (!status || status === 404 || status === 405 || status >= 502) {
        const staticRes = handleStaticDemoGet(url, config.params as Record<string, unknown> | undefined);
        if (staticRes && staticRes.status < 400) {
          return makeResponse(config, staticRes.status, staticRes.data);
        }
      }
    }
    throw err;
  }
};

export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  adapter: smartCartAdapter,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return config;
});
