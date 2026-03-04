import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        const newToken = data.data.accessToken;
        localStorage.setItem('accessToken', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.put(`/auth/reset-password/${token}`, data),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  resendVerification: () => api.post('/auth/resend-verification'),
};

// Events API
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }),
  getFeatured: () => api.get('/events/featured'),
  getBySlug: (slug) => api.get(`/events/${slug}`),
  getById: (id) => api.get(`/events/id/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  getMyEvents: (params) => api.get('/events/user/my-events', { params }),
  uploadImages: (id, formData) =>
    api.post(`/events/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getStats: (id) => api.get(`/events/${id}/stats`),
};

// Bookings API
export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id, data) => api.put(`/bookings/${id}/cancel`, data),
  getEventBookings: (eventId, params) => api.get(`/bookings/event/${eventId}`, { params }),
  validateTicket: (data) => api.post('/bookings/validate-ticket', data),
};

// Vendors API
export const vendorsAPI = {
  getAll: (params) => api.get('/vendors', { params }),
  getById: (id) => api.get(`/vendors/${id}`),
  create: (data) => api.post('/vendors', data),
  update: (id, data) => api.put(`/vendors/${id}`, data),
  getMyProfile: () => api.get('/vendors/profile/me'),
  uploadPortfolio: (id, formData) =>
    api.post(`/vendors/${id}/portfolio`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getEarnings: () => api.get('/vendors/profile/earnings'),
};

// Payments API
export const paymentsAPI = {
  createCheckout: (data) => api.post('/payments/create-checkout', data),
  getHistory: (params) => api.get('/payments/history', { params }),
  refund: (bookingId, data) => api.post(`/payments/refund/${bookingId}`, data),
};

// Reviews API
export const reviewsAPI = {
  getEventReviews: (eventId, params) => api.get(`/reviews/event/${eventId}`, { params }),
  getVendorReviews: (vendorId, params) => api.get(`/reviews/vendor/${vendorId}`, { params }),
  createEventReview: (eventId, data) => api.post(`/reviews/event/${eventId}`, data),
  createVendorReview: (vendorId, data) => api.post(`/reviews/vendor/${vendorId}`, data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  markHelpful: (id) => api.post(`/reviews/${id}/helpful`),
  flag: (id, data) => api.post(`/reviews/${id}/flag`, data),
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, data) => api.put(`/admin/users/${id}/status`, data),
  getAllEvents: (params) => api.get('/admin/events', { params }),
  moderateEvent: (id, data) => api.put(`/admin/events/${id}/moderate`, data),
  getPendingVendors: () => api.get('/admin/vendors/pending'),
  approveVendor: (id, data) => api.put(`/admin/vendors/${id}/approve`, data),
  getFlaggedReviews: () => api.get('/admin/reviews/flagged'),
  moderateReview: (id, data) => api.put(`/admin/reviews/${id}/moderate`, data),
  getRevenueAnalytics: (params) => api.get('/admin/analytics/revenue', { params }),
};

// Notifications API
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// Messages API
export const messagesAPI = {
  send: (data) => api.post('/messages', data),
  getConversations: () => api.get('/messages/conversations'),
  getMessages: (userId, params) => api.get(`/messages/${userId}`, { params }),
  delete: (id) => api.delete(`/messages/${id}`),
};

export default api;
