import api from './axios';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (token) => api.post(`/auth/verify-email/${token}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  updatePreferences: (data) => api.put('/users/preferences', data),
  changePassword: (data) => api.put('/users/change-password', data),
  getStats: () => api.get('/users/stats'),
  exportData: () => api.get('/users/export'),
  deleteAccount: () => api.delete('/users/account'),
};

export const problemAPI = {
  getAll: (params) => api.get('/problems', { params }),
  create: (data) => api.post('/problems', data),
  getOne: (id) => api.get(`/problems/${id}`),
  update: (id, data) => api.put(`/problems/${id}`, data),
  delete: (id) => api.delete(`/problems/${id}`),
  getToday: () => api.get('/problems/today'),
  revise: (id, data) => api.post(`/problems/${id}/revise`, data),
  getCompleted: () => api.get('/problems/completed'),
  getTopics: () => api.get('/problems/topics'),
  search: (q) => api.get('/problems/search', { params: { q } }),
};

export const analyticsAPI = {
  getHeatmap: () => api.get('/analytics/heatmap'),
  getStreak: () => api.get('/analytics/streak'),
  getOverview: () => api.get('/analytics/overview'),
  getTopics: () => api.get('/analytics/topics'),
  getDifficulty: () => api.get('/analytics/difficulty'),
  getMonthly: () => api.get('/analytics/monthly'),
  getRevisionHealth: () => api.get('/analytics/revision-health'),
  getRecords: () => api.get('/analytics/records'),
  getUpcoming: () => api.get('/analytics/upcoming'),
  getRecent: () => api.get('/analytics/recent'),
};

export const leaderboardAPI = {
  getAll: () => api.get('/leaderboard'),
  getStreak: () => api.get('/leaderboard/streak'),
  getMyRank: () => api.get('/leaderboard/my-rank'),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  updateRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  updateStatus: (id, isActive) => api.put(`/admin/users/${id}/status`, { isActive }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getProblems: (params) => api.get('/admin/problems', { params }),
  getActivity: () => api.get('/admin/activity'),
  getGrowth: () => api.get('/admin/growth'),
  getTopUsers: () => api.get('/admin/top-users'),
};
