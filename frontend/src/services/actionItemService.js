import api from './api';

export const actionItemService = {
  async getAllActionItems(params = {}) {
    const response = await api.get('/action-items', { params });
    return response.data;
  },

  async getActionItem(id) {
    const response = await api.get(`/action-items/${id}`);
    return response.data;
  },

  async createActionItem(data) {
    const response = await api.post('/action-items', data);
    return response.data;
  },

  async updateActionItem(id, updates) {
    const response = await api.put(`/action-items/${id}`, updates);
    return response.data;
  },

  async deleteActionItem(id) {
    const response = await api.delete(`/action-items/${id}`);
    return response.data;
  },

  async getActionItemsByMeeting(meetingId) {
    const response = await api.get(`/action-items/meeting/${meetingId}`);
    return response.data;
  }
};
