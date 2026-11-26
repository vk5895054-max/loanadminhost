import api from './api';

export const authService = {
  login: async (credentials) => {
    const res = await api.post('/admin/auth/login', credentials);
    if (res.data?.tokens?.accessToken) {
      localStorage.setItem('admin_token', res.data.tokens.accessToken);
      localStorage.setItem('admin_user', JSON.stringify(res.data.admin));
    }
    return res.data;
  },

  getProfile: async () => {
    const res = await api.get('/admin/profile');
    return res.data;
  },

  updateProfile: async (data) => {
    const res = await api.patch('/admin/profile', data);
    if (res.data) {
      localStorage.setItem('admin_user', JSON.stringify(res.data));
    }
    return res.data;
  },

  changePassword: async (data) => {
    const res = await api.patch('/admin/profile/change-password', data);
    return res;
  },

  getCurrentUser: () => {
    const str = localStorage.getItem('admin_user');
    try {
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('admin_token');
  },

  logout: () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/login';
  },
};

export default authService;
