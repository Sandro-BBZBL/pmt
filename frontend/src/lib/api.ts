import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('pmt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor — handle 401 redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/set-password') {
        localStorage.removeItem('pmt_token');
        localStorage.removeItem('pmt_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth API ─────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  setPassword: (token: string, password: string) =>
    api.post('/auth/set-password', { token, password }),
  getMe: () => api.get('/auth/me'),
};

// ─── Users API ────────────────────────────────────────

export const usersApi = {
  getAll: () => api.get('/users'),
  getById: (id: number) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
  resendInvite: (id: number) => api.post(`/users/${id}/resend-invite`),
};

// ─── Projects API ─────────────────────────────────────

export const projectsApi = {
  getAll: (params?: any) => api.get('/projects', { params }),
  getById: (id: number) => api.get(`/projects/${id}`),
  create: (data: any) => api.post('/projects', data),
  update: (id: number, data: any) => api.put(`/projects/${id}`, data),
  delete: (id: number) => api.delete(`/projects/${id}`),
  addMember: (projectId: number, data: any) =>
    api.post(`/projects/${projectId}/members`, data),
  removeMember: (projectId: number, userId: number) =>
    api.delete(`/projects/${projectId}/members/${userId}`),
};

// ─── Customers API ────────────────────────────────────

export const customersApi = {
  getAll: (params?: any) => api.get('/customers', { params }),
  getById: (id: number) => api.get(`/customers/${id}`),
  create: (data: any) => api.post('/customers', data),
  update: (id: number, data: any) => api.put(`/customers/${id}`, data),
  delete: (id: number) => api.delete(`/customers/${id}`),
};

// ─── Documents API ────────────────────────────────────

export const documentsApi = {
  getAll: (params?: any) => api.get('/documents', { params }),
  upload: (formData: FormData) =>
    api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  download: (id: number) =>
    api.get(`/documents/${id}/download`, { responseType: 'blob' }),
  delete: (id: number) => api.delete(`/documents/${id}`),
};

// ─── Notifications API ───────────────────────────────

export const notificationsApi = {
  getAll: (params?: any) => api.get('/notifications', { params }),
  markAsRead: (id: number) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// ─── Finances API ─────────────────────────────────────

export const financesApi = {
  getAll: (params?: any) => api.get('/finances', { params }),
  create: (data: any) => api.post('/finances', data),
  update: (id: number, data: any) => api.put(`/finances/${id}`, data),
  delete: (id: number) => api.delete(`/finances/${id}`),
  getSummary: (params?: any) => api.get('/finances/summary', { params }),
};

// ─── Passwords API ────────────────────────────────────

export const passwordsApi = {
  getAll: (params?: any) => api.get('/passwords', { params }),
  getById: (id: number) => api.get(`/passwords/${id}`),
  create: (data: any) => api.post('/passwords', data),
  update: (id: number, data: any) => api.put(`/passwords/${id}`, data),
  delete: (id: number) => api.delete(`/passwords/${id}`),
};

// ─── Dashboard API ────────────────────────────────────

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getRecent: () => api.get('/dashboard/recent'),
  getCalendar: (params?: any) => api.get('/dashboard/calendar', { params }),
};
