import api from './api';

export const dashboardService = {
  getStats: async () => {
    const res = await api.get('/admin/dashboard/stats');
    return res.data;
  },
};

export const userService = {
  getUsers: async (params = {}) => {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  getUserById: async (id) => {
    const res = await api.get(`/admin/users/${id}`);
    return res.data;
  },

  createUser: async (data) => {
    const res = await api.post('/admin/users', data);
    return res.data;
  },

  updateUser: async (id, data) => {
    const res = await api.patch(`/admin/users/${id}`, data);
    return res.data;
  },

  deleteUser: async (id) => {
    const res = await api.delete(`/admin/users/${id}`);
    return res;
  },
};

export const loanService = {
  getLoans: async (params = {}) => {
    const res = await api.get('/admin/loans', { params });
    return res.data;
  },

  getLoanById: async (id) => {
    const res = await api.get(`/admin/loans/${id}`);
    return res.data;
  },

  updateStatus: async (id, data) => {
    const res = await api.patch(`/admin/loans/${id}/status`, data);
    return res.data;
  },

  disburseLoan: async (id, data) => {
    const res = await api.post(`/admin/loans/${id}/disburse`, data);
    return res.data;
  },
};

export const repaymentService = {
  getRepayments: async (params = {}) => {
    const res = await api.get('/admin/repayments', { params });
    return res.data;
  },

  recordPayment: async (loanId, data) => {
    const res = await api.post(`/admin/repayments/${loanId}/record`, data);
    return res.data;
  },
};

export const kycService = {
  getKycList: async (params = {}) => {
    const res = await api.get('/admin/kyc', { params });
    return res.data;
  },

  getKycById: async (id) => {
    const res = await api.get(`/admin/kyc/${id}`);
    return res.data;
  },

  updateStep: async (id, data) => {
    const res = await api.patch(`/admin/kyc/${id}/verify-step`, data);
    return res.data;
  },

  updateDecision: async (id, data) => {
    const res = await api.patch(`/admin/kyc/${id}/decision`, data);
    return res.data;
  },
};

export const categoryService = {
  getCategories: async () => {
    const res = await api.get('/admin/loan-categories');
    return res.data;
  },

  getCategoryById: async (id) => {
    const res = await api.get(`/admin/loan-categories/${id}`);
    return res.data;
  },

  createCategory: async (data) => {
    const res = await api.post('/admin/loan-categories', data);
    return res.data;
  },

  updateCategory: async (id, data) => {
    const res = await api.patch(`/admin/loan-categories/${id}`, data);
    return res.data;
  },

  deleteCategory: async (id) => {
    const res = await api.delete(`/admin/loan-categories/${id}`);
    return res;
  },
};

export const configService = {
  getConfig: async () => {
    const res = await api.get('/admin/config/loan');
    return res.data;
  },

  updateConfig: async (data) => {
    const res = await api.put('/admin/config/loan', data);
    return res.data;
  },
};

export const appVersionService = {
  getConfig: async (platform = 'ALL') => {
    const res = await api.get('/admin/app-version/config', { params: { platform } });
    return res.data;
  },

  updateConfig: async (data) => {
    const res = await api.put('/admin/app-version/config', data);
    return res.data;
  },
};

export const transactionService = {
  getTransactions: async (params = {}) => {
    const res = await api.get('/admin/transactions', { params });
    return res.data;
  },

  getTransactionById: async (id) => {
    const res = await api.get(`/admin/transactions/${id}`);
    return res.data;
  },

  createTransaction: async (data) => {
    const res = await api.post('/admin/transactions', data);
    return res.data;
  },
};

export const announcementService = {
  getAnnouncements: async () => {
    const res = await api.get('/admin/announcements');
    return res.data;
  },

  getAnnouncementById: async (id) => {
    const res = await api.get(`/admin/announcements/${id}`);
    return res.data;
  },

  createAnnouncement: async (data) => {
    const res = await api.post('/admin/announcements', data);
    return res.data;
  },

  updateAnnouncement: async (id, data) => {
    const res = await api.patch(`/admin/announcements/${id}`, data);
    return res.data;
  },

  deleteAnnouncement: async (id) => {
    const res = await api.delete(`/admin/announcements/${id}`);
    return res;
  },
};

export const reportService = {
  getReports: async () => {
    const res = await api.get('/admin/reports/summary');
    return res.data;
  },
};

export const bankService = {
  getBanks: async (params = {}) => {
    const res = await api.get('/admin/banks', { params });
    return res.data;
  },

  searchLogos: async (query) => {
    const res = await api.get('/admin/banks/search-logo', { params: { q: query } });
    return res.data;
  },

  getBankById: async (id) => {
    const res = await api.get(`/admin/banks/${id}`);
    return res.data;
  },

  createBank: async (data) => {
    const res = await api.post('/admin/banks', data);
    return res.data;
  },

  updateBank: async (id, data) => {
    const res = await api.patch(`/admin/banks/${id}`, data);
    return res.data;
  },

  deleteBank: async (id) => {
    const res = await api.delete(`/admin/banks/${id}`);
    return res.data;
  },
};
