import axios from 'axios';

// ── In-memory response cache ──────────────────────────────────────────────────
// Caches GET responses for public/semi-public endpoints for 30 seconds.
// This makes repeated visits (back button, re-renders) instant.
const cache = new Map();
const CACHE_TTL = 30_000; // 30 seconds

const CACHEABLE = [
  '/events?',
  '/events/page',
  '/stadiums',
  '/hero-banners',
  '/promotional-offers',
  '/homepage',
  '/settings',
];

const isCacheable = (url = '') =>
  CACHEABLE.some(prefix => url.includes(prefix));

const cacheKey = (config) =>
  `${config.url}?${new URLSearchParams(config.params || {}).toString()}`;

// ── Axios instance ────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: '/api',
  withCredentials: false,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ── Request interceptor ───────────────────────────────────────────────────────
api.interceptors.request.use(config => {
  // Attach auth token
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;

  config._startTime = Date.now();

  // Serve from cache for GET requests on cacheable endpoints
  if (config.method === 'get' && isCacheable(config.url)) {
    const key = cacheKey(config);
    const cached = cache.get(key);
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
      // Return cached response by cancelling the real request
      config._cached = cached.data;
      config.adapter = () => Promise.resolve({
        data: cached.data,
        status: 200,
        statusText: 'OK (cached)',
        headers: {},
        config,
      });
    }
  }

  return config;
}, error => Promise.reject(error));

// ── Response interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(response => {
  // Store in cache
  if (
    response.config.method === 'get' &&
    isCacheable(response.config.url) &&
    !response.config._cached
  ) {
    const key = cacheKey(response.config);
    cache.set(key, { data: response.data, ts: Date.now() });
  }

  if (import.meta.env.DEV && response.config._startTime) {
    const ms = Date.now() - response.config._startTime;
    console.debug(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} — ${ms}ms${response.config._cached ? ' (cache)' : ''}`);
  }

  return response;
}, error => {
  if (error.response?.status === 401) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }
  return Promise.reject(error);
});

// ── Cache invalidation helper (call after mutations) ─────────────────────────
export const invalidateCache = (urlPrefix) => {
  for (const key of cache.keys()) {
    if (key.includes(urlPrefix)) cache.delete(key);
  }
};

export const clearCache = () => cache.clear();

export const handleApiError = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.errors) {
    return Object.values(error.response.data.errors).flat().join(', ');
  }
  if (error.code === 'ECONNABORTED') return 'Request timed out. Please try again.';
  return error.message || 'Something went wrong.';
};

export default api;
