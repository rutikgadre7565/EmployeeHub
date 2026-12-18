import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

let inMemoryCsrfToken = null;
let onUnauthorizedCallback = null;

export function setCsrfToken(token) {
  inMemoryCsrfToken = token;
}

export function registerUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback;
}

function readCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = inMemoryCsrfToken || readCookie('employeehub_csrf');
    if (csrfToken) {
      config.headers['x-csrf-token'] = csrfToken;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const serverMessage = error.response?.data?.error?.message;
    const serverCode = error.response?.data?.error?.code;

    if (status === 401 && onUnauthorizedCallback) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/me')) {
        onUnauthorizedCallback();
      }
    }

    const formattedError = new Error(
      serverMessage ||
        (error.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : !error.response
            ? 'Unable to reach EmployeeHub server. Please check if the backend is running.'
            : 'An unexpected error occurred.')
    );
    formattedError.status = status;
    formattedError.code = serverCode;
    formattedError.details = error.response?.data?.error?.details;
    return Promise.reject(formattedError);
  }
);
