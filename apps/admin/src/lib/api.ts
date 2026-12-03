import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('admin_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function getFallbackForEndpoint(rawUrl: string): any {
  const cleanUrl = (rawUrl || '').split('?')[0].replace(/^\//, '');

  if (cleanUrl === 'analytics') {
    return {
      totalUsers: 0,
      totalOrders: 0,
      totalRevenue: 0,
      pendingRepairs: 0,
      pendingUpiPayments: 0,
      totalProducts: 0,
      monthlyChart: {
        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        revenue: [0, 0, 0, 0, 0, 0],
        orders: [0, 0, 0, 0, 0, 0],
      },
      orderStatusDistribution: {
        PENDING: 0,
        CONFIRMED: 0,
        PROCESSING: 0,
        SHIPPED: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      },
      recentOrders: [],
      recentRepairQueries: [],
      isOfflineFallback: true,
    };
  }

  if (cleanUrl === 'business-profile') {
    return {
      id: 1,
      companyName: 'Chand Mobile Expert',
      email: 'chandmobileexpert@gmail.com',
      phone: '+91 98974 25094',
      whatsapp: '+91 98974 25094',
      address: 'Near Old Bus Stand, Subhash Road, Sambhal, Uttar Pradesh 244302',
      openingHours: 'Mon - Sun: 10:00 AM - 9:00 PM',
      upiVpa: 'chandmobile@upi',
      upiPayeeName: 'Chand Mobile Expert',
      codEnabled: true,
      upiEnabled: true,
      shippingFlatRate: 0,
      freeShippingThreshold: 499,
      taxRate: 18.0,
      isOfflineFallback: true,
    };
  }

  // All other listing endpoints (/categories, /sub-categories, /brands, /products, etc.) return an empty array
  return [];
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('admin_access_token');
      Cookies.remove('admin_user');
      if (typeof window !== 'undefined' && window.location.pathname !== '/signin') {
        window.location.href = '/signin';
      }
      return Promise.reject(error);
    }

    const isNetworkError =
      !error.response &&
      (error.code === 'ERR_NETWORK' ||
        error.message === 'Network Error' ||
        error.code === 'ECONNREFUSED' ||
        error.code === 'ECONNABORTED');

    const method = (error.config?.method || 'get').toLowerCase();
    const isGet = method === 'get';

    // Gracefully handle GET requests when the backend server is starting up or temporarily offline
    if (isNetworkError && isGet) {
      const url = error.config?.url || '';
      if (typeof window !== 'undefined') {
        console.warn(
          `[Admin API Offline Fallback] Backend server is not reachable for GET ${url}. Serving safe fallback data.`
        );
      }
      return Promise.resolve({
        data: getFallbackForEndpoint(url),
        status: 200,
        statusText: 'OK (Offline Fallback)',
        headers: {},
        config: error.config,
        isFallback: true,
      });
    }

    return Promise.reject(error);
  }
);
