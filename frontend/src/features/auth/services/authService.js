import { apiClient, setStoredToken } from '../../../services/apiClient.js';

function extractUser(data) {
  if (!data) return null;
  return data.user || data;
}

export const authService = {
  async register({ name, email, password }) {
    const data = await apiClient.post(
      '/auth/register',
      { name, email, password },
      { skipAuthErrorHandler: true }
    );
    if (data?.token) {
      setStoredToken(data.token);
    }
    return {
      user: extractUser(data),
      token: data?.token || null,
    };
  },

  async login({ email, password }) {
    const data = await apiClient.post(
      '/auth/login',
      { email, password },
      { skipAuthErrorHandler: true }
    );
    if (data?.token) {
      setStoredToken(data.token);
    }
    return {
      user: extractUser(data),
      token: data?.token || null,
    };
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout', {}, { skipAuthErrorHandler: true });
    } finally {
      setStoredToken(null);
    }
  },

  async getCurrentUser() {
    const data = await apiClient.get('/auth/me', { skipAuthErrorHandler: true });
    return extractUser(data);
  },

  async updateProfile(payload) {
    const data = await apiClient.patch('/users/me', payload);
    return extractUser(data);
  },

  async listUsers({ page = 1, limit = 10, q = '', role = '', isActive = '' } = {}) {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (q) params.set('q', q);
    if (role) params.set('role', role);
    if (isActive !== '') params.set('isActive', String(isActive));

    const data = await apiClient.get(`/users?${params.toString()}`);
    return {
      items: data?.items || [],
      total: typeof data?.total === 'number' ? data.total : (data?.items || []).length,
      page: data?.page || page,
      limit: data?.limit || limit,
    };
  },

  async getUserById(userId) {
    const data = await apiClient.get(`/users/${userId}`);
    return extractUser(data);
  },

  async updateUser(userId, payload) {
    const data = await apiClient.patch(`/users/${userId}`, payload);
    return extractUser(data);
  },

  async deactivateUser(userId) {
    const data = await apiClient.delete(`/users/${userId}`);
    return extractUser(data);
  },
};
