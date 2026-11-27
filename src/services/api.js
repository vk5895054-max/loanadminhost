import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://loanserver.vexuslabs.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: attach bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: extract response payload and handle 401
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response ? error.response.status : null;
    const data = error.response ? error.response.data : null;

    if (status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/login';
    }

    const message = data?.message || error.message || 'An unexpected error occurred';
    const err = new Error(message);
    err.status = status;
    err.errors = data?.errors || [];
    err.data = data;
    return Promise.reject(err);
  },
);

export default api;
