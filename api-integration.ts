// API Configuration for Frontend Integration
// Place this file in your frontend src/utils/ directory

import axios from 'axios';

// API Base URL - Update for production
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.vercel.app/api/v1'
  : 'http://localhost:5000/api/v1';

// Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Authentication API
export const authAPI = {
  register: (userData: {
    name: string;
    email: string;
    password: string;
    role?: 'supplier' | 'merchant';
  }) => api.post('/auth/register', userData),

  login: (credentials: {
    email: string;
    password: string;
  }) => api.post('/auth/login', credentials),

  getProfile: () => api.get('/auth/me'),

  updateProfile: (data: {
    name?: string;
    email?: string;
    phone?: string;
  }) => api.put('/auth/updatedetails', data),

  updatePassword: (data: {
    currentPassword: string;
    newPassword: string;
  }) => api.put('/auth/updatepassword', data),

  logout: () => api.get('/auth/logout'),
};

// Products API
export const productsAPI = {
  getAll: (params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    supplierId?: string;
  }) => api.get('/products', { params }),

  getById: (id: string) => api.get(`/products/${id}`),

  create: (productData: {
    name: string;
    description: string;
    category: string;
    subcategory?: string;
    price: number;
    currency?: string;
    images?: string[];
    minimumOrderQuantity?: {
      quantity: number;
      unit: string;
    };
    inStock?: boolean;
    stockQuantity?: number;
    tags?: string[];
  }) => api.post('/products', productData),

  update: (id: string, data: any) => api.put(`/products/${id}`, data),

  delete: (id: string) => api.delete(`/products/${id}`),

  getBySupplier: (supplierId: string, params?: {
    page?: number;
    limit?: number;
  }) => api.get(`/products/supplier/${supplierId}`, { params }),
};

// Shipping API
export const shippingAPI = {
  getAll: (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) => api.get('/shipping', { params }),

  getById: (id: string) => api.get(`/shipping/${id}`),

  create: (shippingData: {
    pickupAddress: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
      contactName: string;
      contactPhone: string;
    };
    deliveryAddress: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
      contactName: string;
      contactPhone: string;
    };
    packageDetails: {
      weight: number;
      dimensions: {
        length: number;
        width: number;
        height: number;
      };
      description: string;
      value: number;
    };
    shippingType: 'standard' | 'express' | 'overnight';
    notes?: string;
  }) => api.post('/shipping', shippingData),

  update: (id: string, data: any) => api.put(`/shipping/${id}`, data),

  cancel: (id: string) => api.delete(`/shipping/${id}`),

  track: (id: string, trackingNumber?: string) => 
    api.get(`/shipping/${id}/track`, { 
      params: trackingNumber ? { trackingNumber } : undefined 
    }),
};

// Utility functions
export const storage = {
  setToken: (token: string) => {
    localStorage.setItem('authToken', token);
  },

  getToken: () => {
    return localStorage.getItem('authToken');
  },

  removeToken: () => {
    localStorage.removeItem('authToken');
  },

  setUser: (user: any) => {
    localStorage.setItem('user', JSON.stringify(user));
  },

  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  removeUser: () => {
    localStorage.removeItem('user');
  },

  clear: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },
};

// Error handling utility
export const handleAPIError = (error: any) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data?.error || 'An error occurred';
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error - please check your connection';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred';
  }
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;