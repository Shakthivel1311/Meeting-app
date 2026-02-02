import api from './api';

export const userService = {
  async getAllUsers(params = {}) {
    const response = await api.get('/users', { params });
    return response.data;
  },

  async getUserById(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  async updateProfile(updates) {
    const response = await api.put('/users/profile', updates);
    return response.data;
  }
};
