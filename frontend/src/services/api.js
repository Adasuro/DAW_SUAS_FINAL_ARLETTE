import axios from 'axios';
import { clearSession, getToken } from './storage';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 12000,
});

api.interceptors.request.use(
  (config) => {
    const token = getToken();
    const isAuthRoute = config.url === '/login' || config.url === '/register';
    if (token && !isAuthRoute) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthRoute = url === '/login' || url === '/register';

    if (status === 401 && !isAuthRoute) {
      clearSession();
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error, fallback = 'Ocurrió un error al comunicarse con el servidor.') {
  if (!error.response) {
    return 'No se pudo conectar con el servidor backend (verifique que Spring Boot esté activo en el puerto 8080).';
  }
  const data = error.response.data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  return fallback;
}

export { API_BASE_URL };
export default api;
