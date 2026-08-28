import axios from 'axios';

const USER_SERVICE_BASE = import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:5001';
const PRODUCT_SERVICE_BASE = import.meta.env.VITE_PRODUCT_SERVICE_URL || 'http://localhost:5002';

// Create Axios instances
export const userClient = axios.create({
  baseURL: `${USER_SERVICE_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productClient = axios.create({
  baseURL: `${PRODUCT_SERVICE_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject Bearer token
const attachAuthToken = (config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

userClient.interceptors.request.use(attachAuthToken, (error) => Promise.reject(error));
productClient.interceptors.request.use(attachAuthToken, (error) => Promise.reject(error));

// Response interceptors to handle 401 unauth
const handleResponseError = (error) => {
  if (error.response?.status === 401) {
    // If token invalid, could clean up
  }
  return Promise.reject(error);
};

userClient.interceptors.response.use((res) => res, handleResponseError);
productClient.interceptors.response.use((res) => res, handleResponseError);
