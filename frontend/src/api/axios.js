import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor to attach token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config._startTime = Date.now();
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor to handle 401 errors
api.interceptors.response.use(
  response => {
    if (import.meta.env.DEV && response.config._startTime) {
      const ms = Date.now() - response.config._startTime;
      console.debug(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} — ${ms}ms`);
    }
    return response;
  },
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
