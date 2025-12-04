import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { store } from '@/store';
import { refreshTokenAsync, clearCredentials } from '@/store/slices/authSlice';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = store.getState().auth.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const result = await store.dispatch(refreshTokenAsync());
        if (refreshTokenAsync.fulfilled.match(result)) {
          const { accessToken } = result.payload;
          processQueue(null, accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } else {
          processQueue(error, null);
          store.dispatch(clearCredentials());
          window.location.href = '/login';
          return Promise.reject(error);
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        store.dispatch(clearCredentials());
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    companyCode: string;
    companyName: string;
    companyNameTh?: string;
    taxId?: string;
    address?: string;
  }) => api.post('/auth/register', data),
  
  logout: () => api.post('/auth/logout'),
  
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh-token', { refreshToken }),
  
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  
  resetPassword: (data: { token: string; newPassword: string }) =>
    api.post('/auth/reset-password', data),
  
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
  
  getCurrentUser: () => api.get('/auth/me'),
  
  updateProfile: (data: {
    firstName: string;
    lastName: string;
    phone?: string;
    preferredLanguage: string;
    preferredTheme: string;
  }) => api.put('/auth/profile', data),
};

// Sales API
export const salesApi = {
  // Customers
  getCustomers: (params?: { searchTerm?: string; isActive?: boolean; pageNumber?: number; pageSize?: number }) =>
    api.get('/sales/customers', { params }),
  
  getCustomer: (id: string) => api.get(`/sales/customers/${id}`),
  
  createCustomer: (data: any) => api.post('/sales/customers', data),
  
  updateCustomer: (id: string, data: any) => api.put(`/sales/customers/${id}`, data),
  
  deleteCustomer: (id: string) => api.delete(`/sales/customers/${id}`),

  // Quotations
  getQuotations: (params?: any) => api.get('/sales/quotations', { params }),
  
  getQuotation: (id: string) => api.get(`/sales/quotations/${id}`),
  
  createQuotation: (data: any) => api.post('/sales/quotations', data),
  
  updateQuotation: (id: string, data: any) => api.put(`/sales/quotations/${id}`, data),
  
  deleteQuotation: (id: string) => api.delete(`/sales/quotations/${id}`),
  
  approveQuotation: (id: string) => api.post(`/sales/quotations/${id}/approve`),

  // Sales Orders
  getSalesOrders: (params?: any) => api.get('/sales/orders', { params }),
  
  getSalesOrder: (id: string) => api.get(`/sales/orders/${id}`),
  
  createSalesOrder: (data: any) => api.post('/sales/orders', data),
  
  createSalesOrderFromQuotation: (quotationId: string) =>
    api.post(`/sales/quotations/${quotationId}/create-order`),
  
  updateSalesOrder: (id: string, data: any) => api.put(`/sales/orders/${id}`, data),
  
  deleteSalesOrder: (id: string) => api.delete(`/sales/orders/${id}`),
  
  approveSalesOrder: (id: string) => api.post(`/sales/orders/${id}/approve`),

  // Invoices
  getInvoices: (params?: any) => api.get('/sales/invoices', { params }),
  
  getInvoice: (id: string) => api.get(`/sales/invoices/${id}`),
  
  createInvoice: (data: any) => api.post('/sales/invoices', data),
  
  createInvoiceFromOrder: (orderId: string) =>
    api.post(`/sales/orders/${orderId}/create-invoice`),
};

// Inventory API
export const inventoryApi = {
  // Items
  getItems: (params?: any) => api.get('/inventory/items', { params }),
  
  getItem: (id: string) => api.get(`/inventory/items/${id}`),
  
  createItem: (data: any) => api.post('/inventory/items', data),
  
  updateItem: (id: string, data: any) => api.put(`/inventory/items/${id}`, data),
  
  deleteItem: (id: string) => api.delete(`/inventory/items/${id}`),

  // Categories
  getCategories: () => api.get('/inventory/categories'),
  
  createCategory: (data: any) => api.post('/inventory/categories', data),
  
  updateCategory: (id: string, data: any) => api.put(`/inventory/categories/${id}`, data),
  
  deleteCategory: (id: string) => api.delete(`/inventory/categories/${id}`),

  // Warehouses
  getWarehouses: () => api.get('/inventory/warehouses'),
  
  getWarehouse: (id: string) => api.get(`/inventory/warehouses/${id}`),
  
  createWarehouse: (data: any) => api.post('/inventory/warehouses', data),
  
  updateWarehouse: (id: string, data: any) => api.put(`/inventory/warehouses/${id}`, data),
  
  deleteWarehouse: (id: string) => api.delete(`/inventory/warehouses/${id}`),

  // Stock
  getStockBalance: (itemId: string, warehouseId?: string) =>
    api.get(`/inventory/stock/${itemId}`, { params: { warehouseId } }),
  
  getLowStockItems: () => api.get('/inventory/stock/low-stock'),
  
  getStockTransactions: (itemId: string, params?: any) =>
    api.get(`/inventory/stock/${itemId}/transactions`, { params }),
  
  createStockReceipt: (data: any) => api.post('/inventory/stock/receipt', data),
  
  createStockIssue: (data: any) => api.post('/inventory/stock/issue', data),
  
  createStockTransfer: (data: any) => api.post('/inventory/stock/transfer', data),
  
  createStockAdjustment: (data: any) => api.post('/inventory/stock/adjustment', data),
};

// Production API
export const productionApi = {
  // BOM
  getBOMs: (params?: any) => api.get('/production/bom', { params }),
  
  getBOM: (id: string) => api.get(`/production/bom/${id}`),
  
  createBOM: (data: any) => api.post('/production/bom', data),
  
  updateBOM: (id: string, data: any) => api.put(`/production/bom/${id}`, data),
  
  deleteBOM: (id: string) => api.delete(`/production/bom/${id}`),

  // Work Centers
  getWorkCenters: () => api.get('/production/work-centers'),
  
  createWorkCenter: (data: any) => api.post('/production/work-centers', data),
  
  updateWorkCenter: (id: string, data: any) => api.put(`/production/work-centers/${id}`, data),
  
  deleteWorkCenter: (id: string) => api.delete(`/production/work-centers/${id}`),

  // Production Orders
  getProductionOrders: (params?: any) => api.get('/production/orders', { params }),
  
  getProductionOrder: (id: string) => api.get(`/production/orders/${id}`),
  
  createProductionOrder: (data: any) => api.post('/production/orders', data),
  
  updateProductionOrder: (id: string, data: any) => api.put(`/production/orders/${id}`, data),
  
  releaseProductionOrder: (id: string) => api.post(`/production/orders/${id}/release`),
  
  startProduction: (id: string) => api.post(`/production/orders/${id}/start`),
  
  completeProduction: (id: string, data: any) => api.post(`/production/orders/${id}/complete`, data),
  
  cancelProductionOrder: (id: string, reason: string) =>
    api.post(`/production/orders/${id}/cancel`, { reason }),
};

// Subscription API
export const subscriptionApi = {
  getPlans: () => api.get('/subscription/plans'),
  
  getCurrentSubscription: () => api.get('/subscription/current'),
  
  createSubscription: (data: any) => api.post('/subscription', data),
  
  renewSubscription: (data: any) => api.post('/subscription/renew', data),
  
  generatePromptPayQR: (amount: number, referenceNo: string) =>
    api.post('/subscription/promptpay/generate', { amount, referenceNo }),
  
  verifyPayment: (referenceNo: string) =>
    api.post('/subscription/promptpay/verify', { referenceNo }),
  
  getPayments: (params?: any) => api.get('/subscription/payments', { params }),
  
  confirmPayment: (paymentId: string, data: any) =>
    api.post(`/subscription/payments/${paymentId}/confirm`, data),
};

export default api;
